"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Post } from "@/types/api";

type PostCardProps = {
  post: Post;
  onChanged?: () => Promise<void> | void;
  hideLink?: boolean;
};

export function PostCard({ post, onChanged, hideLink = false }: PostCardProps) {
  const router = useRouter();
  const [loadingAction, setLoadingAction] = useState<"like" | "retweet" | null>(null);
  const retweetCount = useMemo(() => post.retweets?.length ?? 0, [post.retweets]);

  const executeAction = async (action: "like" | "retweet") => {
    try {
      setLoadingAction(action);
      if (action === "like") {
        await api.toggleLike(post._id);
      } else {
        await api.toggleRetweet(post._id);
      }
      if (onChanged) {
        await onChanged();
      }
    } catch {
      return;
    } finally {
      setLoadingAction(null);
    }
  };

  return (
    <article className="card p-4 transition hover:translate-y-[-1px]">
      <header className="mb-2 flex items-center justify-between gap-2 text-sm text-[var(--muted)]">
        <Link href={`/profile/${post.autor._id}`} className="font-semibold text-[var(--ink)] hover:underline">
          @{post.autor.username}
        </Link>
        <span>{formatDate(post.createdAt)}</span>
      </header>

      {hideLink ? (
        <p className="whitespace-pre-wrap text-[15px] leading-relaxed">{post.contenido}</p>
      ) : (
        <button
          type="button"
          onClick={() => router.push(`/post/${post._id}`)}
          className="w-full cursor-pointer text-left"
        >
          <p className="whitespace-pre-wrap text-[15px] leading-relaxed">{post.contenido}</p>
        </button>
      )}

      <footer className="mt-3 flex items-center gap-2 text-sm">
        <button
          type="button"
          onClick={() => executeAction("like")}
          className="pill cursor-pointer bg-[var(--surface-strong)] text-[var(--ink)]"
          disabled={loadingAction !== null}
        >
          {loadingAction === "like" ? "..." : `Like ${post.likes.length}`}
        </button>
        <button
          type="button"
          onClick={() => executeAction("retweet")}
          className="pill cursor-pointer bg-[var(--surface-strong)] text-[var(--ink)]"
          disabled={loadingAction !== null}
        >
          {loadingAction === "retweet" ? "..." : `Retweet ${retweetCount}`}
        </button>
        <span className="ml-auto text-xs text-[var(--muted)]">{post.comentarios.length} comentarios</span>
      </footer>
    </article>
  );
}
