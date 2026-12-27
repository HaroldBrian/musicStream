import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { createSong, openSession } from '../../../testing/fixtures';
import { environment } from '../../../environments/environment';
import { Song } from '../../shared/models/song.model';
import { AuthService } from './auth.service';
import { SongService } from './song.service';

describe('SongService', () => {
  const url = `${environment.apiUrl}/songs`;

  const setup = () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    return { service: TestBed.inject(SongService), api: TestBed.inject(HttpTestingController) };
  };

  beforeEach(() => localStorage.clear());

  it('ne demande pas les favoris sans session', () => {
    setup().api.expectNone(`${url}/liked`);
  });

  it('charge les favoris de la session, puis les vide à la déconnexion', () => {
    openSession();
    const { service, api } = setup();
    api.expectOne(`${url}/liked`).flush([createSong('a')]);
    expect(service.isLiked('a')).toBe(true);

    TestBed.inject(AuthService).logout();
    expect(service.isLiked('a')).toBe(false);
  });

  it("ne change un favori qu'après la réponse de l'API", () => {
    const { service, api } = setup();
    service.toggleLike('a').subscribe();
    expect(service.isLiked('a')).toBe(false);

    api.expectOne(`${url}/a/like`).flush({});
    expect(service.isLiked('a')).toBe(true);
  });

  it('extrait les titres populaires de la réponse paginée', () => {
    const { service, api } = setup();
    let songs: Song[] = [];
    service.getPopularSongs(5).subscribe(result => (songs = result));

    api
      .expectOne(`${url}?sortBy=plays&sortOrder=desc&limit=5`)
      .flush({ songs: [createSong('a')], total: 1, totalPages: 1 });

    expect(songs.map(song => song._id)).toEqual(['a']);
  });
});
