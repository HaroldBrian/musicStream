import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { Song, CreateSongRequest, SongFilters } from '../../shared/models/song.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SongService {
  private apiUrl = environment.apiUrl + '/songs';
  private likedSongsSubject = new BehaviorSubject<Set<string>>(new Set());
  public likedSongs$ = this.likedSongsSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadLikedSongs();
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

  likeSong(songId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/${songId}/like`, {});
  }

  incrementPlays(songId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/${songId}/play`, {});
  }

  getUserLikedSongs(): Observable<Song[]> {
    return this.http.get<Song[]>(`${this.apiUrl}/liked`);
  }

  getPopularSongs(limit: number = 20): Observable<Song[]> {
    const params = new HttpParams()
      .set('sortBy', 'plays')
      .set('sortOrder', 'desc')
      .set('limit', limit.toString());
    
    return this.http.get<Song[]>(this.apiUrl, { params });
  }

  getRecentSongs(limit: number = 20): Observable<Song[]> {
    const params = new HttpParams()
      .set('sortBy', 'createdAt')
      .set('sortOrder', 'desc')
      .set('limit', limit.toString());
    
    return this.http.get<Song[]>(this.apiUrl, { params });
  }

  private loadLikedSongs(): void {
    this.getUserLikedSongs().subscribe(songs => {
      const likedIds = new Set(songs.map(song => song._id));
      this.likedSongsSubject.next(likedIds);
    });
  }

  updateLikedSongs(songId: string, isLiked: boolean): void {
    const currentLiked = this.likedSongsSubject.value;
    if (isLiked) {
      currentLiked.add(songId);
    } else {
      currentLiked.delete(songId);
    }
    this.likedSongsSubject.next(new Set(currentLiked));
  }

  isLiked(songId: string): boolean {
    return this.likedSongsSubject.value.has(songId);
  }
}