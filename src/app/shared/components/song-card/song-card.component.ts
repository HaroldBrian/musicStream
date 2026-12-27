import { Component, Input, Output, EventEmitter, inject } from "@angular/core";

import { Song } from "../../models/song.model";
import { Playlist } from "../../models/playlist.model";
import { DurationPipe } from "../../pipes/duration.pipe";
import { AudioPlayerService } from "../../../core/services/audio-player.service";
import { PlaylistService } from "../../../core/services/playlist.service";
import { SongService } from "../../../core/services/song.service";

@Component({
  selector: "app-song-card",
  standalone: true,
  imports: [DurationPipe],
  template: `
    <div class="song-card" [class.playing]="isPlaying">
      <div class="song-cover-container">
        <div class="song-cover">
          @if (song.coverUrl) {
            <img [src]="song.coverUrl" [alt]="song.title" class="cover-image" />
          } @else {
            <div class="default-cover">♪</div>
          }

          <div class="cover-overlay">
            <button class="play-btn" (click)="play.emit(song)">
              @if (!isPlaying) {
                <span>▶️</span>
              }
              @if (isPlaying) {
                <span>⏸️</span>
              }
            </button>
          </div>
        </div>
      </div>

      <div class="song-info">
        <h3 class="song-title" [title]="song.title">
          {{ song.title }}
        </h3>
        <p class="song-artist" [title]="song.artist">
          {{ song.artist }}
        </p>
        <p class="song-meta">
          <span class="plays-count">{{ formatPlays(song.plays) }} écoutes</span>
          <span class="duration">{{ song.duration | duration }}</span>
        </p>
      </div>

      <div class="song-actions">
        <button
          class="action-btn like-btn"
          [class.liked]="isLiked"
          (click)="toggleLike()"
          [title]="isLiked ? 'Retirer des favoris' : 'Ajouter aux favoris'"
        >
          ❤️
        </button>

        <button
          class="action-btn more-btn"
          (click)="toggleOptions()"
          title="Plus d'options"
        >
          ⋯
        </button>

        <div class="options-menu" [class.show]="showOptions">
          <button class="option-item" (click)="togglePlaylists()">
            <span class="option-icon">➕</span>
            Ajouter à une playlist
          </button>
          @if (showPlaylists) {
            @for (playlist of playlists; track playlist._id) {
              <button class="option-item" (click)="addToPlaylist(playlist)">
                {{ playlist.name }}
              </button>
            } @empty {
              <span class="option-item">Aucune playlist disponible</span>
            }
          }
          <button class="option-item" (click)="addToQueue()">
            <span class="option-icon">📋</span>
            Ajouter à la file
          </button>
        </div>
      </div>
    </div>
  `,
  styleUrls: ["./song-card.component.scss"],
})
export class SongCardComponent {
  private songService = inject(SongService);
  private playlistService = inject(PlaylistService);
  private audioPlayerService = inject(AudioPlayerService);

  @Input({ required: true }) song!: Song;
  @Input() isPlaying = false;
  @Output() play = new EventEmitter<Song>();
  @Output() likeChange = new EventEmitter<Song>();

  playlists: Playlist[] = [];
  showOptions = false;
  showPlaylists = false;

  get isLiked(): boolean {
    return this.songService.isLiked(this.song._id);
  }

  toggleLike(): void {
    this.songService.toggleLike(this.song._id).subscribe({
      next: () => this.likeChange.emit(this.song),
      error: (error) => console.error("Error toggling like:", error),
    });
  }

  addToQueue(): void {
    this.audioPlayerService.addToQueue([this.song]);
    this.toggleOptions();
  }

  togglePlaylists(): void {
    this.showPlaylists = !this.showPlaylists;
    if (!this.showPlaylists) return;

    this.playlistService.getUserPlaylists().subscribe({
      next: (playlists) => (this.playlists = playlists),
      error: (error) => console.error("Error loading playlists:", error),
    });
  }

  addToPlaylist(playlist: Playlist): void {
    this.playlistService.addSongToPlaylist(playlist._id, this.song._id).subscribe({
      next: () => this.toggleOptions(),
      error: (error) => console.error("Error adding to playlist:", error),
    });
  }

  toggleOptions(): void {
    this.showOptions = !this.showOptions;
    this.showPlaylists = false;
  }

  formatPlays(plays: number): string {
    if (plays >= 1000000) {
      return (plays / 1000000).toFixed(1) + "M";
    } else if (plays >= 1000) {
      return (plays / 1000).toFixed(1) + "K";
    }
    return plays.toString();
  }
}
