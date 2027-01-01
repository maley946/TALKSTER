
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";

export default function PublicProfilePage() {
  const params = useParams();
  const id = params.id as string;

  const [profile, setProfile] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [me, setMe] = useState<any>(null);
  const [following, setFollowing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) loadProfile();
  }, [id]);

  async function loadProfile() {
    setLoading(true);

    const { data: auth } = await supabase.auth.getUser();
    const user = auth?.user;
    setMe(user);

    const { data: person } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    setProfile(person);

    const { data: userPosts } = await supabase
      .from("posts")
      .select("*")
      .eq("user_id", id)
      .order("created_at", { ascending: false });

    setPosts(userPosts || []);

    if (user && user.id !== id) {
      const { data: follow } = await supabase
        .from("follows")
        .select("id")
        .eq("follower_id", user.id)
        .eq("following_id", id)
        .maybeSingle();

      setFollowing(!!follow);
    }

    setLoading(false);
  }

  async function toggleFollow() {
    if (!me || me.id === id) return;

    if (following) {
      const { error } = await supabase
        .from("follows")
        .delete()
        .eq("follower_id", me.id)
        .eq("following_id", id);

      if (!error) setFollowing(false);
    } else {
      const { error } = await supabase
        .from("follows")
        .insert({
          follower_id: me.id,
          following_id: id,
        });

      if (!error) setFollowing(true);
    }
  }

  if (loading) {
    return <main style={{ padding: 30 }}>Loading profile...</main>;
  }

  if (!profile) {
    return <main style={{ padding: 30 }}>Profile not found.</main>;
  }

  const name =
    profile.name || profile.full_name || profile.username || "User";

  const photo =
    profile.avatar_url ||
    profile.photo_url ||
    profile.profile_pic ||
    "";

  const bio = profile.bio || "";

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f8fafc",
        paddingBottom: 40,
        fontFamily: "Arial, sans-serif",
        color: "#172033",
      }}
    >
      <header
        style={{
          padding: "18px 20px",
          background: "#fff",
          borderBottom: "1px solid #eee",
          display: "flex",
          alignItems: "center",
          gap: 14,
        }}
      >
        <Link
          href="/follow"
          style={{
            color: "#172033",
            textDecoration: "none",
            fontSize: 22,
          }}
        >
          ←
        </Link>
        <strong style={{ fontSize: 19 }}>Profile</strong>
      </header>

      <section
        style={{
          background: "#fff",
          padding: "30px 20px",
          textAlign: "center",
        }}
      >
        {photo ? (
          <img
            src={photo}
            alt={name}
            style={{
              width: 105,
              height: 105,
              borderRadius: "50%",
              objectFit: "cover",
              border: "3px solid #eef2ff",
            }}
          />
        ) : (
          <div
            style={{
              width: 105,
              height: 105,
              borderRadius: "50%",
              background: "#e2e8f0",
              display: "grid",
              placeItems: "center",
              margin: "auto",
              fontSize: 38,
              fontWeight: 700,
            }}
          >
            {name[0]?.toUpperCase()}
          </div>
        )}

        <h1 style={{ fontSize: 25, margin: "15px 0 5px" }}>
          {name}
        </h1>

        {profile.username && (
          <p style={{ color: "#64748b", margin: 0 }}>
            @{profile.username}
          </p>
        )}

        {bio && (
          <p
            style={{
              maxWidth: 350,
              margin: "14px auto",
              lineHeight: 1.6,
              color: "#475569",
            }}
          >
            {bio}
          </p>
        )}

        {me?.id !== id && (
          <button
            onClick={toggleFollow}
            style={{
              marginTop: 12,
              padding: "11px 32px",
              borderRadius: 10,
              border: following ? "1px solid #cbd5e1" : "none",
              background: following ? "#fff" : "#172033",
              color: following ? "#172033" : "#fff",
              fontWeight: 700,
              fontSize: 14,
              cursor: "pointer",
            }}
          >
            {following ? "Following" : "Follow"}
          </button>
        )}
      </section>

      <section style={{ padding: 20 }}>
        <h2 style={{ fontSize: 18, marginBottom: 16 }}>
          Posts · {posts.length}
        </h2>

        {posts.length === 0 ? (
          <p style={{ color: "#64748b" }}>No public posts yet.</p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: 10,
            }}
          >
            {posts.map((post) => (
              <article
                key={post.id}
                style={{
                  background: "#fff",
                  borderRadius: 12,
                  overflow: "hidden",
                  border: "1px solid #eee",
                }}
              >
                {post.image_url && (
                  <img
                    src={post.image_url}
                    alt="Post"
                    style={{
                      width: "100%",
                      aspectRatio: "1",
                      objectFit: "cover",
                    }}
                  />
                )}

                {post.video_url && (
                  <video
                    src={post.video_url}
                    controls
                    style={{ width: "100%" }}
                  />
                )}

                {post.content && (
                  <p
                    style={{
                      padding: 12,
                      margin: 0,
                      fontSize: 14,
                      lineHeight: 1.5,
                    }}
                  >
                    {post.content}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
