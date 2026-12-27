export interface Genre {
  name: string;
  icon: string;
  color: string;
}

export const GENRES: readonly Genre[] = [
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
