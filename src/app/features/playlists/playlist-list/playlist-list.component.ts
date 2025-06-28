import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PlaylistService } from '../../../core/services/playlist.service';
import { AudioPlayerService } from '../../../core/services/audio-player.service';
import { Playlist } from '../../../shared/models/playlist.model';

@Component({
  selector: 'app-playlist-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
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
      <div class="tab-content" *ngIf="activeTab === 'my'">
        <div class="playlists-grid" *ngIf="myPlaylists.length > 0; else noMyPlaylists">
          <div 
            *ngFor="let playlist of myPlaylists"
            class="playlist-card"
            [routerLink]="['/playlists', playlist._id]"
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
              
              <div class="playlist-overlay">
                <button class="play-btn" (click)="playPlaylist(playlist, $event)">
                  ▶️
                </button>
              </div>
            </div>
            
            <div class="playlist-info">
              <h3 class="playlist-name">{{ playlist.name }}</h3>
              <p class="playlist-description" *ngIf="playlist.description">
                {{ playlist.description }}
              </p>
              <p class="playlist-meta">
                {{ playlist.songs.length }} titre(s) • 
                {{ formatDuration(playlist.totalDuration) }}
                <span *ngIf="playlist.isPublic" class="public-badge">Public</span>
              </p>
            </div>
          </div>
        </div>

        <ng-template #noMyPlaylists>
          <div class="empty-state">
            <div class="empty-icon">📋</div>
            <h3>Aucune playlist</h3>
            <p>Créez votre première playlist pour organiser votre musique</p>
            <button class="btn btn-primary" (click)="createPlaylist()">
              Créer une playlist
            </button>
          </div>
        </ng-template>
      </div>

      <!-- Playlists publiques -->
      <div class="tab-content" *ngIf="activeTab === 'public'">
        <div class="playlists-grid" *ngIf="publicPlaylists.length > 0; else noPublicPlaylists">
          <div 
            *ngFor="let playlist of publicPlaylists"
            class="playlist-card"
            [routerLink]="['/playlists', playlist._id]"
          >
            <div class="playlist-cover">
              <img 
                *ngIf="playlist.coverUrl; else defaultCover2" 
                [src]="playlist.coverUrl" 
                [alt]="playlist.name"
                class="cover-image"
              >
              <ng-template #defaultCover2>
                <div class="default-cover">♪</div>
              </ng-template>
              
              <div class="playlist-overlay">
                <button class="play-btn" (click)="playPlaylist(playlist, $event)">
                  ▶️
                </button>
              </div>
            </div>
            
            <div class="playlist-info">
              <h3 class="playlist-name">{{ playlist.name }}</h3>
              <p class="playlist-description" *ngIf="playlist.description">
                {{ playlist.description }}
              </p>
              <p class="playlist-meta">
                {{ playlist.songs.length }} titre(s) • 
                {{ formatDuration(playlist.totalDuration) }} •
                <span class="public-badge">Public</span>
              </p>
            </div>
          </div>
        </div>

        <ng-template #noPublicPlaylists>
          <div class="empty-state">
            <div class="empty-icon">🌍</div>
            <h3>Aucune playlist publique</h3>
            <p>Aucune playlist publique n'est disponible pour le moment</p>
          </div>
        </ng-template>
      </div>

      <!-- Playlists suivies -->
      <div class="tab-content" *ngIf="activeTab === 'followed'">
        <div class="playlists-grid" *ngIf="followedPlaylists.length > 0; else noFollowedPlaylists">
          <div 
            *ngFor="let playlist of followedPlaylists"
            class="playlist-card"
            [routerLink]="['/playlists', playlist._id]"
          >
            <div class="playlist-cover">
              <img 
                *ngIf="playlist.coverUrl; else defaultCover3" 
                [src]="playlist.coverUrl" 
                [alt]="playlist.name"
                class="cover-image"
              >
              <ng-template #defaultCover3>
                <div class="default-cover">♪</div>
              </ng-template>
              
              <div class="playlist-overlay">
                <button class="play-btn" (click)="playPlaylist(playlist, $event)">
                  ▶️
                </button>
              </div>
            </div>
            
            <div class="playlist-info">
              <h3 class="playlist-name">{{ playlist.name }}</h3>
              <p class="playlist-description" *ngIf="playlist.description">
                {{ playlist.description }}
              </p>
              <p class="playlist-meta">
                {{ playlist.songs.length }} titre(s) • 
                {{ formatDuration(playlist.totalDuration) }} •
                <span class="public-badge">Suivi</span>
              </p>
            </div>
          </div>
        </div>

        <ng-template #noFollowedPlaylists>
          <div class="empty-state">
            <div class="empty-icon">👥</div>
            <h3>Aucune playlist suivie</h3>
            <p>Découvrez et suivez des playlists créées par d'autres utilisateurs</p>
            <button class="btn btn-primary" (click)="setActiveTab('public')">
              Explorer les playlists
            </button>
          </div>
        </ng-template>
      </div>
    </div>
  `,
  styleUrls: ['./playlist-list.component.scss']
})
export class PlaylistListComponent implements OnInit {
  activeTab = 'my';
  myPlaylists: Playlist[] = [];
  publicPlaylists: Playlist[] = [];
  followedPlaylists: Playlist[] = [];
  isLoading = false;

  constructor(
    private playlistService: PlaylistService,
    private audioPlayerService: AudioPlayerService
  ) {}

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
        console.error('Error loading my playlists:', error);
      }
    });
  }

  loadPublicPlaylists(): void {
    this.playlistService.getPublicPlaylists().subscribe({
      next: (playlists) => {
        this.publicPlaylists = playlists;
      },
      error: (error) => {
        console.error('Error loading public playlists:', error);
      }
    });
  }

  loadFollowedPlaylists(): void {
    this.playlistService.getFollowedPlaylists().subscribe({
      next: (playlists) => {
        this.followedPlaylists = playlists;
      },
      error: (error) => {
        console.error('Error loading followed playlists:', error);
      }
    });
  }

  setActiveTab(tab: string): void {
    this.activeTab = tab;
  }

  createPlaylist(): void {
    const playlistData = {
      name: `Ma playlist #${this.myPlaylists.length + 1}`,
      description: 'Nouvelle playlist',
      isPublic: false
    };

    this.playlistService.createPlaylist(playlistData).subscribe({
      next: (playlist) => {
        this.myPlaylists.unshift(playlist);
      },
      error: (error) => {
        console.error('Error creating playlist:', error);
      }
    });
  }

  playPlaylist(playlist: Playlist, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    
    if (playlist.songs.length > 0) {
      this.audioPlayerService.playSong(playlist.songs[0], playlist.songs, 0);
    }
  }

  formatDuration(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}min`;
    }
    return `${minutes}min`;
  }
}