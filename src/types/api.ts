export type User = {
  _id: string;
  username: string;
  email?: string;
  bio?: string;
  seguidores?: Array<string | { _id?: string; id?: string }>;
  seguidos?: Array<string | { _id?: string; id?: string }>;
  followers?: Array<string | { _id?: string; id?: string }>;
  following?: Array<string | { _id?: string; id?: string }>;
};

export type PostAuthor = {
  _id: string;
  username: string;
};

export type Comment = {
  _id: string;
  contenido: string;
  autor: PostAuthor;
  fecha: string;
};

export type Retweet = {
  usuario: string;
  fecha: string;
};

export type Post = {
  _id: string;
  contenido: string;
  autor: PostAuthor;
  likes: string[];
  retweets: Retweet[];
  comentarios: Comment[];
  createdAt: string;
  updatedAt: string;
};

export type HomeResponse = {
  posts: Post[];
  pagina: number;
  totalPaginas: number;
  totalPosts: number;
};

export type ProfileResponse = {
  user: User;
  posts: Post[];
  pagina?: number;
  totalPaginas?: number;
  totalPosts?: number;
};

export type FollowResponse = {
  siguiendo: boolean;
  user: User;
};

export type AuthResponse = {
  user: User;
  token: string;
};

export type ApiError = {
  error: string;
};
