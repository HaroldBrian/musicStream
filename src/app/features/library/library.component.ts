import { Component, OnInit, inject } from "@angular/core";

import { RouterModule } from "@angular/router";
import { SongService } from "../../core/services/song.service";
import { PlaylistService } from "../../core/services/playlist.service";
import { AudioPlayerService } from "../../core/services/audio-player.service";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { ListeningHistoryService } from "../../core/services/listening-history.service";
import { shuffle } from "../../shared/utils/shuffle";
import { Song } from "../../shared/models/song.model";
import { Playlist } from "../../shared/models/playlist.model";
import { SongCardComponent } from "../../shared/components/song-card/song-card.component";

@Component({
  selector: "app-library",
  standalone: true,
  imports: [RouterModule, SongCardComponent],
  template: `
    <div class="library-container">
      <header class="library-header">
        <h1 class="library-title">Ma bibliothèque</h1>
        <p class="library-subtitle">
          Retrouvez toute votre musique en un seul endroit
        </p>
      </header>

      <!-- Navigation des sections -->
      <nav class="library-nav">
        @for (tab of tabs; track tab.id) {
          <button
            class="nav-tab"
            [class.active]="activeTab === tab.id"
            (click)="setActiveTab(tab.id)"
          >
            <span class="tab-icon">{{ tab.icon }}</span>
            <span class="tab-label">{{ tab.label }}</span>
            @if (tab.count !== undefined) {
              <span class="tab-count">({{ tab.count }})</span>
            }
          </button>
        }
      </nav>

      <!-- Section Titres likés -->
      @if (activeTab === "liked") {
        <section class="library-section">
          <div class="section-header">
            <h2 class="section-title">Titres que vous aimez</h2>
            <div class="section-actions">
              @if (likedSongs.length > 0) {
                <button class="action-btn" (click)="playAllLiked()">
                  <span class="action-icon">▶️</span>
                  Tout lire
                </button>
              }
              @if (likedSongs.length > 0) {
                <button class="action-btn" (click)="shuffleLiked()">
                  <span class="action-icon">🔀</span>
                  Lecture aléatoire
                </button>
              }
            </div>
          </div>
          @if (likedSongs.length > 0) {
            <div class="songs-grid">
              @for (song of likedSongs; track song._id) {
                <app-song-card
                  [song]="song"
                  (play)="playSong($event, likedSongs)"
                (likeChange)="loadLikedSongs()"
                ></app-song-card>
              }
            </div>
          } @else {
            <div class="empty-state">
              <div class="empty-icon">❤️</div>
              <h3>Aucun titre liké</h3>
              <p>Les titres que vous aimez apparaîtront ici</p>
              <button routerLink="/search" class="btn btn-primary">
                Découvrir de la musique
              </button>
            </div>
          }
        </section>
      }

      <!-- Section Playlists -->
      @if (activeTab === "playlists") {
        <section class="library-section">
          <div class="section-header">
            <h2 class="section-title">Mes playlists</h2>
            <div class="section-actions">
              <button class="action-btn" (click)="createPlaylist()">
                <span class="action-icon">➕</span>
                Nouvelle playlist
              </button>
            </div>
          </div>
          @if (userPlaylists.length > 0) {
            <div class="playlists-grid">
              @for (playlist of userPlaylists; track playlist._id) {
                <div
                  class="playlist-card"
                  [routerLink]="['/playlists', playlist._id]"
                >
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
                    <div class="playlist-overlay">
                      <button
                        class="play-playlist-btn"
                        (click)="playPlaylist(playlist, $event)"
                      >
                        ▶️
                      </button>
                    </div>
                  </div>
                  <div class="playlist-info">
                    <h3 class="playlist-name">{{ playlist.name }}</h3>
                    <p class="playlist-meta">
                      {{ playlist.songs.length }} titre(s)
                      @if (playlist.isPublic) {
                        <span class="public-badge">Public</span>
                      }
                    </p>
                  </div>
                </div>
              }
            </div>
          } @else {
            <div class="empty-state">
              <div class="empty-icon">🎵</div>
              <h3>Aucune playlist</h3>
              <p>Créez votre première playlist pour organiser votre musique</p>
              <button class="btn btn-primary" (click)="createPlaylist()">
                Créer une playlist
              </button>
            </div>
          }
        </section>
      }

      <!-- Section Playlists suivies -->
      @if (activeTab === "followed") {
        <section class="library-section">
          <div class="section-header">
            <h2 class="section-title">Playlists suivies</h2>
          </div>
          @if (followedPlaylists.length > 0) {
            <div class="playlists-grid">
              @for (playlist of followedPlaylists; track playlist._id) {
                <div
                  class="playlist-card"
                  [routerLink]="['/playlists', playlist._id]"
                >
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
                    <div class="playlist-overlay">
                      <button
                        class="play-playlist-btn"
                        (click)="playPlaylist(playlist, $event)"
                      >
                        ▶️
                      </button>
                    </div>
                  </div>
                  <div class="playlist-info">
                    <h3 class="playlist-name">{{ playlist.name }}</h3>
                    <p class="playlist-meta">
                      {{ playlist.songs.length }} titre(s) • Publique
                    </p>
                  </div>
                </div>
              }
            </div>
          } @else {
            <div class="empty-state">
              <div class="empty-icon">👥</div>
              <h3>Aucune playlist suivie</h3>
              <p>
                Découvrez et suivez des playlists créées par d'autres
                utilisateurs
              </p>
              <button routerLink="/search" class="btn btn-primary">
                Explorer les playlists
              </button>
            </div>
          }
        </section>
      }

      <!-- Section Récemment joués -->
      @if (activeTab === "recent") {
        <section class="library-section">
          <div class="section-header">
            <h2 class="section-title">Récemment joués</h2>
            <div class="section-actions">
              <button class="action-btn" (click)="clearRecentHistory()">
                <span class="action-icon">🗑️</span>
                Effacer l'historique
              </button>
            </div>
          </div>
          @if (recentSongs.length > 0) {
            <div class="songs-grid">
              @for (song of recentSongs; track song._id) {
                <app-song-card
                  [song]="song"
                  (play)="playSong($event, recentSongs)"
                  (likeChange)="loadLikedSongs()"
                ></app-song-card>
              }
            </div>
          } @else {
            <div class="empty-state">
              <div class="empty-icon">🕒</div>
              <h3>Historique vide</h3>
              <p>Votre historique d'écoute apparaîtra ici</p>
            </div>
          }
        </section>
      }
    </div>
  `,
  styleUrls: ["./library.component.scss"],
})
export class LibraryComponent implements OnInit {
  private songService = inject(SongService);
  private playlistService = inject(PlaylistService);
  private audioPlayerService = inject(AudioPlayerService);
  private historyService = inject(ListeningHistoryService);

  activeTab = "liked";
  likedSongs: Song[] = [];
  recentSongs: Song[] = [];
  userPlaylists: Playlist[] = [];
  followedPlaylists: Playlist[] = [];
  isLoading = true;

  tabs = [
    { id: "liked", label: "Titres likés", icon: "❤️", count: 0 },
    { id: "playlists", label: "Mes playlists", icon: "📋", count: 0 },
    { id: "followed", label: "Suivies", icon: "👥", count: 0 },
    { id: "recent", label: "Récents", icon: "🕒" },
  ];

  constructor() {
    this.historyService.songs$
      .pipe(takeUntilDestroyed())
      .subscribe((songs) => (this.recentSongs = songs));
  }

  ngOnInit(): void {
    this.loadLibraryData();
  }

  loadLibraryData(): void {
    this.loadLikedSongs();
    this.loadUserPlaylists();
    this.loadFollowedPlaylists();
  }

  loadLikedSongs(): void {
    this.songService.getUserLikedSongs().subscribe({
      next: (songs) => {
        this.likedSongs = songs;
        this.updateTabCount("liked", songs.length);
      },
      error: (error) => {
        console.error("Error loading liked songs:", error);
      },
    });
  }

  loadUserPlaylists(): void {
    this.playlistService.getUserPlaylists().subscribe({
      next: (playlists) => {
        this.userPlaylists = playlists;
        this.updateTabCount("playlists", playlists.length);
      },
      error: (error) => {
        console.error("Error loading user playlists:", error);
      },
    });
  }

  loadFollowedPlaylists(): void {
    this.playlistService.getFollowedPlaylists().subscribe({
      next: (playlists) => {
        this.followedPlaylists = playlists;
        this.updateTabCount("followed", playlists.length);
        this.isLoading = false;
      },
      error: (error) => {
        console.error("Error loading followed playlists:", error);
        this.isLoading = false;
      },
    });
  }

  setActiveTab(tabId: string): void {
    this.activeTab = tabId;
  }

  updateTabCount(tabId: string, count: number): void {
    const tab = this.tabs.find((t) => t.id === tabId);
    if (tab) {
      tab.count = count;
    }
  }

  playSong(song: Song, queue: Song[]): void {
    const songIndex = queue.findIndex((s) => s._id === song._id);

    this.audioPlayerService.playSong(song, queue, songIndex);
    this.songService.incrementPlays(song._id).subscribe();
  }

  playAllLiked(): void {
    if (this.likedSongs.length > 0) {
      this.audioPlayerService.playSong(this.likedSongs[0], this.likedSongs, 0);
    }
  }

  shuffleLiked(): void {
    if (this.likedSongs.length > 0) {
      const shuffledSongs = shuffle(this.likedSongs);
      this.audioPlayerService.playSong(shuffledSongs[0], shuffledSongs, 0);
    }
  }

  playPlaylist(playlist: Playlist, event: Event): void {
    event.preventDefault();
    event.stopPropagation();

    if (playlist.songs.length > 0) {
      this.audioPlayerService.playSong(playlist.songs[0], playlist.songs, 0);
    }
  }

  createPlaylist(): void {
    const playlistData = {
      name: `Ma playlist #${this.userPlaylists.length + 1}`,
      description: "Nouvelle playlist",
      isPublic: false,
    };

    this.playlistService.createPlaylist(playlistData).subscribe({
      next: (playlist) => {
        this.userPlaylists.unshift(playlist);
        this.updateTabCount("playlists", this.userPlaylists.length);
      },
      error: (error) => {
        console.error("Error creating playlist:", error);
      },
    });
  }

  clearRecentHistory(): void {
    this.historyService.clear();
  }
}
