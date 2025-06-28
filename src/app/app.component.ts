import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterModule } from '@angular/router';
import { SidebarComponent } from './shared/components/sidebar/sidebar.component';
import { AudioPlayerComponent } from './shared/components/audio-player/audio-player.component';
import { NavbarComponent } from './shared/components/navbar/navbar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterModule,
    SidebarComponent,
    AudioPlayerComponent,
    NavbarComponent
  ],
  template: `
    <div class="app-container">
      <app-navbar></app-navbar>
      
      <div class="main-layout">
        <app-sidebar class="sidebar"></app-sidebar>
        
        <main class="main-content">
          <router-outlet></router-outlet>
        </main>
      </div>
      
      <app-audio-player class="audio-player"></app-audio-player>
    </div>
  `,
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'SpotifyClone';
}