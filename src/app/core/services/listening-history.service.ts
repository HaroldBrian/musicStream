import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Song } from '../../shared/models/song.model';

const STORAGE_KEY = 'listeningHistory';
const MAX_SONGS = 30;

/** Derniers titres écoutés, du plus récent au plus ancien, gardés dans le navigateur. */
@Injectable({
  providedIn: 'root'
})
export class ListeningHistoryService {
  private readonly songsSubject = new BehaviorSubject<Song[]>(this.load());
  readonly songs$ = this.songsSubject.asObservable();

  add(song: Song): void {
    const others = this.songsSubject.value.filter(({ _id }) => _id !== song._id);
    this.save([song, ...others].slice(0, MAX_SONGS));
  }

  clear(): void {
    this.save([]);
  }

  private save(songs: Song[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(songs));
    this.songsSubject.next(songs);
  }

  private load(): Song[] {
    try {
      const songs = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
      return Array.isArray(songs) ? songs : [];
    } catch {
      return [];
    }
  }
}
