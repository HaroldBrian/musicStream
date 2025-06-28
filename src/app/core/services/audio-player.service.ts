import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Song } from '../../shared/models/song.model';
import { Howl } from 'howler';

export interface PlayerState {
  currentSong: Song | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  queue: Song[];
  currentIndex: number;
  repeatMode: 'off' | 'one' | 'all';
  shuffle: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AudioPlayerService {
  private howl: Howl | null = null;
  private progressInterval: any;

  private initialState: PlayerState = {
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

  private playerState = new BehaviorSubject<PlayerState>(this.initialState);
  public playerState$ = this.playerState.asObservable();

  constructor() {
    this.loadPlayerState();
  }

  private loadPlayerState(): void {
    const savedState = localStorage.getItem('playerState');
    if (savedState) {
      try {
        const state = JSON.parse(savedState);
        this.playerState.next({ ...this.initialState, ...state, isPlaying: false });
      } catch (error) {
        console.error('Error loading player state:', error);
      }
    }
  }

  private savePlayerState(): void {
    const currentState = this.playerState.value;
    const stateToSave = {
      volume: currentState.volume,
      repeatMode: currentState.repeatMode,
      shuffle: currentState.shuffle
    };
    localStorage.setItem('playerState', JSON.stringify(stateToSave));
  }

  private updateState(updates: Partial<PlayerState>): void {
    const currentState = this.playerState.value;
    const newState = { ...currentState, ...updates };
    this.playerState.next(newState);
    this.savePlayerState();
  }

  playSong(song: Song, queue: Song[] = [], index: number = 0): void {
    this.stop();
    
    this.updateState({
      currentSong: song,
      queue: queue.length > 0 ? queue : [song],
      currentIndex: index
    });

    this.howl = new Howl({
      src: [song.audioUrl],
      html5: true,
      volume: this.playerState.value.volume,
      onload: () => {
        this.updateState({ duration: this.howl!.duration() });
      },
      onplay: () => {
        this.updateState({ isPlaying: true });
        this.startProgressTracking();
      },
      onpause: () => {
        this.updateState({ isPlaying: false });
        this.stopProgressTracking();
      },
      onend: () => {
        this.handleSongEnd();
      },
      onloaderror: (id: number, error: any) => {
        console.error('Audio load error:', error);
        this.updateState({ isPlaying: false });
      },
      onplayerror: (id: number, error: any) => {
        console.error('Audio play error:', error);
        this.updateState({ isPlaying: false });
      }
    });

    this.howl.play();
  }

  play(): void {
    if (this.howl) {
      this.howl.play();
    }
  }

  pause(): void {
    if (this.howl) {
      this.howl.pause();
    }
  }

  stop(): void {
    if (this.howl) {
      this.howl.stop();
      this.howl.unload();
      this.howl = null;
    }
    this.stopProgressTracking();
    this.updateState({ isPlaying: false, currentTime: 0 });
  }

  togglePlayPause(): void {
    if (this.playerState.value.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  nextSong(): void {
    const state = this.playerState.value;
    if (state.queue.length === 0) return;

    let nextIndex = state.currentIndex + 1;
    
    if (state.shuffle) {
      nextIndex = Math.floor(Math.random() * state.queue.length);
    } else if (nextIndex >= state.queue.length) {
      nextIndex = state.repeatMode === 'all' ? 0 : state.currentIndex;
    }

    if (nextIndex !== state.currentIndex && nextIndex < state.queue.length) {
      this.playSong(state.queue[nextIndex], state.queue, nextIndex);
    }
  }

  previousSong(): void {
    const state = this.playerState.value;
    if (state.queue.length === 0) return;

    let prevIndex = state.currentIndex - 1;
    
    if (prevIndex < 0) {
      prevIndex = state.repeatMode === 'all' ? state.queue.length - 1 : 0;
    }

    if (prevIndex !== state.currentIndex) {
      this.playSong(state.queue[prevIndex], state.queue, prevIndex);
    }
  }

  setVolume(volume: number): void {
    const clampedVolume = Math.max(0, Math.min(1, volume));
    this.updateState({ volume: clampedVolume });
    
    if (this.howl) {
      this.howl.volume(clampedVolume);
    }
  }

  seek(position: number): void {
    if (this.howl) {
      this.howl.seek(position);
      this.updateState({ currentTime: position });
    }
  }

  setRepeatMode(mode: 'off' | 'one' | 'all'): void {
    this.updateState({ repeatMode: mode });
  }

  toggleShuffle(): void {
    this.updateState({ shuffle: !this.playerState.value.shuffle });
  }

  addToQueue(songs: Song[]): void {
    const currentQueue = this.playerState.value.queue;
    this.updateState({ queue: [...currentQueue, ...songs] });
  }

  removeFromQueue(index: number): void {
    const currentQueue = [...this.playerState.value.queue];
    currentQueue.splice(index, 1);
    
    let currentIndex = this.playerState.value.currentIndex;
    if (index < currentIndex) {
      currentIndex--;
    } else if (index === currentIndex) {
      currentIndex = -1;
    }
    
    this.updateState({ queue: currentQueue, currentIndex });
  }

  clearQueue(): void {
    this.updateState({ queue: [], currentIndex: -1 });
  }

  private handleSongEnd(): void {
    const state = this.playerState.value;
    
    if (state.repeatMode === 'one') {
      this.seek(0);
      this.play();
    } else {
      this.nextSong();
    }
  }

  private startProgressTracking(): void {
    this.progressInterval = setInterval(() => {
      if (this.howl && this.playerState.value.isPlaying) {
        this.updateState({ currentTime: this.howl.seek() as number });
      }
    }, 1000);
  }

  private stopProgressTracking(): void {
    if (this.progressInterval) {
      clearInterval(this.progressInterval);
      this.progressInterval = null;
    }
  }

  getCurrentState(): PlayerState {
    return this.playerState.value;
  }
}