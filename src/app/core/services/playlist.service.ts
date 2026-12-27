import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Playlist, CreatePlaylistRequest, UpdatePlaylistRequest } from '../../shared/models/playlist.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PlaylistService {
  private http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiUrl}/playlists`;

  getUserPlaylists(): Observable<Playlist[]> {
    return this.http.get<Playlist[]>(`${this.apiUrl}/my`);
  }

  getPublicPlaylists(): Observable<Playlist[]> {
    return this.http.get<Playlist[]>(`${this.apiUrl}/public`);
  }

  getPlaylistById(id: string): Observable<Playlist> {
    return this.http.get<Playlist>(`${this.apiUrl}/${id}`);
  }

  createPlaylist(playlistData: CreatePlaylistRequest): Observable<Playlist> {
    return this.http.post<Playlist>(this.apiUrl, playlistData);
  }

  updatePlaylist(id: string, updateData: UpdatePlaylistRequest): Observable<Playlist> {
    return this.http.put<Playlist>(`${this.apiUrl}/${id}`, updateData);
  }

  deletePlaylist(id: string): Observable<unknown> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  addSongToPlaylist(playlistId: string, songId: string): Observable<Playlist> {
    return this.http.post<Playlist>(`${this.apiUrl}/${playlistId}/songs`, { songId });
  }

  removeSongFromPlaylist(playlistId: string, songId: string): Observable<Playlist> {
    return this.http.delete<Playlist>(`${this.apiUrl}/${playlistId}/songs/${songId}`);
  }

  followPlaylist(playlistId: string): Observable<unknown> {
    return this.http.post(`${this.apiUrl}/${playlistId}/follow`, {});
  }

  unfollowPlaylist(playlistId: string): Observable<unknown> {
    return this.http.delete(`${this.apiUrl}/${playlistId}/follow`);
  }

  getFollowedPlaylists(): Observable<Playlist[]> {
    return this.http.get<Playlist[]>(`${this.apiUrl}/followed`);
  }
}
