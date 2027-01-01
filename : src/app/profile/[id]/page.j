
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

    const { data: person, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (profileError) {
      console.error(profileError);
    }

    setProfile(person);

    const { data: userPosts, error: postsError } = await supabase
      .from("posts")
      .select("*")
      .eq("user_id", id)
      .order("created_at", { ascending: false });

    if (postsError) {
      console.error(postsError);
    }

    setPosts(userPosts || []);

    if (user && user.id !== id) {
      const { data: follow } = await supabase
        .from("follows")
        .select("follower_id")
        .eq("follower_id", user.id)
        .eq("following_id", id)
        .maybeSingle();

      setFollowing(!!follow);
    }

    setLoading(false);
  }

  async function toggleFollow() {
    if (!me) {
      alert("Please log in first.");
      return;
    }

    if (following) {
      const { error } = await supabase
        .from("follows")
        .delete()
        .eq("follower_id", me.id)
        .eq("following_id", id);

      if (error) {
        alert(error.message);
        return;
      }

      setFollowing(false);
    } else {
      const { error } = await supabase
        .from("follows")
        .insert({
          follower_id: me.id,
          following_id: id,
        });

      if (error) {
        alert(error.message);
        return;
      }

      setFollowing(true);
    }
  }

  if (loading) {
    return (
      <main style={{ padding: 30, textAlign: "center" }}>
        Loading profile...
      </main>
    );
  }

  if (!profile) {
    return (
      <main style={{ padding: 30, textAlign: "center" }}>
        <h2>Profile not found</h2>
        <Link href="/follow">Back to Follow</Link>
      </main>
    );
  }

  const name =
    profile.name ||
    profile.full_name ||
    profile.username ||
    "User";

  const photo =
    profile.avatar_url ||
    profile.photo_url ||
    profile.profile_pic ||
    "";

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f8fafc",
        color: "#172033",
        fontFamily: "Arial, sans-serif",
        paddingBottom: 40,
      }}
    >
      <header
        style={{
          height: 60,
          display: "flex",
          alignItems: "center",
          gap: 15,
          padding: "0 20px",
          background: "#fff",
          borderBottom: "1px solid #e5e7eb",
        }}
      >
        <Link
          href="/follow"
          style={{
            textDecoration: "none",
            color: "#172033",
            fontSize: 25,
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
            {name.charAt(0).toUpperCase()}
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

        {profile.bio && (
          <p
            style={{
              maxWidth: 350,
              margin: "14px auto",
              lineHeight: 1.6,
              color: "#475569",
            }}
          >
            {profile.bio}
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
          <p style={{ color: "#64748b" }}>
            No posts yet.
          </p>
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
                  <p style={{ padding: 12, margin: 0, fontSize: 14 }}>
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
