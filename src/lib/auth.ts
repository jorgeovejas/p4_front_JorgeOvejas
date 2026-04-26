import { AUTH_COOKIE_NAME } from "@/lib/config";

export const getTokenFromCookie = (): string | null => {
  if (typeof document === "undefined") {
    return null;
  }

  const cookieChunk = document.cookie
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(`${AUTH_COOKIE_NAME}=`));

  if (!cookieChunk) {
    return null;
  }

  return decodeURIComponent(cookieChunk.split("=")[1] ?? "");
};

export const setTokenCookie = (token: string): void => {
  if (typeof document === "undefined") {
    return;
  }

  const oneDay = 60 * 60 * 24;
  document.cookie = `${AUTH_COOKIE_NAME}=${encodeURIComponent(token)}; path=/; max-age=${oneDay}; samesite=lax`;
};

export const clearTokenCookie = (): void => {
  if (typeof document === "undefined") {
    return;
  }

  document.cookie = `${AUTH_COOKIE_NAME}=; path=/; max-age=0; samesite=lax`;
};
