import { Component, DestroyRef, OnInit, inject } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { FormsModule } from "@angular/forms";
import { Observable, catchError, of, switchMap } from "rxjs";

import { ActivatedRoute, Router } from "@angular/router";
import { PlaylistService } from "../../../core/services/playlist.service";
import { AudioPlayerService } from "../../../core/services/audio-player.service";
import { SongService } from "../../../core/services/song.service";
import { AuthService } from "../../../core/services/auth.service";
import { DurationPipe } from "../../../shared/pipes/duration.pipe";
import { shuffle } from "../../../shared/utils/shuffle";
import {
  CreatePlaylistRequest,
  Playlist,
} from "../../../shared/models/playlist.model";
import { Song } from "../../../shared/models/song.model";

@Component({
  selector: "app-playlist-detail",
  standalone: true,
  imports: [DurationPipe, FormsModule],
  template: `
    @if (playlist) {
      <div class="playlist-detail-container">
        <!-- En-tête de la playlist -->
        <div class="playlist-header">
          <div class="playlist-cover">
            @if (playlist.coverUrl) {
              <img
                [src]="playlist.coverUrl"
                [alt]="playlist.name"
                class="cover-image"
              />
            } @else {
              <div class="default-cover">♪</div>
            }
          </div>
          <div class="playlist-info">
            <span class="playlist-type">Playlist</span>
            <h1 class="playlist-title">{{ playlist.name }}</h1>
            @if (playlist.description) {
              <p class="playlist-description">
                {{ playlist.description }}
              </p>
            }
            <div class="playlist-meta">
              <span class="meta-item"
                >{{ playlist.songs.length }} titre(s)</span
              >
              <span class="meta-separator">•</span>
              <span class="meta-item">{{
                playlist.totalDuration | duration: "long"
              }}</span>
              @if (playlist.isPublic) {
                <span class="meta-separator">•</span>
              }
              @if (playlist.isPublic) {
                <span class="meta-item">Public</span>
              }
            </div>
          </div>
        </div>
        <!-- Actions de la playlist -->
        <div class="playlist-actions">
          <button
            class="btn btn-primary play-all-btn"
            (click)="playAll()"
            [disabled]="playlist.songs.length === 0"
          >
            <span class="btn-icon">▶️</span>
            Tout lire
          </button>
          <button
            class="btn btn-secondary"
            (click)="shufflePlay()"
            [disabled]="playlist.songs.length === 0"
          >
            <span class="btn-icon">🔀</span>
            Lecture aléatoire
          </button>
          @if (!isOwner) {
            <button class="btn btn-secondary" (click)="toggleFollow()">
              <span class="btn-icon">{{
                playlist.isFollowing ? "✓" : "➕"
              }}</span>
              {{ playlist.isFollowing ? "Suivi" : "Suivre" }}
            </button>
          }
          @if (isOwner) {
            <button class="btn btn-secondary" (click)="startEditing()">
              <span class="btn-icon">✏️</span>
              Modifier
            </button>
          }
        </div>
        @if (draft) {
          <form class="playlist-actions" (ngSubmit)="saveEdits()">
            <input
              name="name"
              class="edit-input"
              aria-label="Nom de la playlist"
              required
              [(ngModel)]="draft.name"
            />
            <input
              name="description"
              class="edit-input"
              aria-label="Description"
              [(ngModel)]="draft.description"
            />
            <label>
              <input type="checkbox" name="isPublic" [(ngModel)]="draft.isPublic" />
              Publique
            </label>
            <button type="submit" class="btn btn-primary" [disabled]="!draft.name.trim()">
              Enregistrer
            </button>
            <button type="button" class="btn btn-secondary" (click)="draft = null">
              Annuler
            </button>
          </form>
        }

        <!-- Liste des chansons -->
        <div class="songs-section">
          <div class="songs-header">
            <div class="header-item header-number">#</div>
            <div class="header-item header-title">Titre</div>
            <div class="header-item header-album">Album</div>
            <div class="header-item header-duration">⏱️</div>
            <div class="header-item header-actions"></div>
          </div>
          @if (playlist.songs.length > 0) {
            <div class="songs-list">
              @for (song of playlist.songs; track song._id; let i = $index) {
                <div
                  class="song-row"
                  [class.playing]="isCurrentSong(song)"
                  (click)="playSong(song, i)"
                >
                  <div class="song-number">
                    @if (!isCurrentSong(song)) {
                      <span>{{ i + 1 }}</span>
                    }
                    @if (isCurrentSong(song)) {
                      <span class="playing-indicator">♪</span>
                    }
                  </div>
                  <div class="song-info">
                    <div class="song-cover">
                      @if (song.coverUrl) {
                        <img [src]="song.coverUrl" [alt]="song.title" />
                      } @else {
                        <div class="song-default-cover">♪</div>
                      }
                    </div>
                    <div class="song-details">
                      <h4 class="song-title">{{ song.title }}</h4>
                      <p class="song-artist">{{ song.artist }}</p>
                    </div>
                  </div>
                  <div class="song-album">
                    {{ song.album || "-" }}
                  </div>
                  <div class="song-duration">
                    {{ song.duration | duration }}
                  </div>
                  <div class="song-actions">
                    <button
                      class="action-btn like-btn"
                      [class.liked]="isLiked(song._id)"
                      (click)="toggleLike(song, $event)"
                    >
                      ❤️
                    </button>
                    @if (isOwner) {
                      <button
                        class="action-btn remove-btn"
                        (click)="removeSong(song, $event)"
                      >
                        ✕
                      </button>
                    }
                  </div>
                </div>
              }
            </div>
          } @else {
            <div class="empty-songs">
              <div class="empty-icon">🎵</div>
              <h3>Cette playlist est vide</h3>
              @if (isOwner) {
                <p>Ajoutez des chansons pour commencer à écouter</p>
              }
              @if (!isOwner) {
                <p>Cette playlist ne contient aucune chanson pour le moment</p>
              }
            </div>
          }
        </div>
      </div>
    }

    <!-- État de chargement -->
    @if (!playlist && isLoading) {
      <div class="loading-state">
        <div class="loading-spinner"></div>
        <p>Chargement de la playlist...</p>
      </div>
    }

    <!-- Erreur -->
    @if (!playlist && !isLoading && errorMessage) {
      <div class="error-state">
        <div class="error-icon">❌</div>
        <h3>Erreur</h3>
        <p>{{ errorMessage }}</p>
        <button class="btn btn-primary" (click)="goBack()">Retour</button>
      </div>
    }
  `,
  styleUrls: ["./playlist-detail.component.scss"],
})
export class PlaylistDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private playlistService = inject(PlaylistService);
  private audioPlayerService = inject(AudioPlayerService);
  private songService = inject(SongService);
  private authService = inject(AuthService);
  private destroyRef = inject(DestroyRef);

  playlist: Playlist | null = null;
  isLoading = true;
  errorMessage = "";
  draft: CreatePlaylistRequest | null = null;

  get isOwner(): boolean {
    const user = this.authService.getCurrentUser();
    return !!user && this.playlist?.createdBy === user._id;
  }

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        switchMap((params) => this.loadPlaylist(params.get("id")!)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((playlist) => {
        this.playlist = playlist;
        this.isLoading = false;
      });
  }

  private loadPlaylist(id: string): Observable<Playlist | null> {
    this.playlist = null;
    this.draft = null;
    this.errorMessage = "";
    this.isLoading = true;

    return this.playlistService.getPlaylistById(id).pipe(
      catchError((error) => {
        console.error("Error loading playlist:", error);
        this.errorMessage = "Impossible de charger la playlist";
        return of(null);
      }),
    );
  }

  playAll(): void {
    if (this.playlist && this.playlist.songs.length > 0) {
      this.audioPlayerService.playSong(
        this.playlist.songs[0],
        this.playlist.songs,
        0,
      );
    }
  }

  shufflePlay(): void {
    if (this.playlist && this.playlist.songs.length > 0) {
      const shuffledSongs = shuffle(this.playlist.songs);
      this.audioPlayerService.playSong(shuffledSongs[0], shuffledSongs, 0);
    }
  }

  playSong(song: Song, index: number): void {
    if (this.playlist) {
      this.audioPlayerService.playSong(song, this.playlist.songs, index);
      this.songService.incrementPlays(song._id).subscribe();
    }
  }

  toggleFollow(): void {
    if (!this.playlist) return;

    if (this.playlist.isFollowing) {
      this.playlistService.unfollowPlaylist(this.playlist._id).subscribe({
        next: () => {
          if (this.playlist) {
            this.playlist.isFollowing = false;
          }
        },
        error: (error) => {
          console.error("Error unfollowing playlist:", error);
        },
      });
    } else {
      this.playlistService.followPlaylist(this.playlist._id).subscribe({
        next: () => {
          if (this.playlist) {
            this.playlist.isFollowing = true;
          }
        },
        error: (error) => {
          console.error("Error following playlist:", error);
        },
      });
    }
  }

  startEditing(): void {
    if (!this.playlist) return;

    const { name, description = "", isPublic } = this.playlist;
    this.draft = { name, description, isPublic };
  }

  saveEdits(): void {
    if (!this.playlist || !this.draft?.name.trim()) return;

    this.playlistService.updatePlaylist(this.playlist._id, this.draft).subscribe({
      next: ({ name, description, isPublic }) => {
        if (this.playlist) {
          this.playlist = { ...this.playlist, name, description, isPublic };
        }
        this.draft = null;
      },
      error: (error) => console.error("Error updating playlist:", error),
    });
  }

  removeSong(song: Song, event: Event): void {
    event.stopPropagation();

    if (!this.playlist) return;

    this.playlistService
      .removeSongFromPlaylist(this.playlist._id, song._id)
      .subscribe({
        next: () => {
          if (this.playlist) {
            this.playlist.songs = this.playlist.songs.filter(({ _id }) => _id !== song._id);
          }
        },
        error: (error) => {
          console.error("Error removing song:", error);
        },
      });
  }

  toggleLike(song: Song, event: Event): void {
    event.stopPropagation();

    this.songService.toggleLike(song._id).subscribe({
      error: (error) => console.error("Error toggling like:", error),
    });
  }

  isCurrentSong(song: Song): boolean {
    const currentState = this.audioPlayerService.getCurrentState();
    return currentState.currentSong?._id === song._id;
  }

  isLiked(songId: string): boolean {
    return this.songService.isLiked(songId);
  }

  goBack(): void {
    this.router.navigate(["/playlists"]);
  }
}
