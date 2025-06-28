import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Song } from '../../models/song.model';
import { SongService } from '../../../core/services/song.service';

@Component({
  selector: 'app-song-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="song-card" [class.playing]="isPlaying">
      <div class="song-cover-container">
        <div class="song-cover">
          <img 
            *ngIf="song.coverUrl; else defaultCover" 
            [src]="song.coverUrl" 
            [alt]="song.title"
            class="cover-image"
          >
          <ng-template #defaultCover>
            <div class="default-cover">♪</div>
          </ng-template>
          
          <div class="cover-overlay">
            <button class="play-btn" (click)="onPlay()">
              <span *ngIf="!isPlaying">▶️</span>
              <span *ngIf="isPlaying">⏸️</span>
            </button>
          </div>
        </div>
      </div>
      
      <div class="song-info">
        <h3 class="song-title" [title]="song.title">
          {{ song.title }}
        </h3>
        <p class="song-artist" [title]="song.artist">
          {{ song.artist }}
        </p>
        <p class="song-meta">
          <span class="plays-count">{{ formatPlays(song.plays) }} écoutes</span>
          <span class="duration">{{ formatDuration(song.duration) }}</span>
        </p>
      </div>
      
      <div class="song-actions">
        <button 
          class="action-btn like-btn"
          [class.liked]="isLiked"
          (click)="onLike()"
          [title]="isLiked ? 'Retirer des favoris' : 'Ajouter aux favoris'"
        >
          ❤️
        </button>
        
        <button 
          class="action-btn more-btn"
          (click)="toggleOptions()"
          title="Plus d'options"
        >
          ⋯
        </button>
        
        <div class="options-menu" [class.show]="showOptions">
          <button class="option-item" (click)="onAddToPlaylist()">
            <span class="option-icon">➕</span>
            Ajouter à une playlist
          </button>
          <button class="option-item" (click)="onAddToQueue()">
            <span class="option-icon">📋</span>
            Ajouter à la file
          </button>
          <button class="option-item" (click)="onShare()">
            <span class="option-icon">📤</span>
            Partager
          </button>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./song-card.component.scss']
})
export class SongCardComponent {
  @Input() song!: Song;
  @Input() isPlaying = false;
  @Output() play = new EventEmitter<Song>();
  @Output() addToPlaylist = new EventEmitter<Song>();
  @Output() like = new EventEmitter<Song>();

  showOptions = false;

  constructor(private songService: SongService) {}

  get isLiked(): boolean {
    return this.songService.isLiked(this.song._id);
  }

  onPlay(): void {
    this.play.emit(this.song);
  }

  onLike(): void {
    this.like.emit(this.song);
  }

  onAddToPlaylist(): void {
    this.addToPlaylist.emit(this.song);
    this.showOptions = false;
  }

  onAddToQueue(): void {
    // TODO: Implémenter l'ajout à la file d'attente
    console.log('Add to queue:', this.song);
    this.showOptions = false;
  }

  onShare(): void {
    // TODO: Implémenter le partage
    console.log('Share song:', this.song);
    this.showOptions = false;
  }

  toggleOptions(): void {
    this.showOptions = !this.showOptions;
  }

  formatPlays(plays: number): string {
    if (plays >= 1000000) {
      return (plays / 1000000).toFixed(1) + 'M';
    } else if (plays >= 1000) {
      return (plays / 1000).toFixed(1) + 'K';
    }
    return plays.toString();
  }

  formatDuration(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }
}