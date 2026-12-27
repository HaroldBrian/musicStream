import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { createSong } from '../../../testing/fixtures';
import { AudioPlayerService } from '../../core/services/audio-player.service';
import { SongService } from '../../core/services/song.service';
import { SearchComponent } from './search.component';

describe('SearchComponent', () => {
  const songService = { getPopularSongs: () => of([]), searchSongs: vi.fn() };
  let component: SearchComponent;

  const search = (query: string) => {
    component.selectSearch(query);
    vi.advanceTimersByTime(300);
  };

  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    localStorage.clear();
    songService.searchSongs.mockReset().mockReturnValue(of([createSong('a')]));
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: SongService, useValue: songService },
        { provide: AudioPlayerService, useValue: {} }
      ]
    });
    component = TestBed.runInInjectionContext(() => new SearchComponent());
    component.ngOnInit();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('attend la fin de la frappe avant de chercher', () => {
    component.selectSearch('ja');
    component.selectSearch('jazz');
    vi.advanceTimersByTime(300);
    expect(songService.searchSongs.mock.calls).toEqual([['jazz']]);
    expect(component.recentSearches).toEqual(['jazz']);
  });

  it('fonctionne encore après une erreur', () => {
    songService.searchSongs.mockReturnValueOnce(throwError(() => new Error('réseau')));
    search('jazz');
    expect(component.searchResults).toEqual([]);
    expect(component.isLoading).toBe(false);

    search('rock');
    expect(component.searchResults).toHaveLength(1);
  });

  it('vide les résultats avec la recherche', () => {
    search('jazz');
    search('');
    expect(component.searchResults).toEqual([]);
    expect(component.isLoading).toBe(false);
  });
});
