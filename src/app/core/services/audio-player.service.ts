import { Injectable, InjectionToken, inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ListeningHistoryService } from './listening-history.service';
import { Song } from '../../shared/models/song.model';
import { Howl, HowlOptions } from 'howler';

export interface PlayerState {
  currentSong: Song | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  queue: Song[];
  currentIndex: number;
  repeatMode: 'off' | 'one' | 'all';
  shuffle: boolean;
}

export const INITIAL_PLAYER_STATE: PlayerState = {
  currentSong: null,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 1,
  queue: [],
  currentIndex: -1,
  repeatMode: 'off',
  shuffle: false
};

const STORAGE_KEY = 'playerState';

/** Crée le lecteur audio. Remplaçable dans les tests, où aucun son n'est joué. */
export const HOWL_FACTORY = new InjectionToken<(options: HowlOptions) => Howl>('HOWL_FACTORY', {
  providedIn: 'root',
  factory: () => options => new Howl(options)
});

@Injectable({
  providedIn: 'root'
})
export class AudioPlayerService {
  private howl: Howl | null = null;
  private progressInterval?: ReturnType<typeof setInterval>;
  private createHowl = inject(HOWL_FACTORY);
  private history = inject(ListeningHistoryService);

  private playerState = new BehaviorSubject<PlayerState>(INITIAL_PLAYER_STATE);
  public playerState$ = this.playerState.asObservable();

  constructor() {
    this.loadPlayerState();
  }

  private loadPlayerState(): void {
    const savedState = localStorage.getItem(STORAGE_KEY);
    if (savedState) {
      try {
        const state = JSON.parse(savedState);
        this.playerState.next({ ...INITIAL_PLAYER_STATE, ...state, isPlaying: false });
      } catch (error) {
        console.error('Error loading player state:', error);
      }
    }
  }

  private savePlayerState(): void {
    const currentState = this.playerState.value;
    const stateToSave = {
      volume: currentState.volume,
      repeatMode: currentState.repeatMode,
      shuffle: currentState.shuffle
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
  }

  private updateState(updates: Partial<PlayerState>): void {
    const currentState = this.playerState.value;
    const newState = { ...currentState, ...updates };
    this.playerState.next(newState);
  }

  playSong(song: Song, queue: Song[] = [], index: number = 0): void {
    this.stop();
    
    this.updateState({
      currentSong: song,
      queue: queue.length > 0 ? queue : [song],
      currentIndex: index
    });

    this.history.add(song);

    this.howl = this.createHowl({
      src: [song.audioUrl],
      html5: true,
      volume: this.playerState.value.volume,
      onload: () => {
        this.updateState({ duration: this.howl!.duration() });
      },
      onplay: () => {
        this.updateState({ isPlaying: true });
        this.startProgressTracking();
      },
      onpause: () => {
        this.updateState({ isPlaying: false });
        this.stopProgressTracking();
      },
      onend: () => {
        this.handleSongEnd();
      },
      onloaderror: (_id: number, error: unknown) => {
        console.error('Audio load error:', error);
        this.updateState({ isPlaying: false });
      },
      onplayerror: (_id: number, error: unknown) => {
        console.error('Audio play error:', error);
        this.updateState({ isPlaying: false });
      }
    });

    this.howl.play();
  }

  play(): void {
    if (this.howl) {
      this.howl.play();
    }
  }

  pause(): void {
    if (this.howl) {
      this.howl.pause();
    }
  }

  stop(): void {
    if (this.howl) {
      this.howl.stop();
      this.howl.unload();
      this.howl = null;
    }
    this.stopProgressTracking();
    this.updateState({ isPlaying: false, currentTime: 0 });
  }

  togglePlayPause(): void {
    if (this.playerState.value.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  nextSong(): void {
    const { queue } = this.playerState.value;
    const nextIndex = this.getNextIndex();

    if (nextIndex !== null) {
      this.playSong(queue[nextIndex], queue, nextIndex);
    }
  }

  previousSong(): void {
    const state = this.playerState.value;
    if (state.queue.length === 0) return;

    let prevIndex = state.currentIndex - 1;
    
    if (prevIndex < 0) {
      prevIndex = state.repeatMode === 'all' ? state.queue.length - 1 : 0;
    }

    if (prevIndex !== state.currentIndex) {
      this.playSong(state.queue[prevIndex], state.queue, prevIndex);
    }
  }

  setVolume(volume: number): void {
    const clampedVolume = Math.max(0, Math.min(1, volume));
    this.updateState({ volume: clampedVolume });
    this.savePlayerState();
    
    if (this.howl) {
      this.howl.volume(clampedVolume);
    }
  }

  seek(position: number): void {
    if (this.howl) {
      this.howl.seek(position);
      this.updateState({ currentTime: position });
    }
  }

  setRepeatMode(mode: 'off' | 'one' | 'all'): void {
    this.updateState({ repeatMode: mode });
    this.savePlayerState();
  }

  toggleShuffle(): void {
    this.updateState({ shuffle: !this.playerState.value.shuffle });
    this.savePlayerState();
  }

  addToQueue(songs: Song[]): void {
    const currentQueue = this.playerState.value.queue;
    this.updateState({ queue: [...currentQueue, ...songs] });
  }

  removeFromQueue(index: number): void {
    const currentQueue = [...this.playerState.value.queue];
    currentQueue.splice(index, 1);
    
    let currentIndex = this.playerState.value.currentIndex;
    if (index < currentIndex) {
      currentIndex--;
    } else if (index === currentIndex) {
      currentIndex = -1;
    }
    
    this.updateState({ queue: currentQueue, currentIndex });
  }

  clearQueue(): void {
    this.updateState({ queue: [], currentIndex: -1 });
  }

  private handleSongEnd(): void {
    if (this.playerState.value.repeatMode === 'one') {
      this.seek(0);
      this.play();
    } else if (this.getNextIndex() !== null) {
      this.nextSong();
    } else {
      // Fin de la file : on garde le titre affiché, prêt à être relancé.
      this.stopProgressTracking();
      this.updateState({ isPlaying: false, currentTime: 0 });
    }
  }

  /** Position du prochain titre, ou null quand la file est terminée. */
  private getNextIndex(): number | null {
    const { queue, currentIndex, repeatMode, shuffle } = this.playerState.value;
    if (queue.length === 0) return null;

    if (shuffle && queue.length > 1) {
      // On tire parmi les autres titres, pour ne pas rejouer le même.
      const offset = 1 + Math.floor(Math.random() * (queue.length - 1));
      return currentIndex < 0 ? offset : (currentIndex + offset) % queue.length;
    }

    if (currentIndex + 1 < queue.length) return currentIndex + 1;
    return repeatMode === 'all' ? 0 : null;
  }

  private startProgressTracking(): void {
    this.stopProgressTracking();
    this.progressInterval = setInterval(() => {
      if (this.howl && this.playerState.value.isPlaying) {
        this.updateState({ currentTime: this.howl.seek() });
      }
    }, 1000);
  }

  private stopProgressTracking(): void {
    clearInterval(this.progressInterval);
  }

  getCurrentState(): PlayerState {
    return this.playerState.value;
  }
}
