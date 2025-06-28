export interface Song {
  _id: string;
  title: string;
  artist: string;
  album?: string;
  genre: string;
  duration: number;
  audioUrl: string;
  coverUrl?: string;
  likes: number;
  plays: number;
  uploadedBy: string;
  createdAt: Date;
  updatedAt: Date;
  isLiked?: boolean;
}

export interface CreateSongRequest {
  title: string;
  artist: string;
  album?: string;
  genre: string;
  audio: File;
  cover?: File;
}

export interface SongFilters {
  genre?: string;
  artist?: string;
  sortBy?: 'title' | 'artist' | 'plays' | 'likes' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}