import { API_BASE_URL, STUDENT_NAME } from "@/lib/config";
import { getTokenFromCookie } from "@/lib/auth";
import type {
  ApiError,
  AuthResponse,
  FollowResponse,
  HomeResponse,
  Post,
  ProfileResponse,
} from "@/types/api";

const buildHeaders = (requiresAuth = true): HeadersInit => {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    "x-nombre": STUDENT_NAME,
  };

  if (requiresAuth) {
    const token = getTokenFromCookie();
    if (!token) {
      throw new Error("Sesion no valida. Inicia sesion de nuevo.");
    }

    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
};

const parseResponse = async <T>(response: Response): Promise<T> => {
  const payload = (await response.json()) as T | ApiError;

  if (!response.ok) {
    const message = (payload as ApiError).error ?? "La solicitud fallo";
    throw new Error(message);
  }

  return payload as T;
};

const request = async <T>(path: string, init: RequestInit = {}, requiresAuth = true): Promise<T> => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      ...buildHeaders(requiresAuth),
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });

  return parseResponse<T>(response);
};

export const api = {
  register: (username: string, email: string, password: string) =>
    request<AuthResponse>(
      "/auth/register",
      {
        method: "POST",
        body: JSON.stringify({ username, email, password }),
      },
      false,
    ),

  login: (email: string, password: string) =>
    request<AuthResponse>(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      },
      false,
    ),

  getHome: (page = 1, limit = 10) => request<HomeResponse>(`/home?page=${page}&limit=${limit}`),

  createPost: (contenido: string) =>
    request<Post>("/posts", {
      method: "POST",
      body: JSON.stringify({ contenido }),
    }),

  getPost: (id: string) => request<Post>(`/posts/${id}`),

  toggleLike: (id: string) => request<Post>(`/posts/${id}/like`, { method: "POST" }),

  toggleRetweet: (id: string) => request<Post>(`/posts/${id}/retweet`, { method: "POST" }),

  commentPost: (id: string, contenido: string) =>
    request<Post>(`/posts/${id}/comment`, {
      method: "POST",
      body: JSON.stringify({ contenido }),
    }),

  getMyProfile: () => request<ProfileResponse>("/users/me"),

  getUserProfile: (id: string) => request<ProfileResponse>(`/users/${id}/profile`),

  toggleFollow: (id: string) => request<FollowResponse>(`/users/${id}/follow`, { method: "POST" }),
};
