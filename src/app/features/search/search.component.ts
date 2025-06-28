import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil, switchMap } from 'rxjs';
import { SongService } from '../../core/services/song.service';
import { AudioPlayerService } from '../../core/services/audio-player.service';
import { Song } from '../../shared/models/song.model';
import { SongCardComponent } from '../../shared/components/song-card/song-card.component';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, FormsModule, SongCardComponent],
  template: `
    <div class="search-container">
      <div class="search-header">
        <h1 class="search-title">Rechercher</h1>
        
        <div class="search-bar">
          <input 
            type="text" 
            placeholder="Que souhaitez-vous écouter ?"
            class="search-input"
            [(ngModel)]="searchQuery"
            (input)="onSearchInput($event)"
            #searchInput
          >
          <button class="search-btn" (click)="performSearch()">
            <span class="search-icon">🔍</span>
          </button>
        </div>
      </div>

      <!-- Résultats de recherche -->
      <div class="search-results" *ngIf="searchQuery && searchResults.length > 0">
        <h2 class="results-title">
          Résultats pour "{{ searchQuery }}" ({{ searchResults.length }})
        </h2>
        
        <div class="results-grid">
          <app-song-card 
            *ngFor="let song of searchResults; trackBy: trackBySongId"
            [song]="song"
            (play)="playSong($event)"
            (addToPlaylist)="addToPlaylist($event)"
            (like)="toggleLike($event)"
          ></app-song-card>
        </div>
      </div>

      <!-- État de chargement -->
      <div class="loading-state" *ngIf="isLoading">
        <div class="loading-spinner"></div>
        <p>Recherche en cours...</p>
      </div>

      <!-- Aucun résultat -->
      <div class="no-results" *ngIf="searchQuery && !isLoading && searchResults.length === 0">
        <div class="no-results-icon">🔍</div>
        <h3>Aucun résultat trouvé</h3>
        <p>Essayez de modifier votre recherche ou utilisez des mots-clés différents.</p>
      </div>

      <!-- Genres populaires (quand pas de recherche) -->
      <div class="browse-section" *ngIf="!searchQuery">
        <h2 class="section-title">Parcourir par genre</h2>
        
        <div class="genres-grid">
          <div 
            *ngFor="let genre of genres" 
            class="genre-card"
            [style.background-color]="genre.color"
            (click)="searchByGenre(genre.name)"
          >
            <h3 class="genre-name">{{ genre.name }}</h3>
            <div class="genre-icon">{{ genre.icon }}</div>
          </div>
        </div>
      </div>

      <!-- Recherches récentes -->
      <div class="recent-searches" *ngIf="!searchQuery && recentSearches.length > 0">
        <h2 class="section-title">Recherches récentes</h2>
        
        <div class="recent-list">
          <button 
            *ngFor="let search of recentSearches"
            class="recent-item"
            (click)="selectRecentSearch(search)"
          >
            <span class="recent-icon">🕒</span>
            <span class="recent-text">{{ search }}</span>
            <button 
              class="remove-recent"
              (click)="removeRecentSearch(search, $event)"
            >
              ✕
            </button>
          </button>
        </div>
      </div>

      <!-- Suggestions -->
      <div class="suggestions-section" *ngIf="!searchQuery">
        <h2 class="section-title">Découvertes suggérées</h2>
        
        <div class="suggestions-grid">
          <app-song-card 
            *ngFor="let song of suggestedSongs; trackBy: trackBySongId"
            [song]="song"
            (play)="playSong($event)"
            (addToPlaylist)="addToPlaylist($event)"
            (like)="toggleLike($event)"
          ></app-song-card>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./search.component.scss']
})
export class SearchComponent implements OnInit, OnDestroy {
  searchQuery = '';
  searchResults: Song[] = [];
  suggestedSongs: Song[] = [];
  recentSearches: string[] = [];
  isLoading = false;

  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  genres = [
    { name: 'Pop', icon: '🎵', color: '#8e44ad' },
    { name: 'Rock', icon: '🎸', color: '#e74c3c' },
    { name: 'Hip-Hop', icon: '🎤', color: '#f39c12' },
    { name: 'Jazz', icon: '🎷', color: '#3498db' },
    { name: 'Électronique', icon: '🎛️', color: '#1abc9c' },
    { name: 'Classique', icon: '🎼', color: '#9b59b6' },
    { name: 'R&B', icon: '💫', color: '#e67e22' },
    { name: 'Folk', icon: '🌿', color: '#27ae60' },
    { name: 'Reggae', icon: '🌴', color: '#f1c40f' },
    { name: 'Country', icon: '🤠', color: '#d35400' },
    { name: 'Blues', icon: '🎺', color: '#34495e' },
    { name: 'Metal', icon: '⚡', color: '#2c3e50' }
  ];

  constructor(
    private songService: SongService,
    private audioPlayerService: AudioPlayerService
  ) {}

  ngOnInit(): void {
    this.loadRecentSearches();
    this.loadSuggestedSongs();
    this.setupSearchSubscription();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setupSearchSubscription(): void {
    this.searchSubject
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        takeUntil(this.destroy$),
        switchMap(query => {
          if (query.trim()) {
            this.isLoading = true;
            return this.songService.searchSongs(query);
          } else {
            this.searchResults = [];
            return [];
          }
        })
      )
      .subscribe({
        next: (results) => {
          this.searchResults = results;
          this.isLoading = false;
          
          if (this.searchQuery.trim()) {
            this.addToRecentSearches(this.searchQuery.trim());
          }
        },
        error: (error) => {
          console.error('Search error:', error);
          this.isLoading = false;
        }
      });
  }

  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchQuery = target.value;
    this.searchSubject.next(this.searchQuery);
  }

  performSearch(): void {
    if (this.searchQuery.trim()) {
      this.searchSubject.next(this.searchQuery);
    }
  }

  searchByGenre(genre: string): void {
    this.searchQuery = genre;
    this.searchSubject.next(genre);
  }

  selectRecentSearch(search: string): void {
    this.searchQuery = search;
    this.searchSubject.next(search);
  }

  removeRecentSearch(search: string, event: Event): void {
    event.stopPropagation();
    this.recentSearches = this.recentSearches.filter(s => s !== search);
    this.saveRecentSearches();
  }

  private addToRecentSearches(search: string): void {
    // Supprimer si déjà présent
    this.recentSearches = this.recentSearches.filter(s => s !== search);
    
    // Ajouter au début
    this.recentSearches.unshift(search);
    
    // Limiter à 10 recherches
    this.recentSearches = this.recentSearches.slice(0, 10);
    
    this.saveRecentSearches();
  }

  private loadRecentSearches(): void {
    const saved = localStorage.getItem('recentSearches');
    if (saved) {
      try {
        this.recentSearches = JSON.parse(saved);
      } catch (error) {
        console.error('Error loading recent searches:', error);
      }
    }
  }

  private saveRecentSearches(): void {
    localStorage.setItem('recentSearches', JSON.stringify(this.recentSearches));
  }

  private loadSuggestedSongs(): void {
    this.songService.getPopularSongs(8).subscribe({
      next: (songs) => {
        this.suggestedSongs = songs;
      },
      error: (error) => {
        console.error('Error loading suggested songs:', error);
      }
    });
  }

  playSong(song: Song): void {
    const queue = this.searchResults.length > 0 ? this.searchResults : this.suggestedSongs;
    const songIndex = queue.findIndex(s => s._id === song._id);
    
    this.audioPlayerService.playSong(song, queue, songIndex);
    this.songService.incrementPlays(song._id).subscribe();
  }

  addToPlaylist(song: Song): void {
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