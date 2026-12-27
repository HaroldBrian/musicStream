import { Component, inject } from "@angular/core";

import { FormsModule } from "@angular/forms";
import { ActivatedRoute, Router, RouterModule } from "@angular/router";
import { AuthService } from "../../../core/services/auth.service";
import { AuthRequest } from "../../../shared/models/user.model";

@Component({
  selector: "app-login",
  standalone: true,
  imports: [FormsModule, RouterModule],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-header">
          <h1 class="auth-title">Se connecter</h1>
          <p class="auth-subtitle">
            Connectez-vous pour accéder à votre musique
          </p>
        </div>

        <form class="auth-form" (ngSubmit)="onSubmit()" #loginForm="ngForm">
          <div class="form-group">
            <label for="email" class="form-label">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              class="form-input"
              [(ngModel)]="credentials.email"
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
              [(ngModel)]="credentials.password"
              required
              minlength="6"
              placeholder="••••••••"
            />
          </div>

          <div class="form-actions">
            <button
              type="submit"
              class="btn btn-primary btn-full"
              [disabled]="!loginForm.valid || isLoading"
            >
              @if (!isLoading) {
                <span>Se connecter</span>
              }
              @if (isLoading) {
                <span>Connexion...</span>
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
            Pas encore de compte ?
            <a routerLink="/auth/register">S'inscrire</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styleUrls: ["./login.component.scss"],
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  private readonly returnUrl =
    inject(ActivatedRoute).snapshot.queryParamMap.get("returnUrl") ?? "/home";

  credentials: AuthRequest = {
    email: "",
    password: "",
  };

  isLoading = false;
  errorMessage = "";

  onSubmit(): void {
    if (this.isLoading) return;

    this.isLoading = true;
    this.errorMessage = "";

    this.authService.login(this.credentials).subscribe({
      next: () => {
        this.router.navigateByUrl(this.returnUrl);
      },
      error: (error) => {
        this.errorMessage = error.error?.message || "Erreur de connexion";
        this.isLoading = false;
      },
    });
  }
}
