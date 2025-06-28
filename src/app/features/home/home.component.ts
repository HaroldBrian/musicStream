import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SongService } from '../../core/services/song.service';
import { AudioPlayerService } from '../../core/services/audio-player.service';
import { Song } from '../../shared/models/song.model';
import { SongCardComponent } from '../../shared/components/song-card/song-card.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, SongCardComponent],
  template: `
    <div class="home-container">
      <header class="home-header">
        <h1 class="welcome-title">Découvrez votre musique</h1>
        <p class="welcome-subtitle">
          Explorez des millions de titres et créez vos playlists favorites
        </p>
      </header>

      <!-- Section Popular Songs -->
      <section class="music-section">
        <div class="section-header">
          <h2 class="section-title">Tendances du moment</h2>
          <button class="see-all-btn">Voir tout</button>
        </div>
        
        <div class="songs-grid" *ngIf="popularSongs.length > 0; else loadingPopular">
          <app-song-card 
            *ngFor="let song of popularSongs; trackBy: trackBySongId"
            [song]="song"
            (play)="playSong($event)"
            (addToPlaylist)="addToPlaylist($event)"
            (like)="toggleLike($event)"
          ></app-song-card>
        </div>

        <ng-template #loadingPopular>
          <div class="loading-grid">
            <div *ngFor="let item of [1,2,3,4,5,6]" class="skeleton-card"></div>
          </div>
        </ng-template>
      </section>

      <!-- Section Recent Songs -->
      <section class="music-section">
        <div class="section-header">
          <h2 class="section-title">Nouveautés</h2>
          <button class="see-all-btn">Voir tout</button>
        </div>
        
        <div class="songs-grid" *ngIf="recentSongs.length > 0; else loadingRecent">
          <app-song-card 
            *ngFor="let song of recentSongs; trackBy: trackBySongId"
            [song]="song"
            (play)="playSong($event)"
            (addToPlaylist)="addToPlaylist($event)"
            (like)="toggleLike($event)"
          ></app-song-card>
        </div>

        <ng-template #loadingRecent>
          <div class="loading-grid">
            <div *ngFor="let item of [1,2,3,4,5,6]" class="skeleton-card"></div>
          </div>
        </ng-template>
      </section>

      <!-- Section Genres -->
      <section class="genres-section">
        <div class="section-header">
          <h2 class="section-title">Parcourir par genre</h2>
        </div>
        
        <div class="genres-grid">
          <div *ngFor="let genre of genres" class="genre-card" [style.background-color]="genre.color">
            <h3 class="genre-name">{{ genre.name }}</h3>
            <div class="genre-icon">{{ genre.icon }}</div>
          </div>
        </div>
      </section>

      <!-- Section Made for You -->
      <section class="music-section">
        <div class="section-header">
          <h2 class="section-title">Fait pour vous</h2>
          <p class="section-subtitle">Basé sur votre historique d'écoute</p>
        </div>
        
        <div class="recommendations-grid">
          <div class="recommendation-card">
            <div class="rec-cover"></div>
            <h4 class="rec-title">Mix quotidien 1</h4>
            <p class="rec-description">Vos artistes préférés et de nouvelles découvertes</p>
          </div>
          
          <div class="recommendation-card">
            <div class="rec-cover"></div>
            <h4 class="rec-title">Découvertes de la semaine</h4>
            <p class="rec-description">Votre playlist de découvertes personnalisée</p>
          </div>
          
          <div class="recommendation-card">
            <div class="rec-cover"></div>
            <h4 class="rec-title">Mix de l'année</h4>
            <p class="rec-description">Les meilleurs titres de votre année</p>
          </div>
        </div>
      </section>
    </div>
  `,
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  popularSongs: Song[] = [];
  recentSongs: Song[] = [];
  isLoading = true;

  genres = [
    { name: 'Pop', icon: '🎵', color: '#8e44ad' },
    { name: 'Rock', icon: '🎸', color: '#e74c3c' },
    { name: 'Hip-Hop', icon: '🎤', color: '#f39c12' },
    { name: 'Jazz', icon: '🎷', color: '#3498db' },
    { name: 'Électronique', icon: '🎛️', color: '#1abc9c' },
    { name: 'Classique', icon: '🎼', color: '#9b59b6' },
    { name: 'R&B', icon: '💫', color: '#e67e22' },
    { name: 'Folk', icon: '🌿', color: '#27ae60' }
  ];

  constructor(
    private songService: SongService,
    private audioPlayerService: AudioPlayerService
  ) {}

  ngOnInit(): void {
    this.loadPopularSongs();
    this.loadRecentSongs();
  }

  loadPopularSongs(): void {
    this.songService.getPopularSongs(12).subscribe({
      next: (songs) => {
        this.popularSongs = songs;
      },
      error: (error) => {
        console.error('Error loading popular songs:', error);
      }
    });
  }

  loadRecentSongs(): void {
    this.songService.getRecentSongs(12).subscribe({
      next: (songs) => {
        this.recentSongs = songs;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading recent songs:', error);
        this.isLoading = false;
      }
    });
  }

  playSong(song: Song): void {
    // Créer une queue avec toutes les chansons populaires et récentes
    const allSongs = [...this.popularSongs, ...this.recentSongs];
    const songIndex = allSongs.findIndex(s => s._id === song._id);
    
    this.audioPlayerService.playSong(song, allSongs, songIndex);
    
    // Incrémenter le compteur de lectures
    this.songService.incrementPlays(song._id).subscribe();
  }

  addToPlaylist(song: Song): void {
    // TODO: Implémenter l'ajout à une playlist
    console.log('Add to playlist:', song);
  }

  toggleLike(song: Song): void {
    this.songService.likeSong(song._id).subscribe({
      next: () => {
        const isCurrentlyLiked = this.songService.isLiked(song._id);
        this.songService.updateLikedSongs(song._id, !isCurrentlyLiked);
      },
      error: (error) => {
        console.error('Error toggling like:', error);
      }
    });
  }

  trackBySongId(index: number, song: Song): string {
    return song._id;
  }
}