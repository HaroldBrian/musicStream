import { Component, inject } from "@angular/core";

import { RouterModule } from "@angular/router";
import { AsyncPipe, SlicePipe } from "@angular/common";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { AuthService } from "../../../core/services/auth.service";
import { ListeningHistoryService } from "../../../core/services/listening-history.service";
import { PlaylistService } from "../../../core/services/playlist.service";
import { Playlist } from "../../models/playlist.model";

@Component({
  selector: "app-sidebar",
  standalone: true,
  imports: [AsyncPipe, SlicePipe, RouterModule],
  template: `
    <aside class="sidebar">
      <div class="sidebar-content">
        <!-- Navigation principale -->
        <nav class="main-nav">
          <ul class="nav-list">
            <li class="nav-item">
              <a routerLink="/home" routerLinkActive="active" class="nav-link">
                <span class="nav-icon">🏠</span>
                <span class="nav-text">Accueil</span>
              </a>
            </li>
            <li class="nav-item">
              <a
                routerLink="/search"
                routerLinkActive="active"
                class="nav-link"
              >
                <span class="nav-icon">🔍</span>
                <span class="nav-text">Rechercher</span>
              </a>
            </li>
            <li class="nav-item">
              <a
                routerLink="/library"
                routerLinkActive="active"
                class="nav-link"
              >
                <span class="nav-icon">📚</span>
                <span class="nav-text">Ma bibliothèque</span>
              </a>
            </li>
          </ul>
        </nav>

        <div class="divider"></div>

        <!-- Actions rapides -->
        <div class="quick-actions">
          <button class="action-btn" (click)="createPlaylist()">
            <span class="action-icon">➕</span>
            <span class="action-text">Créer une playlist</span>
          </button>
          <a class="action-btn" routerLink="/library">
            <span class="action-icon">❤️</span>
            <span class="action-text">Titres likés</span>
          </a>
        </div>

        <div class="divider"></div>

        <!-- Playlists -->
        <div class="playlists-section">
          <div class="section-header">
            <h3 class="section-title">Mes playlists</h3>
            <button class="refresh-btn" (click)="loadPlaylists()">↻</button>
          </div>

          @if (playlists.length > 0) {
            <div class="playlists-list">
              @for (playlist of playlists; track playlist._id) {
                <div
                  class="playlist-item"
                  [routerLink]="['/playlists', playlist._id]"
                  routerLinkActive="active"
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
          } @else {
            <div class="empty-state">
              <div class="empty-icon">🎵</div>
              <p class="empty-text">Aucune playlist</p>
              <button class="btn btn-primary btn-sm" (click)="createPlaylist()">
                Créer ma première playlist
              </button>
            </div>
          }
        </div>

        <!-- Section récemment joués -->
        <div class="recent-section">
          <h3 class="section-title">Récemment joués</h3>
          <div class="recent-items">
            @for (song of recentSongs$ | async | slice: 0 : 3; track song._id) {
              <div class="recent-item">
                <div class="recent-cover"></div>
                <div class="recent-info">
                  <span class="recent-name">{{ song.title }}</span>
                  <span class="recent-type">{{ song.artist }}</span>
                </div>
              </div>
            } @empty {
              <p class="empty-text">Aucune écoute récente</p>
            }
          </div>
        </div>
      </div>

      <!-- Footer de la sidebar -->
      <div class="sidebar-footer">
        <p class="version">Version 1.0.0</p>
      </div>
    </aside>
  `,
  styleUrls: ["./sidebar.component.scss"],
})
export class SidebarComponent {
  private playlistService = inject(PlaylistService);
  private authService = inject(AuthService);

  readonly recentSongs$ = inject(ListeningHistoryService).songs$;

  playlists: Playlist[] = [];
  isLoading = false;

  constructor() {
    // Les playlists sont liées au compte : on ne les demande qu'une fois connecté.
    this.authService.currentUser$.pipe(takeUntilDestroyed()).subscribe((user) => {
      if (user) {
        this.loadPlaylists();
      } else {
        this.playlists = [];
      }
    });
  }

  loadPlaylists(): void {
    this.isLoading = true;
    this.playlistService.getUserPlaylists().subscribe({
      next: (playlists) => {
        this.playlists = playlists;
        this.isLoading = false;
      },
      error: (error) => {
        console.error("Error loading playlists:", error);
        this.isLoading = false;
      },
    });
  }

  createPlaylist(): void {
    const playlistData = {
      name: `Ma playlist #${this.playlists.length + 1}`,
      description: "Nouvelle playlist",
      isPublic: false,
    };

    this.playlistService.createPlaylist(playlistData).subscribe({
      next: (playlist) => {
        this.playlists.unshift(playlist);
      },
      error: (error) => {
        console.error("Error creating playlist:", error);
      },
    });
  }
}
