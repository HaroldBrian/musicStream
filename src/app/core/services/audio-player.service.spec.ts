import { TestBed } from '@angular/core/testing';
import { Howl, HowlOptions } from 'howler';
import { vi } from 'vitest';
import { createSong } from '../../../testing/fixtures';
import { AudioPlayerService, HOWL_FACTORY } from './audio-player.service';

const createFakeHowl = (options: HowlOptions) => ({
  options,
  play: vi.fn(),
  pause: vi.fn(),
  stop: vi.fn(),
  unload: vi.fn(),
  volume: vi.fn(),
  seek: vi.fn(() => 0),
  duration: vi.fn(() => 180)
});

describe('AudioPlayerService', () => {
  const queue = [createSong('a'), createSong('b'), createSong('c')];
  const howls: ReturnType<typeof createFakeHowl>[] = [];
  const lastHowl = () => howls.at(-1)!;
  let player: AudioPlayerService;

  const start = (index: number) => {
    player.playSong(queue[index], queue, index);
    lastHowl().options.onplay!(1);
  };
  const currentId = () => player.getCurrentState().currentSong?._id;

  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    howls.length = 0;
    TestBed.configureTestingModule({
      providers: [
        {
          provide: HOWL_FACTORY,
          useValue: (options: HowlOptions) => {
            const howl = createFakeHowl(options);
            howls.push(howl);
            return howl as unknown as Howl;
          }
        }
      ]
    });
    player = TestBed.inject(AudioPlayerService);
  });

  afterEach(() => {
    player.stop();
    vi.useRealTimers();
  });

  it('enchaîne sur le titre suivant', () => {
    start(0);
    lastHowl().options.onend!(1);
    expect(currentId()).toBe('b');
  });

  it("s'arrête à la fin de la file", () => {
    start(2);
    lastHowl().options.onend!(1);
    expect(currentId()).toBe('c');
    expect(player.getCurrentState().isPlaying).toBe(false);
  });

  it('revient au début avec la répétition de la file', () => {
    player.setRepeatMode('all');
    start(2);
    lastHowl().options.onend!(1);
    expect(currentId()).toBe('a');
  });

  it('relance le même titre avec la répétition du titre', () => {
    player.setRepeatMode('one');
    start(0);
    lastHowl().options.onend!(1);
    expect(currentId()).toBe('a');
    expect(lastHowl().play).toHaveBeenCalledTimes(2);
  });

  it('ne tire jamais le titre en cours en lecture aléatoire', () => {
    player.toggleShuffle();
    for (const random of [0, 0.5, 0.999]) {
      vi.spyOn(Math, 'random').mockReturnValue(random);
      start(1);
      player.nextSong();
      expect(currentId()).not.toBe('b');
    }
    vi.restoreAllMocks();
  });

  it('borne le volume et le retient', () => {
    player.setVolume(4);
    expect(player.getCurrentState().volume).toBe(1);
    player.setVolume(0.3);
    expect(JSON.parse(localStorage.getItem('playerState')!).volume).toBe(0.3);
  });
});
