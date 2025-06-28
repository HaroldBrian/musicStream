import { Song } from './song.model';

export interface Playlist {
  _id: string;
  name: string;
  description?: string;
  coverUrl?: string;
  isPublic: boolean;
  songs: Song[];
  createdBy: string;
  followers: string[];
  totalDuration: number;
  createdAt: Date;
  updatedAt: Date;
  isFollowing?: boolean;
}

export interface CreatePlaylistRequest {
  name: string;
  description?: string;
  isPublic: boolean;
}

export interface UpdatePlaylistRequest {
  name?: string;
  description?: string;
  isPublic?: boolean;
}