import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AudioPlayerService, PlayerState } from '../../../core/services/audio-player.service';
import { SongService } from '../../../core/services/song.service';
import { Song } from '../../models/song.model';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-audio-player',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="audio-player" [class.show]="playerState.currentSong">
      <div class="player-content">
        <!-- Informations de la chanson -->
        <div class="song-info" *ngIf="playerState.currentSong">
          <div class="song-cover">
            <img 
              *ngIf="playerState.currentSong.coverUrl; else defaultCover" 
              [src]="playerState.currentSong.coverUrl" 
              [alt]="playerState.currentSong.title"
              class="cover-image"
            >
            <ng-template #defaultCover>
              <div class="default-cover">♪</div>
            </ng-template>
          </div>
          
          <div class="song-details">
            <h4 class="song-title">{{ playerState.currentSong.title }}</h4>
            <p class="song-artist">{{ playerState.currentSong.artist }}</p>
          </div>
          
          <div class="song-actions">
            <button 
              class="like-btn"
              [class.liked]="isLiked(playerState.currentSong._id)"
              (click)="toggleLike(playerState.currentSong._id)"
            >
              ❤️
            </button>
          </div>
        </div>

        <!-- Contrôles de lecture -->
        <div class="player-controls">
          <div class="control-buttons">
            <button 
              class="control-btn shuffle"
              [class.active]="playerState.shuffle"
              (click)="toggleShuffle()"
            >
              🔀
            </button>
            
            <button class="control-btn" (click)="previousSong()">
              ⏮️
            </button>
            
            <button class="play-btn" (click)="togglePlayPause()">
              <span *ngIf="!playerState.isPlaying">▶️</span>
              <span *ngIf="playerState.isPlaying">⏸️</span>
            </button>
            
            <button class="control-btn" (click)="nextSong()">
              ⏭️
            </button>
            
            <button 
              class="control-btn repeat"
              [class.active]="playerState.repeatMode !== 'off'"
              (click)="toggleRepeat()"
            >
              <span *ngIf="playerState.repeatMode === 'off'">🔁</span>
              <span *ngIf="playerState.repeatMode === 'all'">🔁</span>
              <span *ngIf="playerState.repeatMode === 'one'">🔂</span>
            </button>
          </div>
          
          <div class="progress-container">
            <span class="time-display">{{ formatTime(playerState.currentTime) }}</span>
            
            <div class="progress-bar" (click)="onProgressBarClick($event)">
              <div class="progress-track">
                <div 
                  class="progress-fill"
                  [style.width.%]="getProgressPercentage()"
                ></div>
                <div 
                  class="progress-handle"
                  [style.left.%]="getProgressPercentage()"
                ></div>
              </div>
            </div>
            
            <span class="time-display">{{ formatTime(playerState.duration) }}</span>
          </div>
        </div>

        <!-- Contrôles du volume et file d'attente -->
        <div class="player-extras">
          <button class="extra-btn" (click)="toggleQueue()">
            <span class="queue-icon">📋</span>
            <span class="queue-count" *ngIf="playerState.queue.length > 1">
              {{ playerState.queue.length }}
            </span>
          </button>
          
          <div class="volume-control">
            <button class="volume-btn" (click)="toggleMute()">
              <span *ngIf="playerState.volume > 0.5">🔊</span>
              <span *ngIf="playerState.volume <= 0.5 && playerState.volume > 0">🔉</span>
              <span *ngIf="playerState.volume === 0">🔇</span>
            </button>
            
            <div class="volume-slider">
              <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.01"
                [value]="playerState.volume"
                (input)="onVolumeChange($event)"
                class="volume-input"
              >
            </div>
          </div>
        </div>
      </div>

      <!-- File d'attente (popup) -->
      <div class="queue-popup" [class.show]="showQueue" *ngIf="playerState.queue.length > 0">
        <div class="queue-header">
          <h3>File d'attente</h3>
          <button class="close-btn" (click)="toggleQueue()">✕</button>
        </div>
        
        <div class="queue-list">
          <div 
            *ngFor="let song of playerState.queue; let i = index"
            class="queue-item"
            [class.current]="i === playerState.currentIndex"
            (click)="playFromQueue(i)"
          >
            <div class="queue-item-cover">
              <img 
                *ngIf="song.coverUrl; else queueDefaultCover" 
                [src]="song.coverUrl" 
                [alt]="song.title"
              >
              <ng-template #queueDefaultCover>
                <div class="queue-default-cover">♪</div>
              </ng-template>
            </div>
            
            <div class="queue-item-info">
              <h4 class="queue-song-title">{{ song.title }}</h4>
              <p class="queue-song-artist">{{ song.artist }}</p>
            </div>
            
            <div class="queue-item-actions">
              <span class="queue-duration">{{ formatTime(song.duration) }}</span>
              <button class="remove-btn" (click)="removeFromQueue(i, $event)">
                ✕
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./audio-player.component.scss']
})
export class AudioPlayerComponent implements OnInit, OnDestroy {
  playerState: PlayerState = {
    currentSong: null,
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: 1,
    queue: [],
    currentIndex: -1,
    repeatMode: 'off',
    shuffle: false
  };

  showQueue = false;
  previousVolume = 1;
  private destroy$ = new Subject<void>();

  constructor(
    private audioPlayerService: AudioPlayerService,
    private songService: SongService
  ) {}

  ngOnInit(): void {
    this.audioPlayerService.playerState$
      .pipe(takeUntil(this.destroy$))
      .subscribe(state => {
        this.playerState = state;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  togglePlayPause(): void {
    this.audioPlayerService.togglePlayPause();
  }

  nextSong(): void {
    this.audioPlayerService.nextSong();
  }

  previousSong(): void {
    this.audioPlayerService.previousSong();
  }

  toggleShuffle(): void {
    this.audioPlayerService.toggleShuffle();
  }

  toggleRepeat(): void {
    const modes: ('off' | 'one' | 'all')[] = ['off', 'all', 'one'];
    const currentIndex = modes.indexOf(this.playerState.repeatMode);
    const nextMode = modes[(currentIndex + 1) % modes.length];
    this.audioPlayerService.setRepeatMode(nextMode);
  }

  onVolumeChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    const volume = parseFloat(target.value);
    this.audioPlayerService.setVolume(volume);
  }

  toggleMute(): void {
    if (this.playerState.volume > 0) {
      this.previousVolume = this.playerState.volume;
      this.audioPlayerService.setVolume(0);
    } else {
      this.audioPlayerService.setVolume(this.previousVolume);
    }
  }

  onProgressBarClick(event: MouseEvent): void {
    const progressBar = event.currentTarget as HTMLElement;
    const rect = progressBar.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const percentage = clickX / rect.width;
    const newTime = percentage * this.playerState.duration;
    
    this.audioPlayerService.seek(newTime);
  }

  getProgressPercentage(): number {
    if (this.playerState.duration === 0) return 0;
    return (this.playerState.currentTime / this.playerState.duration) * 100;
  }

  formatTime(seconds: number): string {
    if (isNaN(seconds) || seconds < 0) return '0:00';
    
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }

  toggleQueue(): void {
    this.showQueue = !this.showQueue;
  }

  playFromQueue(index: number): void {
    if (this.playerState.queue[index]) {
      this.audioPlayerService.playSong(
        this.playerState.queue[index], 
        this.playerState.queue, 
        index
      );
    }
  }

  removeFromQueue(index: number, event: Event): void {
    event.stopPropagation();
    this.audioPlayerService.removeFromQueue(index);
  }

  toggleLike(songId: string): void {
    this.songService.likeSong(songId).subscribe({
      next: () => {
        const isCurrentlyLiked = this.isLiked(songId);
        this.songService.updateLikedSongs(songId, !isCurrentlyLiked);
      },
      error: (error) => {
        console.error('Error toggling like:', error);
      }
    });
  }

  isLiked(songId: string): boolean {
    return this.songService.isLiked(songId);
  }
}