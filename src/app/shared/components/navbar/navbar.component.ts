import { Component, DestroyRef, OnInit, inject } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";

import { RouterModule, Router } from "@angular/router";
import { AuthService } from "../../../core/services/auth.service";
import { User } from "../../models/user.model";

@Component({
  selector: "app-navbar",
  standalone: true,
  imports: [RouterModule],
  template: `
    <nav class="navbar">
      <div class="navbar-content">
        <div class="navbar-left">
          <button class="menu-toggle" (click)="toggleMobileMenu()">
            <span class="hamburger"></span>
          </button>

          <div class="logo">
            <h1 routerLink="/home">MusicStream</h1>
          </div>
        </div>

        <div class="navbar-center">
          <div class="search-container">
            <input
              type="text"
              placeholder="Rechercher des artistes, chansons ou playlists..."
              class="search-input"
              (focus)="navigateToSearch()"
            />
            <button class="search-btn"></button>
          </div>
        </div>

        <div class="navbar-right">
          @if (currentUser) {
            <div class="nav-actions">
              <button class="notification-btn"></button>
              <div class="user-menu">
                <button class="user-profile" (click)="toggleUserMenu()">
                  <div class="avatar">
                    {{ currentUser.username.charAt(0).toUpperCase() }}
                  </div>
                  <span class="username">{{ currentUser.username }}</span>
                </button>
                <div class="dropdown-menu" [class.show]="showUserMenu">
                  <a routerLink="/profile" class="dropdown-item"> Profil </a>
                  <a routerLink="/library" class="dropdown-item">
                    Ma bibliothèque
                  </a>
                  <div class="dropdown-divider"></div>
                  <button class="dropdown-item" (click)="logout()">
                    Déconnexion
                  </button>
                </div>
              </div>
            </div>
          } @else {
            <div class="auth-buttons">
              <button routerLink="/auth/login" class="btn btn-ghost">
                Connexion
              </button>
              <button routerLink="/auth/register" class="btn btn-primary">
                S'inscrire
              </button>
            </div>
          }
        </div>
      </div>
    </nav>
  `,
  styleUrls: ["./navbar.component.scss"],
})
export class NavbarComponent implements OnInit {
  private authService = inject(AuthService);
  private destroyRef = inject(DestroyRef);
  private router = inject(Router);

  currentUser: User | null = null;
  showUserMenu = false;

  ngOnInit(): void {
    this.authService.currentUser$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((user) => {
      this.currentUser = user;
    });
  }

  toggleMobileMenu(): void {
    // Cette méthode sera connectée au service de navigation mobile
    document.querySelector(".sidebar")?.classList.toggle("open");
  }

  navigateToSearch(): void {
    this.router.navigate(["/search"]);
  }

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
  }

  logout(): void {
    this.authService.logout();
    this.showUserMenu = false;
    this.router.navigate(["/home"]);
  }
}
