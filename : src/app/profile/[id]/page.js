"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";

export default function PublicProfilePage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id;

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [me, setMe] = useState(null);
  const [following, setFollowing] = useState(false);
  const [followers, setFollowers] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (id) loadProfile();
  }, [id]);

  async function recordProfileView(user, person) {
    if (!user || user.id === id) return;

    // Do not record visits if the profile owner disabled history.
    if (person.profile_views_enabled === false) return;

    // Check the visitor's own privacy setting.
    const { data: viewerProfile, error: viewerError } = await supabase
      .from("profiles")
      .select("profile_views_enabled")
      .eq("id", user.id)
      .maybeSingle();

    if (viewerError || !viewerProfile) return;
    if (viewerProfile.profile_views_enabled === false) return;

    // Prevent repeated recording for 24 hours in this browser session.
    const storageKey = `talkster_profile_view_${user.id}_${id}`;
    const cooldown = 24 * 60 * 60 * 1000;

    try {
      const previousVisit = sessionStorage.getItem(storageKey);

      if (previousVisit) {
        const previousTime = Number(previousVisit);

        if (
          Number.isFinite(previousTime) &&
          Date.now() - previousTime < cooldown
        ) {
          return;
        }
      }
    } catch {
      // Continue if browser storage is unavailable.
    }

    const { error } = await supabase
      .from("profile_views")
      .insert({
        viewer_id: user.id,
        profile_id: id,
      });

    if (!error) {
      try {
        sessionStorage.setItem(storageKey, String(Date.now()));
      } catch {
        // The visit was recorded even if browser storage is unavailable.
      }
    } else {
      console.error("Profile view recording failed:", error.message);
    }
  }

  async function loadProfile() {
    setLoading(true);

    const { data: auth } = await supabase.auth.getUser();
    const user = auth?.user || null;
    setMe(user);

    const { data: person, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (profileError || !person) {
      setProfile(null);
      setLoading(false);
      return;
    }

    setProfile(person);

    // Record this visit when the privacy settings allow it.
    await recordProfileView(user, person);

    const { data: userPosts } = await supabase
      .from("posts")
      .select("*")
      .eq("user_id", id)
      .order("created_at", { ascending: false });

    setPosts(userPosts || []);

    const { count: followerTotal } = await supabase
      .from("follows")
      .select("*", { count: "exact", head: true })
      .eq("following_id", id);

    const { count: followingTotal } = await supabase
      .from("follows")
      .select("*", { count: "exact", head: true })
      .eq("follower_id", id);

    setFollowers(followerTotal || 0);
    setFollowingCount(followingTotal || 0);

    if (user && user.id !== id) {
      const { data: follow } = await supabase
        .from("follows")
        .select("following_id")
        .eq("follower_id", user.id)
        .eq("following_id", id)
        .maybeSingle();

      setFollowing(!!follow);
    }

    setLoading(false);
  }

  async function toggleFollow() {
    if (!me || busy) return;

    setBusy(true);

    if (following) {
      const { error } = await supabase
        .from("follows")
        .delete()
        .eq("follower_id", me.id)
        .eq("following_id", id);

      if (!error) {
        setFollowing(false);
        setFollowers((current) => Math.max(0, current - 1));
      } else {
        alert("Could not unfollow. Please try again.");
      }
    } else {
      const { error } = await supabase
        .from("follows")
        .insert({
          follower_id: me.id,
          following_id: id,
        });

      if (!error) {
        setFollowing(true);
        setFollowers((current) => current + 1);
      } else {
        alert("Could not follow. Please try again.");
      }
    }

    setBusy(false);
  }

  if (loading) {
    return (
      <main style={styles.page}>
        <p style={styles.loading}>Loading profile...</p>
      </main>
    );
  }

  if (!profile) {
    return (
      <main style={styles.page}>
        <Link href="/follow" style={styles.backLink}>
          ← Back to Follow
        </Link>

        <div style={styles.empty}>
          This profile could not be found.
        </div>
      </main>
    );
  }

  const isOwnProfile = me?.id === id;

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

  const cover = profile.cover_url || "";
  const bio = profile.bio || "";
  const username = profile.username || "";

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <button
          onClick={() => router.back()}
          style={styles.backButton}
        >
          ←
        </button>

        <strong>Profile</strong>

        <button
          onClick={() => router.push("/")}
          style={styles.homeButton}
        >
          Home
        </button>
      </header>

      <section style={styles.profileCard}>
        <div
          style={{
            ...styles.cover,
            backgroundImage: cover
              ? `url("${cover}")`
              : "linear-gradient(120deg, #171b22, #3c434e)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          {!cover && (
            <span style={styles.coverLabel}>TALKSTER</span>
          )}
        </div>

        <div style={styles.profileContent}>
          <div style={styles.profileTop}>
            {photo ? (
              <img
                src={photo}
                alt={name}
                style={styles.avatar}
              />
            ) : (
              <div style={styles.avatarFallback}>
                {name.charAt(0).toUpperCase()}
              </div>
            )}

            {isOwnProfile && (
              <Link
                href="/profile/edit"
                style={styles.editButton}
              >
                Edit profile
              </Link>
            )}
          </div>

          <h1 style={styles.name}>{name}</h1>

          {username && (
            <p style={styles.username}>@{username}</p>
          )}

          {bio && (
            <p style={styles.bio}>{bio}</p>
          )}

          <div style={styles.stats}>
            <div style={styles.stat}>
              <strong>{posts.length}</strong>
              <span>Posts</span>
            </div>

            <div style={styles.stat}>
              <strong>{followers}</strong>
              <span>Followers</span>
            </div>

            <div style={styles.stat}>
              <strong>{followingCount}</strong>
              <span>Following</span>
            </div>
          </div>

          {!isOwnProfile && (
            <div style={styles.actions}>
              <button
                onClick={toggleFollow}
                disabled={busy}
                style={{
                  ...styles.followButton,
                  ...(following
                    ? styles.followingButton
                    : {}),
                }}
              >
                {busy
                  ? "Please wait..."
                  : following
                  ? "Following"
                  : "Follow"}
              </button>

              <button
                onClick={() =>
                  alert("Messaging is coming soon.")
                }
                style={styles.messageButton}
              >
                Message
              </button>
            </div>
          )}
        </div>
      </section>

      <section style={styles.postsSection}>
        <div style={styles.postsHeader}>
          <h2>Posts</h2>
          <span>{posts.length} published</span>
        </div>

        {posts.length === 0 ? (
          <div style={styles.empty}>
            No posts published yet.
          </div>
        ) : (
          <div style={styles.postGrid}>
            {posts.map((post) => (
              <article
                key={post.id}
                style={styles.post}
              >
                {post.image_url && (
                  <img
                    src={post.image_url}
                    alt="Post"
                    style={styles.postImage}
                  />
                )}

                {post.video_url && (
                  <video
                    src={post.video_url}
                    controls
                    style={styles.postVideo}
                  />
                )}

                {post.content && (
                  <p style={styles.postText}>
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

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f5f6f8",
    color: "#242933",
    fontFamily: "Arial, sans-serif",
    paddingBottom: 40,
  },
  header: {
    height: 60,
    background: "#fff",
    borderBottom: "1px solid #e9ebef",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 18px",
  },
  backButton: {
    border: 0,
    background: "none",
    fontSize: 25,
    color: "#252a32",
    cursor: "pointer",
  },
  homeButton: {
    border: 0,
    background: "#f1f2f4",
    borderRadius: 8,
    padding: "8px 13px",
    fontWeight: 700,
    color: "#252a32",
  },
  profileCard: {
    background: "#fff",
    marginBottom: 18,
  },
  cover: {
    height: 165,
    backgroundColor: "#252a32",
    display: "flex",
    alignItems: "flex-end",
    padding: 17,
    boxSizing: "border-box",
  },
  coverLabel: {
    color: "#aeb5c0",
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: 3,
  },
  profileContent: {
    padding: "0 20px 23px",
  },
  profileTop: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginTop: -43,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: "50%",
    border: "4px solid #fff",
    objectFit: "cover",
    background: "#e5e7eb",
  },
  avatarFallback: {
    width: 88,
    height: 88,
    borderRadius: "50%",
    border: "4px solid #fff",
    background: "#343b46",
    color: "#fff",
    display: "grid",
    placeItems: "center",
    fontSize: 32,
    fontWeight: 800,
  },
  editButton: {
    background: "#252a32",
    color: "#fff",
    textDecoration: "none",
    padding: "10px 16px",
    borderRadius: 9,
    fontSize: 12,
    fontWeight: 700,
  },
  name: {
    fontSize: 24,
    margin: "13px 0 4px",
    letterSpacing: "-0.5px",
  },
  username: {
    color: "#858c98",
    fontSize: 13,
    margin: 0,
  },
  bio: {
    color: "#59616d",
    fontSize: 14,
    lineHeight: 1.6,
    margin: "14px 0",
    maxWidth: 420,
  },
  stats: {
    display: "flex",
    gap: 30,
    marginTop: 20,
    marginBottom: 20,
  },
  stat: {
    display: "flex",
    flexDirection: "column",
    gap: 4,
  },
  actions: {
    display: "flex",
    gap: 10,
    marginTop: 20,
  },
  followButton: {
    flex: 1,
    background: "#252a32",
    color: "#fff",
    border: "1px solid #252a32",
    borderRadius: 9,
    padding: 12,
    fontWeight: 700,
    cursor: "pointer",
  },
  followingButton: {
    background: "#fff",
    color: "#252a32",
    borderColor: "#d9dde3",
  },
  messageButton: {
    flex: 1,
    background: "#fff",
    color: "#252a32",
    border: "1px solid #d9dde3",
    borderRadius: 9,
    padding: 12,
    fontWeight: 700,
    cursor: "pointer",
  },
  postsSection: {
    background: "#fff",
    padding: 20,
  },
  postsHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 17,
  },
  postGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: 10,
  },
  post: {
    minWidth: 0,
    border: "1px solid #eceef1",
    borderRadius: 11,
    overflow: "hidden",
    background: "#fff",
  },
  postImage: {
    width: "100%",
    aspectRatio: "1",
    objectFit: "cover",
    display: "block",
  },
  postVideo: {
    width: "100%",
    display: "block",
  },
  postText: {
    fontSize: 13,
    lineHeight: 1.5,
    padding: 11,
    margin: 0,
    overflowWrap: "anywhere",
  },
  empty: {
    background: "#fff",
    border: "1px solid #e9ebef",
    borderRadius: 12,
    padding: 22,
    color: "#858c98",
    textAlign: "center",
    margin: 20,
  },
  loading: {
    padding: 25,
    color: "#737b87",
  },
  backLink: {
    display: "inline-block",
    margin: 20,
    color: "#252a32",
    textDecoration: "none",
  },
};
