import { Component, DestroyRef, OnInit, inject } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";

import { FormsModule } from "@angular/forms";
import { AuthService } from "../../core/services/auth.service";
import { SongService } from "../../core/services/song.service";
import { PlaylistService } from "../../core/services/playlist.service";
import { User } from "../../shared/models/user.model";
import { Song } from "../../shared/models/song.model";
import { Playlist } from "../../shared/models/playlist.model";

@Component({
  selector: "app-profile",
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="profile-container">
      @if (currentUser) {
        <div class="profile-header">
          <div class="profile-avatar">
            <div class="avatar-circle">
              {{ currentUser.username.charAt(0).toUpperCase() }}
            </div>
          </div>
          <div class="profile-info">
            <h1 class="profile-name">{{ currentUser.username }}</h1>
            <p class="profile-email">{{ currentUser.email }}</p>
            <div class="profile-stats">
              <div class="stat">
                <span class="stat-number">{{ userPlaylists.length }}</span>
                <span class="stat-label">Playlists</span>
              </div>
              <div class="stat">
                <span class="stat-number">{{ likedSongs.length }}</span>
                <span class="stat-label">Titres aimés</span>
              </div>
              <div class="stat">
                <span class="stat-number">{{
                  currentUser.followers.length
                }}</span>
                <span class="stat-label">Abonnés</span>
              </div>
              <div class="stat">
                <span class="stat-number">{{
                  currentUser.following.length
                }}</span>
                <span class="stat-label">Abonnements</span>
              </div>
            </div>
          </div>
        </div>
      }

      <div class="profile-content">
        <div class="content-tabs">
          <button
            class="tab-btn"
            [class.active]="activeTab === 'overview'"
            (click)="setActiveTab('overview')"
          >
            Vue d'ensemble
          </button>
          <button
            class="tab-btn"
            [class.active]="activeTab === 'playlists'"
            (click)="setActiveTab('playlists')"
          >
            Mes playlists
          </button>
          <button
            class="tab-btn"
            [class.active]="activeTab === 'settings'"
            (click)="setActiveTab('settings')"
          >
            Paramètres
          </button>
        </div>

        <!-- Vue d'ensemble -->
        @if (activeTab === "overview") {
          <div class="tab-content">
            <div class="overview-section">
              <h3 class="section-title">Activité récente</h3>
              <div class="activity-list">
                <div class="activity-item">
                  <div class="activity-icon">🎵</div>
                  <div class="activity-text">
                    <p>
                      Vous avez aimé
                      <strong>{{ likedSongs.length }}</strong> chansons
                    </p>
                    <span class="activity-time">Aujourd'hui</span>
                  </div>
                </div>
                <div class="activity-item">
                  <div class="activity-icon">📋</div>
                  <div class="activity-text">
                    <p>
                      Vous avez créé
                      <strong>{{ userPlaylists.length }}</strong> playlists
                    </p>
                    <span class="activity-time">Cette semaine</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="overview-section">
              <h3 class="section-title">Genres préférés</h3>
              <div class="genres-list">
                <span class="genre-tag">Pop</span>
                <span class="genre-tag">Rock</span>
                <span class="genre-tag">Jazz</span>
                <span class="genre-tag">Électronique</span>
              </div>
            </div>
          </div>
        }

        <!-- Playlists -->
        @if (activeTab === "playlists") {
          <div class="tab-content">
            <div class="playlists-grid">
              @for (playlist of userPlaylists; track playlist._id) {
                <div class="playlist-card">
                  <div class="playlist-cover">
                    @if (playlist.coverUrl) {
                      <img [src]="playlist.coverUrl" [alt]="playlist.name" />
                    } @else {
                      <div class="default-cover">♪</div>
                    }
                  </div>
                  <div class="playlist-info">
                    <h4 class="playlist-name">{{ playlist.name }}</h4>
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
          </div>
        }

        <!-- Paramètres -->
        @if (activeTab === "settings") {
          <div class="tab-content">
            <div class="settings-section">
              <h3 class="section-title">Informations du compte</h3>
              <form class="settings-form">
                <div class="form-group">
                  <label class="form-label">Nom d'utilisateur</label>
                  <input
                    type="text"
                    class="form-input"
                    [value]="currentUser?.username"
                    readonly
                  />
                </div>
                <div class="form-group">
                  <label class="form-label">Email</label>
                  <input
                    type="email"
                    class="form-input"
                    [value]="currentUser?.email"
                    readonly
                  />
                </div>
                <div class="form-group">
                  <label class="form-label">Type de compte</label>
                  <input
                    type="text"
                    class="form-input"
                    [value]="
                      currentUser?.role === 'artist' ? 'Artiste' : 'Auditeur'
                    "
                    readonly
                  />
                </div>
              </form>
            </div>
            <div class="settings-section">
              <h3 class="section-title">Actions</h3>
              <div class="action-buttons">
                <button class="btn btn-secondary">
                  Changer le mot de passe
                </button>
                <button class="btn btn-secondary">Exporter mes données</button>
                <button class="btn btn-secondary" style="color: var(--error);">
                  Supprimer le compte
                </button>
              </div>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styleUrls: ["./profile.component.scss"],
})
export class ProfileComponent implements OnInit {
  private authService = inject(AuthService);
  private destroyRef = inject(DestroyRef);
  private songService = inject(SongService);
  private playlistService = inject(PlaylistService);

  currentUser: User | null = null;
  userPlaylists: Playlist[] = [];
  likedSongs: Song[] = [];
  activeTab = "overview";

  ngOnInit(): void {
    this.loadUserData();
    this.loadUserPlaylists();
    this.loadLikedSongs();
  }

  loadUserData(): void {
    this.authService.currentUser$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((user) => {
      this.currentUser = user;
    });
  }

  loadUserPlaylists(): void {
    this.playlistService.getUserPlaylists().subscribe({
      next: (playlists) => {
        this.userPlaylists = playlists;
      },
      error: (error) => {
        console.error("Error loading playlists:", error);
      },
    });
  }

  loadLikedSongs(): void {
    this.songService.getUserLikedSongs().subscribe({
      next: (songs) => {
        this.likedSongs = songs;
      },
      error: (error) => {
        console.error("Error loading liked songs:", error);
      },
    });
  }

  setActiveTab(tab: string): void {
    this.activeTab = tab;
  }
}
