import { Component, OnInit, DestroyRef, inject } from "@angular/core";

import { FormsModule } from "@angular/forms";
import {
  Observable,
  Subject,
  catchError,
  debounceTime,
  distinctUntilChanged,
  map,
  of,
  switchMap,
  tap,
} from "rxjs";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { ActivatedRoute } from "@angular/router";
import { SongService } from "../../core/services/song.service";
import { AudioPlayerService } from "../../core/services/audio-player.service";
import { GENRES } from "../../shared/data/genres";
import { Song } from "../../shared/models/song.model";
import { SongCardComponent } from "../../shared/components/song-card/song-card.component";

@Component({
  selector: "app-search",
  standalone: true,
  imports: [FormsModule, SongCardComponent],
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
          />
          <button class="search-btn" (click)="performSearch()">
            <span class="search-icon">🔍</span>
          </button>
        </div>
      </div>

      <!-- Résultats de recherche -->
      @if (searchQuery && searchResults.length > 0) {
        <div class="search-results">
          <h2 class="results-title">
            Résultats pour "{{ searchQuery }}" ({{ searchResults.length }})
          </h2>
          <div class="results-grid">
            @for (song of searchResults; track song._id) {
              <app-song-card
                [song]="song"
                (play)="playSong($event)"
              ></app-song-card>
            }
          </div>
        </div>
      }

      <!-- État de chargement -->
      @if (isLoading) {
        <div class="loading-state">
          <div class="loading-spinner"></div>
          <p>Recherche en cours...</p>
        </div>
      }

      <!-- Aucun résultat -->
      @if (searchQuery && !isLoading && searchResults.length === 0) {
        <div class="no-results">
          <div class="no-results-icon">🔍</div>
          <h3>Aucun résultat trouvé</h3>
          <p>
            Essayez de modifier votre recherche ou utilisez des mots-clés
            différents.
          </p>
        </div>
      }

      <!-- Genres populaires (quand pas de recherche) -->
      @if (!searchQuery) {
        <div class="browse-section">
          <h2 class="section-title">Parcourir par genre</h2>
          <div class="genres-grid">
            @for (genre of genres; track genre.name) {
              <div
                class="genre-card"
                [style.background-color]="genre.color"
                (click)="selectSearch(genre.name)"
              >
                <h3 class="genre-name">{{ genre.name }}</h3>
                <div class="genre-icon">{{ genre.icon }}</div>
              </div>
            }
          </div>
        </div>
      }

      <!-- Recherches récentes -->
      @if (!searchQuery && recentSearches.length > 0) {
        <div class="recent-searches">
          <h2 class="section-title">Recherches récentes</h2>
          <div class="recent-list">
            @for (search of recentSearches; track search) {
              <button class="recent-item" (click)="selectSearch(search)">
                <span class="recent-icon">🕒</span>
                <span class="recent-text">{{ search }}</span>
                <button
                  class="remove-recent"
                  (click)="removeRecentSearch(search, $event)"
                >
                  ✕
                </button>
              </button>
            }
          </div>
        </div>
      }

      <!-- Suggestions -->
      @if (!searchQuery) {
        <div class="suggestions-section">
          <h2 class="section-title">Découvertes suggérées</h2>
          <div class="suggestions-grid">
            @for (song of suggestedSongs; track song._id) {
              <app-song-card
                [song]="song"
                (play)="playSong($event)"
              ></app-song-card>
            }
          </div>
        </div>
      }
    </div>
  `,
  styleUrls: ["./search.component.scss"],
})
export class SearchComponent implements OnInit {
  private songService = inject(SongService);
  private audioPlayerService = inject(AudioPlayerService);
  private route = inject(ActivatedRoute);

  searchQuery = "";
  searchResults: Song[] = [];
  suggestedSongs: Song[] = [];
  recentSearches: string[] = [];
  isLoading = false;

  private searchSubject = new Subject<string>();
  private destroyRef = inject(DestroyRef);

  genres = GENRES;

  ngOnInit(): void {
    this.loadRecentSearches();
    this.loadSuggestedSongs();
    this.setupSearchSubscription();

    // Une recherche peut venir de l'accueil : /search?q=Jazz
    const query = this.route.snapshot.queryParamMap.get("q");
    if (query) this.selectSearch(query);
  }

  private setupSearchSubscription(): void {
    this.searchSubject
      .pipe(
        map((query) => query.trim()),
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((query) => this.search(query)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((results) => {
        this.searchResults = results;
        this.isLoading = false;
      });
  }

  /** L'erreur est traitée ici pour que le champ de recherche reste utilisable ensuite. */
  private search(query: string): Observable<Song[]> {
    if (!query) return of([]);

    this.isLoading = true;
    return this.songService.searchSongs(query).pipe(
      tap(() => this.addToRecentSearches(query)),
      catchError((error) => {
        console.error("Search error:", error);
        return of([]);
      }),
    );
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

  selectSearch(search: string): void {
    this.searchQuery = search;
    this.searchSubject.next(search);
  }

  removeRecentSearch(search: string, event: Event): void {
    event.stopPropagation();
    this.recentSearches = this.recentSearches.filter((s) => s !== search);
    this.saveRecentSearches();
  }

  private addToRecentSearches(search: string): void {
    // Supprimer si déjà présent
    this.recentSearches = this.recentSearches.filter((s) => s !== search);

    // Ajouter au début
    this.recentSearches.unshift(search);

    // Limiter à 10 recherches
    this.recentSearches = this.recentSearches.slice(0, 10);

    this.saveRecentSearches();
  }

  private loadRecentSearches(): void {
    const saved = localStorage.getItem("recentSearches");
    if (saved) {
      try {
        this.recentSearches = JSON.parse(saved);
      } catch (error) {
        console.error("Error loading recent searches:", error);
      }
    }
  }

  private saveRecentSearches(): void {
    localStorage.setItem("recentSearches", JSON.stringify(this.recentSearches));
  }

  private loadSuggestedSongs(): void {
    this.songService.getPopularSongs(8).subscribe({
      next: (songs) => {
        this.suggestedSongs = songs;
      },
      error: (error) => {
        console.error("Error loading suggested songs:", error);
      },
    });
  }

  playSong(song: Song): void {
    const queue =
      this.searchResults.length > 0 ? this.searchResults : this.suggestedSongs;
    const songIndex = queue.findIndex((s) => s._id === song._id);

    this.audioPlayerService.playSong(song, queue, songIndex);
    this.songService.incrementPlays(song._id).subscribe();
  }
}
