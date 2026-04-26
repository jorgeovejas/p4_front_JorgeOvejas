"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { setTokenCookie } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setLoading(true);
      setError(null);

      const response =
        mode === "login"
          ? await api.login(email.trim(), password)
          : await api.register(username.trim(), email.trim(), password);

      setTokenCookie(response.token);
      router.replace("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo autenticar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page-enter mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
      <article className="card p-6">
        <h1 className="mb-1 text-3xl font-semibold">{mode === "login" ? "Iniciar sesion" : "Crear cuenta"}</h1>
        <p className="mb-4 text-sm text-[var(--muted)]">
          Accede para ver timeline, interactuar y gestionar tu perfil.
        </p>

        <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
          {mode === "register" ? (
            <input
              type="text"
              required
              placeholder="Username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              className="rounded-xl border border-[var(--line)] bg-white px-3 py-2 outline-none focus:border-[var(--accent)]"
            />
          ) : null}

          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="rounded-xl border border-[var(--line)] bg-white px-3 py-2 outline-none focus:border-[var(--accent)]"
          />

          <input
            type="password"
            required
            minLength={6}
            placeholder="Contrasena"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="rounded-xl border border-[var(--line)] bg-white px-3 py-2 outline-none focus:border-[var(--accent)]"
          />

          {error ? <p className="text-sm text-red-700">{error}</p> : null}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 rounded-full bg-[var(--accent)] px-4 py-2 font-semibold text-[var(--accent-ink)] disabled:opacity-70"
          >
            {loading ? "Enviando..." : mode === "login" ? "Entrar" : "Registrarme"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setError(null);
          }}
          className="mt-4 text-sm text-[var(--muted)] underline underline-offset-2"
        >
          {mode === "login" ? "No tienes cuenta? Registrate" : "Ya tienes cuenta? Inicia sesion"}
        </button>
      </article>
    </section>
  );
}
