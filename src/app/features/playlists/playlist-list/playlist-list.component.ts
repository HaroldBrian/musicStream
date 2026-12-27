import { Component, OnInit, inject } from "@angular/core";

import { RouterModule } from "@angular/router";
import { PlaylistService } from "../../../core/services/playlist.service";
import { AudioPlayerService } from "../../../core/services/audio-player.service";
import { DurationPipe } from "../../../shared/pipes/duration.pipe";
import { Playlist } from "../../../shared/models/playlist.model";

@Component({
  selector: "app-playlist-list",
  standalone: true,
  imports: [DurationPipe, RouterModule],
  template: `
    <div class="playlist-list-container">
      <div class="page-header">
        <h1 class="page-title">Toutes les playlists</h1>
        <button class="btn btn-primary" (click)="createPlaylist()">
          <span class="btn-icon">➕</span>
          Nouvelle playlist
        </button>
      </div>

      <div class="playlists-tabs">
        <button
          class="tab-btn"
          [class.active]="activeTab === 'my'"
          (click)="setActiveTab('my')"
        >
          Mes playlists ({{ myPlaylists.length }})
        </button>
        <button
          class="tab-btn"
          [class.active]="activeTab === 'public'"
          (click)="setActiveTab('public')"
        >
          Playlists publiques ({{ publicPlaylists.length }})
        </button>
        <button
          class="tab-btn"
          [class.active]="activeTab === 'followed'"
          (click)="setActiveTab('followed')"
        >
          Suivies ({{ followedPlaylists.length }})
        </button>
      </div>

      <!-- Mes playlists -->
      @if (activeTab === "my") {
        <div class="tab-content">
          @if (myPlaylists.length > 0) {
            <div class="playlists-grid">
              @for (playlist of myPlaylists; track playlist._id) {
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
                        class="play-btn"
                        (click)="playPlaylist(playlist, $event)"
                      >
                        ▶️
                      </button>
                    </div>
                  </div>
                  <div class="playlist-info">
                    <h3 class="playlist-name">{{ playlist.name }}</h3>
                    @if (playlist.description) {
                      <p class="playlist-description">
                        {{ playlist.description }}
                      </p>
                    }
                    <p class="playlist-meta">
                      {{ playlist.songs.length }} titre(s) •
                      {{ playlist.totalDuration | duration: "long" }}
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
              <div class="empty-icon">📋</div>
              <h3>Aucune playlist</h3>
              <p>Créez votre première playlist pour organiser votre musique</p>
              <button class="btn btn-primary" (click)="createPlaylist()">
                Créer une playlist
              </button>
            </div>
          }
        </div>
      }

      <!-- Playlists publiques -->
      @if (activeTab === "public") {
        <div class="tab-content">
          @if (publicPlaylists.length > 0) {
            <div class="playlists-grid">
              @for (playlist of publicPlaylists; track playlist._id) {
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
                        class="play-btn"
                        (click)="playPlaylist(playlist, $event)"
                      >
                        ▶️
                      </button>
                    </div>
                  </div>
                  <div class="playlist-info">
                    <h3 class="playlist-name">{{ playlist.name }}</h3>
                    @if (playlist.description) {
                      <p class="playlist-description">
                        {{ playlist.description }}
                      </p>
                    }
                    <p class="playlist-meta">
                      {{ playlist.songs.length }} titre(s) •
                      {{ playlist.totalDuration | duration: "long" }} •
                      <span class="public-badge">Public</span>
                    </p>
                  </div>
                </div>
              }
            </div>
          } @else {
            <div class="empty-state">
              <div class="empty-icon">🌍</div>
              <h3>Aucune playlist publique</h3>
              <p>Aucune playlist publique n'est disponible pour le moment</p>
            </div>
          }
        </div>
      }

      <!-- Playlists suivies -->
      @if (activeTab === "followed") {
        <div class="tab-content">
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
                        class="play-btn"
                        (click)="playPlaylist(playlist, $event)"
                      >
                        ▶️
                      </button>
                    </div>
                  </div>
                  <div class="playlist-info">
                    <h3 class="playlist-name">{{ playlist.name }}</h3>
                    @if (playlist.description) {
                      <p class="playlist-description">
                        {{ playlist.description }}
                      </p>
                    }
                    <p class="playlist-meta">
                      {{ playlist.songs.length }} titre(s) •
                      {{ playlist.totalDuration | duration: "long" }} •
                      <span class="public-badge">Suivi</span>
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
              <button class="btn btn-primary" (click)="setActiveTab('public')">
                Explorer les playlists
              </button>
            </div>
          }
        </div>
      }
    </div>
  `,
  styleUrls: ["./playlist-list.component.scss"],
})
export class PlaylistListComponent implements OnInit {
  private playlistService = inject(PlaylistService);
  private audioPlayerService = inject(AudioPlayerService);

  activeTab = "my";
  myPlaylists: Playlist[] = [];
  publicPlaylists: Playlist[] = [];
  followedPlaylists: Playlist[] = [];
  isLoading = false;

  ngOnInit(): void {
    this.loadAllPlaylists();
  }

  loadAllPlaylists(): void {
    this.loadMyPlaylists();
    this.loadPublicPlaylists();
    this.loadFollowedPlaylists();
  }

  loadMyPlaylists(): void {
    this.playlistService.getUserPlaylists().subscribe({
      next: (playlists) => {
        this.myPlaylists = playlists;
      },
      error: (error) => {
        console.error("Error loading my playlists:", error);
      },
    });
  }

  loadPublicPlaylists(): void {
    this.playlistService.getPublicPlaylists().subscribe({
      next: (playlists) => {
        this.publicPlaylists = playlists;
      },
      error: (error) => {
        console.error("Error loading public playlists:", error);
      },
    });
  }

  loadFollowedPlaylists(): void {
    this.playlistService.getFollowedPlaylists().subscribe({
      next: (playlists) => {
        this.followedPlaylists = playlists;
      },
      error: (error) => {
        console.error("Error loading followed playlists:", error);
      },
    });
  }

  setActiveTab(tab: string): void {
    this.activeTab = tab;
  }

  createPlaylist(): void {
    const playlistData = {
      name: `Ma playlist #${this.myPlaylists.length + 1}`,
      description: "Nouvelle playlist",
      isPublic: false,
    };

    this.playlistService.createPlaylist(playlistData).subscribe({
      next: (playlist) => {
        this.myPlaylists.unshift(playlist);
      },
      error: (error) => {
        console.error("Error creating playlist:", error);
      },
    });
  }

  playPlaylist(playlist: Playlist, event: Event): void {
    event.preventDefault();
    event.stopPropagation();

    if (playlist.songs.length > 0) {
      this.audioPlayerService.playSong(playlist.songs[0], playlist.songs, 0);
    }
  }
}
