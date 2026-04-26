"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { PaginationControls } from "@/components/PaginationControls";
import { PostCard } from "@/components/PostCard";
import { api } from "@/lib/api";
import type { HomeResponse } from "@/types/api";

const LIMIT = 10;

export default function HomePage() {
  const [feed, setFeed] = useState<HomeResponse | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [newPost, setNewPost] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadFeed = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await api.getHome(page, LIMIT);
        setFeed(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "No se pudo cargar el timeline");
      } finally {
        setLoading(false);
      }
    };

    loadFeed();
  }, [page]);

  const posts = useMemo(() => feed?.posts ?? [], [feed]);

  const refreshCurrentPage = async () => {
    const data = await api.getHome(page, LIMIT);
    setFeed(data);
  };

  const handlePublish = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!newPost.trim()) {
      return;
    }

    try {
      setPublishing(true);
      setError(null);
      await api.createPost(newPost.trim());
      setNewPost("");
      setPage(1);
      const data = await api.getHome(1, LIMIT);
      setFeed(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo publicar el post");
    } finally {
      setPublishing(false);
    }
  };

  return (
    <section className="page-enter flex flex-1 flex-col gap-4">
      <h1 className="text-3xl font-semibold">Inicio</h1>

      <form className="card flex flex-col gap-3 p-4" onSubmit={handlePublish}>
        <label htmlFor="contenido" className="text-sm font-medium text-[var(--muted)]">
          Publicar un post
        </label>
        <textarea
          id="contenido"
          className="min-h-28 rounded-xl border border-[var(--line)] bg-white px-3 py-2 outline-none transition focus:border-[var(--accent)]"
          maxLength={280}
          placeholder="Que esta pasando?"
          value={newPost}
          onChange={(event) => setNewPost(event.target.value)}
        />
        <div className="flex items-center justify-between">
          <span className="text-xs text-[var(--muted)]">{newPost.length}/280</span>
          <button
            type="submit"
            disabled={publishing || !newPost.trim()}
            className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-ink)] transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-65"
          >
            {publishing ? "Publicando..." : "Postear"}
          </button>
        </div>
      </form>

      {error && <p className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {loading ? <p className="text-sm text-[var(--muted)]">Cargando timeline...</p> : null}

      <div className="flex flex-col gap-3">
        {posts.map((post) => (
          <PostCard key={post._id} post={post} onChanged={refreshCurrentPage} />
        ))}
        {!loading && posts.length === 0 ? (
          <p className="card p-4 text-sm text-[var(--muted)]">No hay posts todavia.</p>
        ) : null}
      </div>

      <PaginationControls
        page={feed?.pagina ?? page}
        totalPages={feed?.totalPaginas ?? 1}
        onChange={(nextPage) => setPage(nextPage)}
      />
    </section>
  );
}
