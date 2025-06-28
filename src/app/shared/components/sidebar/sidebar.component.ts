import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PlaylistService } from '../../../core/services/playlist.service';
import { Playlist } from '../../models/playlist.model';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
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
              <a routerLink="/search" routerLinkActive="active" class="nav-link">
                <span class="nav-icon">🔍</span>
                <span class="nav-text">Rechercher</span>
              </a>
            </li>
            <li class="nav-item">
              <a routerLink="/library" routerLinkActive="active" class="nav-link">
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
          <button class="action-btn">
            <span class="action-icon">❤️</span>
            <span class="action-text">Titres likés</span>
          </button>
        </div>

        <div class="divider"></div>

        <!-- Playlists -->
        <div class="playlists-section">
          <div class="section-header">
            <h3 class="section-title">Mes playlists</h3>
            <button class="refresh-btn" (click)="loadPlaylists()">↻</button>
          </div>
          
          <div class="playlists-list" *ngIf="playlists.length > 0; else noPlaylists">
            <div 
              *ngFor="let playlist of playlists" 
              class="playlist-item"
              [routerLink]="['/playlists', playlist._id]"
              routerLinkActive="active"
            >
              <div class="playlist-cover">
                <img 
                  *ngIf="playlist.coverUrl; else defaultCover" 
                  [src]="playlist.coverUrl" 
                  [alt]="playlist.name"
                  class="cover-image"
                >
                <ng-template #defaultCover>
                  <div class="default-cover">♪</div>
                </ng-template>
              </div>
              
              <div class="playlist-info">
                <h4 class="playlist-name">{{ playlist.name }}</h4>
                <p class="playlist-meta">
                  {{ playlist.songs.length }} titre(s)
                  <span *ngIf="playlist.isPublic" class="public-badge">Public</span>
                </p>
              </div>
            </div>
          </div>

          <ng-template #noPlaylists>
            <div class="empty-state">
              <div class="empty-icon">🎵</div>
              <p class="empty-text">Aucune playlist</p>
              <button class="btn btn-primary btn-sm" (click)="createPlaylist()">
                Créer ma première playlist
              </button>
            </div>
          </ng-template>
        </div>

        <!-- Section récemment joués -->
        <div class="recent-section">
          <h3 class="section-title">Récemment joués</h3>
          <div class="recent-items">
            <div class="recent-item">
              <div class="recent-cover"></div>
              <div class="recent-info">
                <span class="recent-name">Dernière écoute</span>
                <span class="recent-type">Chanson</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer de la sidebar -->
      <div class="sidebar-footer">
        <div class="legal-links">
          <a href="#" class="legal-link">Confidentialité</a>
          <a href="#" class="legal-link">Conditions</a>
        </div>
        <p class="version">Version 1.0.0</p>
      </div>
    </aside>
  `,
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent implements OnInit {
  playlists: Playlist[] = [];
  isLoading = false;

  constructor(private playlistService: PlaylistService) {}

  ngOnInit(): void {
    this.loadPlaylists();
  }

  loadPlaylists(): void {
    this.isLoading = true;
    this.playlistService.getUserPlaylists().subscribe({
      next: (playlists) => {
        this.playlists = playlists;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading playlists:', error);
        this.isLoading = false;
      }
    });
  }

  createPlaylist(): void {
    const playlistData = {
      name: `Ma playlist #${this.playlists.length + 1}`,
      description: 'Nouvelle playlist',
      isPublic: false
    };

    this.playlistService.createPlaylist(playlistData).subscribe({
      next: (playlist) => {
        this.playlists.unshift(playlist);
      },
      error: (error) => {
        console.error('Error creating playlist:', error);
      }
    });
  }
}