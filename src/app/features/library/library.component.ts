import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SongService } from '../../core/services/song.service';
import { PlaylistService } from '../../core/services/playlist.service';
import { AudioPlayerService } from '../../core/services/audio-player.service';
import { Song } from '../../shared/models/song.model';
import { Playlist } from '../../shared/models/playlist.model';
import { SongCardComponent } from '../../shared/components/song-card/song-card.component';

@Component({
  selector: 'app-library',
  standalone: true,
  imports: [CommonModule, RouterModule, SongCardComponent],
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
        <button 
          *ngFor="let tab of tabs"
          class="nav-tab"
          [class.active]="activeTab === tab.id"
          (click)="setActiveTab(tab.id)"
        >
          <span class="tab-icon">{{ tab.icon }}</span>
          <span class="tab-label">{{ tab.label }}</span>
          <span class="tab-count" *ngIf="tab.count !== undefined">({{ tab.count }})</span>
        </button>
      </nav>

      <!-- Section Titres likés -->
      <section class="library-section" *ngIf="activeTab === 'liked'">
        <div class="section-header">
          <h2 class="section-title">Titres que vous aimez</h2>
          <div class="section-actions">
            <button class="action-btn" (click)="playAllLiked()" *ngIf="likedSongs.length > 0">
              <span class="action-icon">▶️</span>
              Tout lire
            </button>
            <button class="action-btn" (click)="shuffleLiked()" *ngIf="likedSongs.length > 0">
              <span class="action-icon">🔀</span>
              Lecture aléatoire
            </button>
          </div>
        </div>

        <div class="songs-grid" *ngIf="likedSongs.length > 0; else noLikedSongs">
          <app-song-card 
            *ngFor="let song of likedSongs; trackBy: trackBySongId"
            [song]="song"
            (play)="playSong($event)"
            (addToPlaylist)="addToPlaylist($event)"
            (like)="toggleLike($event)"
          ></app-song-card>
        </div>

        <ng-template #noLikedSongs>
          <div class="empty-state">
            <div class="empty-icon">❤️</div>
            <h3>Aucun titre liké</h3>
            <p>Les titres que vous aimez apparaîtront ici</p>
            <button routerLink="/search" class="btn btn-primary">
              Découvrir de la musique
            </button>
          </div>
        </ng-template>
      </section>

      <!-- Section Playlists -->
      <section class="library-section" *ngIf="activeTab === 'playlists'">
        <div class="section-header">
          <h2 class="section-title">Mes playlists</h2>
          <div class="section-actions">
            <button class="action-btn" (click)="createPlaylist()">
              <span class="action-icon">➕</span>
              Nouvelle playlist
            </button>
          </div>
        </div>

        <div class="playlists-grid" *ngIf="userPlaylists.length > 0; else noPlaylists">
          <div 
            *ngFor="let playlist of userPlaylists"
            class="playlist-card"
            [routerLink]="['/playlists', playlist._id]"
          >
            <div class="playlist-cover">
              <img 
                *ngIf="playlist.coverUrl; else defaultPlaylistCover" 
                [src]="playlist.coverUrl" 
                [alt]="playlist.name"
                class="cover-image"
              >
              <ng-template #defaultPlaylistCover>
                <div class="default-cover">♪</div>
              </ng-template>
              
              <div class="playlist-overlay">
                <button class="play-playlist-btn" (click)="playPlaylist(playlist, $event)">
                  ▶️
                </button>
              </div>
            </div>
            
            <div class="playlist-info">
              <h3 class="playlist-name">{{ playlist.name }}</h3>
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
            <h3>Aucune playlist</h3>
            <p>Créez votre première playlist pour organiser votre musique</p>
            <button class="btn btn-primary" (click)="createPlaylist()">
              Créer une playlist
            </button>
          </div>
        </ng-template>
      </section>

      <!-- Section Playlists suivies -->
      <section class="library-section" *ngIf="activeTab === 'followed'">
        <div class="section-header">
          <h2 class="section-title">Playlists suivies</h2>
        </div>

        <div class="playlists-grid" *ngIf="followedPlaylists.length > 0; else noFollowedPlaylists">
          <div 
            *ngFor="let playlist of followedPlaylists"
            class="playlist-card"
            [routerLink]="['/playlists', playlist._id]"
          >
            <div class="playlist-cover">
              <img 
                *ngIf="playlist.coverUrl; else defaultPlaylistCover2" 
                [src]="playlist.coverUrl" 
                [alt]="playlist.name"
                class="cover-image"
              >
              <ng-template #defaultPlaylistCover2>
                <div class="default-cover">♪</div>
              </ng-template>
              
              <div class="playlist-overlay">
                <button class="play-playlist-btn" (click)="playPlaylist(playlist, $event)">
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
        </div>

        <ng-template #noFollowedPlaylists>
          <div class="empty-state">
            <div class="empty-icon">👥</div>
            <h3>Aucune playlist suivie</h3>
            <p>Découvrez et suivez des playlists créées par d'autres utilisateurs</p>
            <button routerLink="/search" class="btn btn-primary">
              Explorer les playlists
            </button>
          </div>
        </ng-template>
      </section>

      <!-- Section Récemment joués -->
      <section class="library-section" *ngIf="activeTab === 'recent'">
        <div class="section-header">
          <h2 class="section-title">Récemment joués</h2>
          <div class="section-actions">
            <button class="action-btn" (click)="clearRecentHistory()">
              <span class="action-icon">🗑️</span>
              Effacer l'historique
            </button>
          </div>
        </div>

        <div class="empty-state">
          <div class="empty-icon">🕒</div>
          <h3>Historique vide</h3>
          <p>Votre historique d'écoute apparaîtra ici</p>
        </div>
      </section>
    </div>
  `,
  styleUrls: ['./library.component.scss']
})
export class LibraryComponent implements OnInit {
  activeTab = 'liked';
  likedSongs: Song[] = [];
  userPlaylists: Playlist[] = [];
  followedPlaylists: Playlist[] = [];
  isLoading = true;

  tabs = [
    { id: 'liked', label: 'Titres likés', icon: '❤️', count: 0 },
    { id: 'playlists', label: 'Mes playlists', icon: '📋', count: 0 },
    { id: 'followed', label: 'Suivies', icon: '👥', count: 0 },
    { id: 'recent', label: 'Récents', icon: '🕒' }
  ];

  constructor(
    private songService: SongService,
    private playlistService: PlaylistService,
    private audioPlayerService: AudioPlayerService
  ) {}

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
        this.updateTabCount('liked', songs.length);
      },
      error: (error) => {
        console.error('Error loading liked songs:', error);
      }
    });
  }

  loadUserPlaylists(): void {
    this.playlistService.getUserPlaylists().subscribe({
      next: (playlists) => {
        this.userPlaylists = playlists;
        this.updateTabCount('playlists', playlists.length);
      },
      error: (error) => {
        console.error('Error loading user playlists:', error);
      }
    });
  }

  loadFollowedPlaylists(): void {
    this.playlistService.getFollowedPlaylists().subscribe({
      next: (playlists) => {
        this.followedPlaylists = playlists;
        this.updateTabCount('followed', playlists.length);
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading followed playlists:', error);
        this.isLoading = false;
      }
    });
  }

  setActiveTab(tabId: string): void {
    this.activeTab = tabId;
  }

  updateTabCount(tabId: string, count: number): void {
    const tab = this.tabs.find(t => t.id === tabId);
    if (tab) {
      tab.count = count;
    }
  }

  playSong(song: Song): void {
    const queue = this.likedSongs;
    const songIndex = queue.findIndex(s => s._id === song._id);
    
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
      const shuffledSongs = [...this.likedSongs].sort(() => Math.random() - 0.5);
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
      description: 'Nouvelle playlist',
      isPublic: false
    };

    this.playlistService.createPlaylist(playlistData).subscribe({
      next: (playlist) => {
        this.userPlaylists.unshift(playlist);
        this.updateTabCount('playlists', this.userPlaylists.length);
      },
      error: (error) => {
        console.error('Error creating playlist:', error);
      }
    });
  }

  addToPlaylist(song: Song): void {
    console.log('Add to playlist:', song);
  }

  toggleLike(song: Song): void {
    this.songService.likeSong(song._id).subscribe({
      next: () => {
        const isCurrentlyLiked = this.songService.isLiked(song._id);
        this.songService.updateLikedSongs(song._id, !isCurrentlyLiked);
        
        // Recharger les titres likés
        this.loadLikedSongs();
      },
      error: (error) => {
        console.error('Error toggling like:', error);
      }
    });
  }

  clearRecentHistory(): void {
    // TODO: Implémenter la suppression de l'historique
    console.log('Clear recent history');
  }

  trackBySongId(index: number, song: Song): string {
    return song._id;
  }
}