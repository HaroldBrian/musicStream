export interface User {
  _id: string;
  username: string;
  email: string;
  role: 'user' | 'artist' | 'admin';
  followers: string[];
  following: string[];
  likedSongs: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthRequest {
  email: string;
  password: string;
}

export interface RegisterRequest extends AuthRequest {
  username: string;
  role?: 'user' | 'artist';
}

export interface AuthResponse {
  token: string;
  user: User;
}