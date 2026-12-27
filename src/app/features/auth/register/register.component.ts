import { Component, inject } from "@angular/core";

import { FormsModule } from "@angular/forms";
import { Router, RouterModule } from "@angular/router";
import { AuthService } from "../../../core/services/auth.service";
import { RegisterRequest } from "../../../shared/models/user.model";

@Component({
  selector: "app-register",
  standalone: true,
  imports: [FormsModule, RouterModule],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-header">
          <h1 class="auth-title">S'inscrire</h1>
          <p class="auth-subtitle">
            Créez votre compte pour découvrir la musique
          </p>
        </div>

        <form class="auth-form" (ngSubmit)="onSubmit()" #registerForm="ngForm">
          <div class="form-group">
            <label for="username" class="form-label">Nom d'utilisateur</label>
            <input
              type="text"
              id="username"
              name="username"
              class="form-input"
              [(ngModel)]="userData.username"
              required
              minlength="3"
              placeholder="Votre nom d'utilisateur"
            />
          </div>

          <div class="form-group">
            <label for="email" class="form-label">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              class="form-input"
              [(ngModel)]="userData.email"
              required
              email
              placeholder="votre@email.com"
            />
          </div>

          <div class="form-group">
            <label for="password" class="form-label">Mot de passe</label>
            <input
              type="password"
              id="password"
              name="password"
              class="form-input"
              [(ngModel)]="userData.password"
              required
              minlength="6"
              placeholder="••••••••"
            />
          </div>

          <div class="form-group">
            <label for="role" class="form-label">Type de compte</label>
            <select
              id="role"
              name="role"
              class="form-input"
              [(ngModel)]="userData.role"
              required
            >
              <option value="user">Auditeur</option>
              <option value="artist">Artiste</option>
            </select>
          </div>

          <div class="form-actions">
            <button
              type="submit"
              class="btn btn-primary btn-full"
              [disabled]="!registerForm.valid || isLoading"
            >
              @if (!isLoading) {
                <span>Créer mon compte</span>
              }
              @if (isLoading) {
                <span>Création...</span>
              }
            </button>
          </div>

          @if (errorMessage) {
            <div class="error-message">
              {{ errorMessage }}
            </div>
          }
        </form>

        <div class="auth-footer">
          <p class="auth-link">
            Déjà un compte ?
            <a routerLink="/auth/login">Se connecter</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styleUrls: ["./register.component.scss"],
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  userData: RegisterRequest = {
    username: "",
    email: "",
    password: "",
    role: "user",
  };

  isLoading = false;
  errorMessage = "";

  onSubmit(): void {
    if (this.isLoading) return;

    this.isLoading = true;
    this.errorMessage = "";

    this.authService.register(this.userData).subscribe({
      next: () => {
        this.router.navigate(["/home"]);
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || "Erreur lors de la création du compte";
        this.isLoading = false;
      },
    });
  }
}
