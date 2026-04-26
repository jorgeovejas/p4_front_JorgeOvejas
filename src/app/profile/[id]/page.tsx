"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import { PaginationControls } from "@/components/PaginationControls";
import { PostCard } from "@/components/PostCard";
import type { Post, ProfileResponse, User } from "@/types/api";

const PAGE_SIZE = 10;

const toIds = (arr: User["seguidores"] | User["followers"]) =>
  (arr ?? []).map((item) => (typeof item === "string" ? item : item._id ?? item.id ?? ""));

export default function ProfilePage() {
  const params = useParams<{ id: string }>();
  const profileId = params.id;

  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [me, setMe] = useState<ProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [followLoading, setFollowLoading] = useState(false);

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const [targetProfile, myProfile] = await Promise.all([
        profileId === "me" ? api.getMyProfile() : api.getUserProfile(profileId),
        api.getMyProfile(),
      ]);
      setProfile(targetProfile);
      setMe(myProfile);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo cargar el perfil");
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
        const [targetProfile, myProfile] = await Promise.all([
          profileId === "me" ? api.getMyProfile() : api.getUserProfile(profileId),
          api.getMyProfile(),
        ]);

        if (!cancelled) {
          setProfile(targetProfile);
          setMe(myProfile);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "No se pudo cargar el perfil");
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
  }, [profileId]);

  const myUserId = me?.user._id ?? "";
  const profileUser = profile?.user;
  const isMe = !profileUser || profileUser._id === myUserId;

  const followerIds = useMemo(
    () => toIds(profileUser?.seguidores ?? profileUser?.followers),
    [profileUser?.seguidores, profileUser?.followers],
  );
  const followingIds = useMemo(
    () => toIds(profileUser?.seguidos ?? profileUser?.following),
    [profileUser?.seguidos, profileUser?.following],
  );

  const iFollowThisUser = useMemo(() => {
    const myFollowing = toIds(me?.user.seguidos ?? me?.user.following);
    return profileUser ? myFollowing.includes(profileUser._id) : false;
  }, [me?.user.following, me?.user.seguidos, profileUser]);

  const posts = useMemo(() => {
    const allPosts = (profile?.posts ?? []).slice();
    allPosts.sort((a: Post, b: Post) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    const start = (page - 1) * PAGE_SIZE;
    return allPosts.slice(start, start + PAGE_SIZE);
  }, [page, profile?.posts]);

  const totalPages = useMemo(() => {
    const total = profile?.posts?.length ?? 0;
    return Math.max(1, Math.ceil(total / PAGE_SIZE));
  }, [profile?.posts?.length]);

  const handleFollow = async () => {
    if (!profileUser || isMe) {
      return;
    }

    try {
      setFollowLoading(true);
      await api.toggleFollow(profileUser._id);
      await loadProfile();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo actualizar el seguimiento");
    } finally {
      setFollowLoading(false);
    }
  };

  return (
    <section className="page-enter flex flex-1 flex-col gap-4">
      <h1 className="text-3xl font-semibold">Perfil</h1>

      {loading ? <p className="text-sm text-[var(--muted)]">Cargando perfil...</p> : null}
      {error ? <p className="text-sm text-red-700">{error}</p> : null}

      {profileUser ? (
        <article className="card flex flex-col gap-3 p-4">
          <header className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-2xl font-semibold">@{profileUser.username}</h2>
              <p className="text-sm text-[var(--muted)]">{profileUser.bio ?? "Sin bio"}</p>
            </div>

            {!isMe ? (
              <button
                type="button"
                onClick={handleFollow}
                disabled={followLoading}
                className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-ink)] disabled:opacity-60"
              >
                {followLoading ? "..." : iFollowThisUser ? "Dejar de seguir" : "Seguir"}
              </button>
            ) : null}
          </header>

          <div className="flex gap-2 text-sm text-[var(--muted)]">
            <span className="pill">Seguidores: {followerIds.filter(Boolean).length}</span>
            <span className="pill">Seguidos: {followingIds.filter(Boolean).length}</span>
            <span className="pill">Posts: {profile.posts.length}</span>
          </div>
        </article>
      ) : null}

      <section className="flex flex-col gap-3">
        {posts.map((post) => (
          <PostCard key={post._id} post={post} onChanged={loadProfile} />
        ))}
      </section>

      <PaginationControls page={page} totalPages={totalPages} onChange={setPage} />
    </section>
  );
}
