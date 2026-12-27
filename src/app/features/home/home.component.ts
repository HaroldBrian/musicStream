import { Component, OnInit, inject } from "@angular/core";

import { RouterLink } from "@angular/router";
import { finalize, forkJoin } from "rxjs";
import { SongService } from "../../core/services/song.service";
import { AudioPlayerService } from "../../core/services/audio-player.service";
import { GENRES } from "../../shared/data/genres";
import { Song } from "../../shared/models/song.model";
import { SongCardComponent } from "../../shared/components/song-card/song-card.component";

@Component({
  selector: "app-home",
  standalone: true,
  imports: [RouterLink, SongCardComponent],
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
          <a class="see-all-btn" routerLink="/search">Voir tout</a>
        </div>

        @if (popularSongs.length > 0) {
          <div class="songs-grid">
            @for (song of popularSongs; track song._id) {
              <app-song-card
                [song]="song"
                (play)="playSong($event)"
              ></app-song-card>
            }
          </div>
        } @else if (hasError) {
          <p class="section-subtitle">Impossible de charger les titres.</p>
        } @else if (!isLoading) {
          <p class="section-subtitle">Aucun titre pour le moment.</p>
        } @else {
          <div class="loading-grid">
            @for (item of [1, 2, 3, 4, 5, 6]; track item) {
              <div class="skeleton-card"></div>
            }
          </div>
        }
      </section>

      <!-- Section Recent Songs -->
      <section class="music-section">
        <div class="section-header">
          <h2 class="section-title">Nouveautés</h2>
          <a class="see-all-btn" routerLink="/search">Voir tout</a>
        </div>

        @if (recentSongs.length > 0) {
          <div class="songs-grid">
            @for (song of recentSongs; track song._id) {
              <app-song-card
                [song]="song"
                (play)="playSong($event)"
              ></app-song-card>
            }
          </div>
        } @else if (hasError) {
          <p class="section-subtitle">Impossible de charger les titres.</p>
        } @else if (!isLoading) {
          <p class="section-subtitle">Aucun titre pour le moment.</p>
        } @else {
          <div class="loading-grid">
            @for (item of [1, 2, 3, 4, 5, 6]; track item) {
              <div class="skeleton-card"></div>
            }
          </div>
        }
      </section>

      <!-- Section Genres -->
      <section class="genres-section">
        <div class="section-header">
          <h2 class="section-title">Parcourir par genre</h2>
        </div>

        <div class="genres-grid">
          @for (genre of genres; track genre.name) {
            <div
              class="genre-card"
              [style.background-color]="genre.color"
              routerLink="/search"
              [queryParams]="{ q: genre.name }"
            >
              <h3 class="genre-name">{{ genre.name }}</h3>
              <div class="genre-icon">{{ genre.icon }}</div>
            </div>
          }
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
            <p class="rec-description">
              Vos artistes préférés et de nouvelles découvertes
            </p>
          </div>

          <div class="recommendation-card">
            <div class="rec-cover"></div>
            <h4 class="rec-title">Découvertes de la semaine</h4>
            <p class="rec-description">
              Votre playlist de découvertes personnalisée
            </p>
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
  styleUrls: ["./home.component.scss"],
})
export class HomeComponent implements OnInit {
  private songService = inject(SongService);
  private audioPlayerService = inject(AudioPlayerService);

  popularSongs: Song[] = [];
  recentSongs: Song[] = [];
  isLoading = true;
  hasError = false;

  genres = GENRES.slice(0, 8);

  ngOnInit(): void {
    forkJoin({
      popular: this.songService.getPopularSongs(12),
      recent: this.songService.getRecentSongs(12),
    })
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: ({ popular, recent }) => {
          this.popularSongs = popular;
          this.recentSongs = recent;
        },
        error: (error) => {
          console.error("Error loading songs:", error);
          this.hasError = true;
        },
      });
  }

  playSong(song: Song): void {
    // Créer une queue avec toutes les chansons populaires et récentes
    const allSongs = [...this.popularSongs, ...this.recentSongs];
    const songIndex = allSongs.findIndex((s) => s._id === song._id);

    this.audioPlayerService.playSong(song, allSongs, songIndex);

    // Incrémenter le compteur de lectures
    this.songService.incrementPlays(song._id).subscribe();
  }
}
