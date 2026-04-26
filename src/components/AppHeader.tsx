"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearTokenCookie } from "@/lib/auth";

export function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/login") {
    return null;
  }

  return (
    <header className="sticky top-0 z-20 border-b border-[var(--line)] bg-[color:rgba(247,244,238,0.92)] backdrop-blur">
      <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="text-lg font-semibold tracking-tight text-[var(--ink)]">
          MiniTwitter
        </Link>
        <nav className="flex items-center gap-2">
          <Link href="/profile/me" className="pill text-[var(--ink)] transition hover:bg-[var(--surface-strong)]">
            Mi perfil
          </Link>
          <button
            type="button"
            className="pill cursor-pointer bg-[var(--surface)] text-[var(--muted)] transition hover:bg-[var(--surface-strong)]"
            onClick={() => {
              clearTokenCookie();
              router.replace("/login");
            }}
          >
            Salir
          </button>
        </nav>
      </div>
    </header>
  );
}
