"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { PostCard } from "@/components/PostCard";
import type { Post } from "@/types/api";

export default function PostDetailPage() {
  const params = useParams<{ id: string }>();
  const postId = params.id;

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [comment, setComment] = useState("");
  const [sendingComment, setSendingComment] = useState(false);

  const loadPost = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getPost(postId);
      setPost(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo cargar el post");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const execute = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await api.getPost(postId);
        if (!cancelled) {
          setPost(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "No se pudo cargar el post");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    queueMicrotask(() => {
      void execute();
    });

    return () => {
      cancelled = true;
    };
  }, [postId]);

  const handleComment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!comment.trim()) {
      return;
    }

    try {
      setSendingComment(true);
      setError(null);
      await api.commentPost(postId, comment.trim());
      setComment("");
      await loadPost();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo enviar el comentario");
    } finally {
      setSendingComment(false);
    }
  };

  return (
    <section className="page-enter flex flex-1 flex-col gap-4">
      <h1 className="text-3xl font-semibold">Detalle del post</h1>

      {loading ? <p className="text-sm text-[var(--muted)]">Cargando post...</p> : null}
      {error ? <p className="text-sm text-red-700">{error}</p> : null}

      {post ? <PostCard post={post} onChanged={loadPost} hideLink /> : null}

      <article className="card p-4">
        <h2 className="mb-3 text-xl font-semibold">Comentar</h2>
        <form className="flex flex-col gap-2" onSubmit={handleComment}>
          <textarea
            className="min-h-24 rounded-xl border border-[var(--line)] bg-white px-3 py-2 outline-none focus:border-[var(--accent)]"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Escribe tu comentario"
          />
          <button
            type="submit"
            disabled={sendingComment || !comment.trim()}
            className="self-end rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-ink)] disabled:opacity-70"
          >
            {sendingComment ? "Enviando..." : "Comentar"}
          </button>
        </form>
      </article>

      <article className="card p-4">
        <h2 className="mb-3 text-xl font-semibold">Comentarios</h2>
        <div className="flex flex-col gap-3">
          {post?.comentarios?.length ? (
            post.comentarios.map((item) => (
              <div key={item._id} className="rounded-xl border border-[var(--line)] bg-white p-3">
                <header className="mb-1 flex items-center justify-between text-sm text-[var(--muted)]">
                  <span className="font-semibold text-[var(--ink)]">@{item.autor.username}</span>
                  <span>{formatDate(item.fecha)}</span>
                </header>
                <p className="whitespace-pre-wrap text-sm">{item.contenido}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-[var(--muted)]">Aun no hay comentarios.</p>
          )}
        </div>
      </article>
    </section>
  );
}
