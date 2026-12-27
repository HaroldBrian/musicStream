import { Song } from '../app/shared/models/song.model';
import { User } from '../app/shared/models/user.model';

export const createSong = (id: string): Song => ({
  _id: id,
  title: `Titre ${id}`,
  artist: 'Artiste',
  genre: 'Jazz',
  duration: 180,
  audioUrl: `/audio/${id}.mp3`,
  likes: 0,
  plays: 0,
  uploadedBy: 'u1',
  createdAt: new Date(0),
  updatedAt: new Date(0)
});

export const USER: User = {
  _id: 'u1',
  username: 'alice',
  email: 'alice@example.com',
  role: 'user',
  followers: [],
  following: [],
  likedSongs: [],
  createdAt: new Date(0),
  updatedAt: new Date(0)
};

/** Jeton factice, encodé en base64url comme un vrai JWT. */
export const createToken = (expiresInSeconds: number): string => {
  const payload = JSON.stringify({ sub: '???>>>', exp: Math.floor(Date.now() / 1000) + expiresInSeconds });
  return `header.${btoa(payload).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')}.signature`;
};

export const openSession = (expiresInSeconds = 3600): void => {
  localStorage.setItem('token', createToken(expiresInSeconds));
  localStorage.setItem('user', JSON.stringify(USER));
};
