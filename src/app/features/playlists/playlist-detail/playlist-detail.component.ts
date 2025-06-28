import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { PlaylistService } from '../../../core/services/playlist.service';
import { AudioPlayerService } from '../../../core/services/audio-player.service';
import { SongService } from '../../../core/services/song.service';
import { Playlist } from '../../../shared/models/playlist.model';
import { Song } from '../../../shared/models/song.model';

@Component({
  selector: 'app-playlist-detail',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="playlist-detail-container" *ngIf="playlist">
      <!-- En-tête de la playlist -->
      <div class="playlist-header">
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
          <span class="playlist-type">Playlist</span>
          <h1 class="playlist-title">{{ playlist.name }}</h1>
          <p class="playlist-description" *ngIf="playlist.description">
            {{ playlist.description }}
          </p>
          <div class="playlist-meta">
            <span class="meta-item">{{ playlist.songs.length }} titre(s)</span>
            <span class="meta-separator">•</span>
            <span class="meta-item">{{ formatDuration(playlist.totalDuration) }}</span>
            <span class="meta-separator" *ngIf="playlist.isPublic">•</span>
            <span class="meta-item" *ngIf="playlist.isPublic">Public</span>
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
        
        <button 
          class="btn btn-secondary"
          (click)="toggleFollow()"
          *ngIf="!isOwner"
        >
          <span class="btn-icon">{{ playlist.isFollowing ? '✓' : '➕' }}</span>
          {{ playlist.isFollowing ? 'Suivi' : 'Suivre' }}
        </button>
        
        <button 
          class="btn btn-secondary"
          (click)="editPlaylist()"
          *ngIf="isOwner"
        >
          <span class="btn-icon">✏️</span>
          Modifier
        </button>
      </div>

      <!-- Liste des chansons -->
      <div class="songs-section">
        <div class="songs-header">
          <div class="header-item header-number">#</div>
          <div class="header-item header-title">Titre</div>
          <div class="header-item header-album">Album</div>
          <div class="header-item header-duration">⏱️</div>
          <div class="header-item header-actions"></div>
        </div>
        
        <div class="songs-list" *ngIf="playlist.songs.length > 0; else noSongs">
          <div 
            *ngFor="let song of playlist.songs; let i = index"
            class="song-row"
            [class.playing]="isCurrentSong(song)"
            (click)="playSong(song, i)"
          >
            <div class="song-number">
              <span *ngIf="!isCurrentSong(song)">{{ i + 1 }}</span>
              <span *ngIf="isCurrentSong(song)" class="playing-indicator">♪</span>
            </div>
            
            <div class="song-info">
              <div class="song-cover">
                <img 
                  *ngIf="song.coverUrl; else songDefaultCover" 
                  [src]="song.coverUrl" 
                  [alt]="song.title"
                >
                <ng-template #songDefaultCover>
                  <div class="song-default-cover">♪</div>
                </ng-template>
              </div>
              <div class="song-details">
                <h4 class="song-title">{{ song.title }}</h4>
                <p class="song-artist">{{ song.artist }}</p>
              </div>
            </div>
            
            <div class="song-album">
              {{ song.album || '-' }}
            </div>
            
            <div class="song-duration">
              {{ formatSongDuration(song.duration) }}
            </div>
            
            <div class="song-actions">
              <button 
                class="action-btn like-btn"
                [class.liked]="isLiked(song._id)"
                (click)="toggleLike(song, $event)"
              >
                ❤️
              </button>
              
              <button 
                class="action-btn remove-btn"
                (click)="removeSong(song, i, $event)"
                *ngIf="isOwner"
              >
                ✕
              </button>
            </div>
          </div>
        </div>

        <ng-template #noSongs>
          <div class="empty-songs">
            <div class="empty-icon">🎵</div>
            <h3>Cette playlist est vide</h3>
            <p *ngIf="isOwner">Ajoutez des chansons pour commencer à écouter</p>
            <p *ngIf="!isOwner">Cette playlist ne contient aucune chanson pour le moment</p>
          </div>
        </ng-template>
      </div>
    </div>

    <!-- État de chargement -->
    <div class="loading-state" *ngIf="!playlist && isLoading">
      <div class="loading-spinner"></div>
      <p>Chargement de la playlist...</p>
    </div>

    <!-- Erreur -->
    <div class="error-state" *ngIf="!playlist && !isLoading && errorMessage">
      <div class="error-icon">❌</div>
      <h3>Erreur</h3>
      <p>{{ errorMessage }}</p>
      <button class="btn btn-primary" (click)="goBack()">
        Retour
      </button>
    </div>
  `,
  styleUrls: ['./playlist-detail.component.scss']
})
export class PlaylistDetailComponent implements OnInit {
  playlist: Playlist | null = null;
  isLoading = true;
  errorMessage = '';
  isOwner = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private playlistService: PlaylistService,
    private audioPlayerService: AudioPlayerService,
    private songService: SongService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const playlistId = params['id'];
      if (playlistId) {
        this.loadPlaylist(playlistId);
      }
    });
  }

  loadPlaylist(id: string): void {
    this.isLoading = true;
    this.playlistService.getPlaylistById(id).subscribe({
      next: (playlist) => {
        this.playlist = playlist;
        this.checkOwnership();
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Impossible de charger la playlist';
        this.isLoading = false;
        console.error('Error loading playlist:', error);
      }
    });
  }

  checkOwnership(): void {
    // TODO: Vérifier si l'utilisateur actuel est le propriétaire
    this.isOwner = true; // Temporaire
  }

  playAll(): void {
    if (this.playlist && this.playlist.songs.length > 0) {
      this.audioPlayerService.playSong(
        this.playlist.songs[0], 
        this.playlist.songs, 
        0
      );
    }
  }

  shufflePlay(): void {
    if (this.playlist && this.playlist.songs.length > 0) {
      const shuffledSongs = [...this.playlist.songs].sort(() => Math.random() - 0.5);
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
          console.error('Error unfollowing playlist:', error);
        }
      });
    } else {
      this.playlistService.followPlaylist(this.playlist._id).subscribe({
        next: () => {
          if (this.playlist) {
            this.playlist.isFollowing = true;
          }
        },
        error: (error) => {
          console.error('Error following playlist:', error);
        }
      });
    }
  }

  editPlaylist(): void {
    // TODO: Implémenter l'édition de playlist
    console.log('Edit playlist');
  }

  removeSong(song: Song, index: number, event: Event): void {
    event.stopPropagation();
    
    if (!this.playlist) return;

    this.playlistService.removeSongFromPlaylist(this.playlist._id, song._id).subscribe({
      next: () => {
        if (this.playlist) {
          this.playlist.songs.splice(index, 1);
        }
      },
      error: (error) => {
        console.error('Error removing song:', error);
      }
    });
  }

  toggleLike(song: Song, event: Event): void {
    event.stopPropagation();
    
    this.songService.likeSong(song._id).subscribe({
      next: () => {
        const isCurrentlyLiked = this.isLiked(song._id);
        this.songService.updateLikedSongs(song._id, !isCurrentlyLiked);
      },
      error: (error) => {
        console.error('Error toggling like:', error);
      }
    });
  }

  isCurrentSong(song: Song): boolean {
    const currentState = this.audioPlayerService.getCurrentState();
    return currentState.currentSong?._id === song._id;
  }

  isLiked(songId: string): boolean {
    return this.songService.isLiked(songId);
  }

  formatDuration(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}min`;
    }
    return `${minutes}min`;
  }

  formatSongDuration(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }

  goBack(): void {
    this.router.navigate(['/playlists']);
  }
}