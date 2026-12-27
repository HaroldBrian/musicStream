import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BehaviorSubject, EMPTY, Observable, catchError, map, of, switchMap, tap } from 'rxjs';
import { AuthService } from './auth.service';
import { Song, CreateSongRequest, SongFilters } from '../../shared/models/song.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SongService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  private readonly apiUrl = `${environment.apiUrl}/songs`;
  private readonly likedSongsSubject = new BehaviorSubject<Set<string>>(new Set());
  readonly likedSongs$ = this.likedSongsSubject.asObservable();

  constructor() {
    this.syncLikedSongs();
  }

  getAllSongs(filters: SongFilters = {}): Observable<{songs: Song[], total: number, totalPages: number}> {
    let params = new HttpParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get<{songs: Song[], total: number, totalPages: number}>(this.apiUrl, { params });
  }

  getSongById(id: string): Observable<Song> {
    return this.http.get<Song>(`${this.apiUrl}/${id}`);
  }

  searchSongs(query: string, filters: Partial<SongFilters> = {}): Observable<Song[]> {
    let params = new HttpParams().set('q', query);
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get<Song[]>(`${this.apiUrl}/search`, { params });
  }

  uploadSong(songData: CreateSongRequest): Observable<Song> {
    const formData = new FormData();
    formData.append('title', songData.title);
    formData.append('artist', songData.artist);
    formData.append('genre', songData.genre);
    formData.append('audio', songData.audio);
    
    if (songData.album) {
      formData.append('album', songData.album);
    }
    
    if (songData.cover) {
      formData.append('cover', songData.cover);
    }

    return this.http.post<Song>(this.apiUrl, formData);
  }

  incrementPlays(songId: string): Observable<unknown> {
    // Une statistique perdue ne doit pas gêner la lecture.
    return this.http.post(`${this.apiUrl}/${songId}/play`, {}).pipe(catchError(() => EMPTY));
  }

  getUserLikedSongs(): Observable<Song[]> {
    return this.http.get<Song[]>(`${this.apiUrl}/liked`);
  }

  getPopularSongs(limit = 20): Observable<Song[]> {
    return this.getSongs({ sortBy: 'plays', sortOrder: 'desc', limit });
  }

  getRecentSongs(limit = 20): Observable<Song[]> {
    return this.getSongs({ sortBy: 'createdAt', sortOrder: 'desc', limit });
  }

  /** Ajoute ou retire un titre des favoris, puis met à jour l'état local. */
  toggleLike(songId: string): Observable<unknown> {
    return this.http
      .post(`${this.apiUrl}/${songId}/like`, {})
      .pipe(tap(() => this.setLiked(songId, !this.isLiked(songId))));
  }

  isLiked(songId: string): boolean {
    return this.likedSongsSubject.value.has(songId);
  }

  private getSongs(filters: SongFilters): Observable<Song[]> {
    return this.getAllSongs(filters).pipe(map(({ songs }) => songs));
  }

  private setLiked(songId: string, liked: boolean): void {
    const likedIds = new Set(this.likedSongsSubject.value);
    if (liked) {
      likedIds.add(songId);
    } else {
      likedIds.delete(songId);
    }
    this.likedSongsSubject.next(likedIds);
  }

  /** Les favoris dépendent de la session : on les recharge à chaque connexion. */
  private syncLikedSongs(): void {
    this.authService.currentUser$
      .pipe(
        switchMap(user =>
          user ? this.getUserLikedSongs().pipe(catchError(() => of<Song[]>([]))) : of<Song[]>([])
        ),
        takeUntilDestroyed()
      )
      .subscribe(songs => this.likedSongsSubject.next(new Set(songs.map(song => song._id))));
  }
}
