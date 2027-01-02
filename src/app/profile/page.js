"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import BottomNav from "../BottomNav";

export default function MyProfilePage() {
  const router = useRouter();

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [followers, setFollowers] = useState(0);
  const [following, setFollowing] = useState(0);
  const [tab, setTab] = useState("Posts");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    setLoading(true);
    setError("");

    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    const user = authData?.user;

    if (authError || !user) {
      router.replace("/auth");
      return;
    }

    const [
      profileResult,
      postsResult,
      followersResult,
      followingResult,
    ] = await Promise.all([
      supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle(),

      supabase
        .from("posts")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),

      supabase
        .from("follows")
        .select("*", { count: "exact", head: true })
        .eq("following_id", user.id),

      supabase
        .from("follows")
        .select("*", { count: "exact", head: true })
        .eq("follower_id", user.id),
    ]);

    if (profileResult.error) {
      setError("Could not load your profile.");
    }

    setProfile({
      ...(profileResult.data || {}),
      id: user.id,
      email: user.email,
      name:
        profileResult.data?.name ||
        profileResult.data?.full_name ||
        user.user_metadata?.full_name ||
        user.email?.split("@")[0] ||
        "TALK STER member",
    });

    if (postsResult.error) {
      setError("Your profile loaded, but your posts could not be loaded.");
    } else {
      setPosts(postsResult.data || []);
    }

    setFollowers(followersResult.count || 0);
    setFollowing(followingResult.count || 0);

    setLoading(false);
  }

  const avatar =
    profile?.avatar_url ||
    profile?.photo_url ||
    profile?.profile_pic ||
    "";

  const cover = profile?.cover_url || "";

  const username = profile?.username
    ? `@${profile.username}`
    : profile?.email || "";

  const displayedPosts =
    tab === "Media"
      ? posts.filter((post) => post.image_url || post.video_url)
      : posts;

  async function shareProfile() {
    const url = window.location.origin + "/profile";

    try {
      if (navigator.share) {
        await navigator.share({
          title: "My TALK STER profile",
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        alert("Profile link copied.");
      }
    } catch (err) {
      if (err?.name !== "AbortError") {
        alert("Could not share your profile.");
      }
    }
  }

  if (loading) {
    return (
      <main style={styles.loading}>
        <div style={styles.loader}></div>
        <p>Loading your profile...</p>
      </main>
    );
  }

  if (!profile) {
    return (
      <main style={styles.loading}>
        <p>We couldn't load your profile.</p>
        <button style={styles.darkButton} onClick={loadProfile}>
          Try again
        </button>
      </main>
    );
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <button
          onClick={() => router.push("/")}
          style={styles.backButton}
          aria-label="Go home"
        >
          ←
        </button>

        <strong style={styles.headerTitle}>My profile</strong>

        <button onClick={shareProfile} style={styles.shareButton}>
          Share
        </button>
      </header>

      <section
        style={{
          ...styles.cover,
          ...(cover
            ? {
                backgroundImage: `url("${cover}")`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : {}),
        }}
      >
        {!cover && (
          <>
            <span style={styles.coverBrand}>TALK STER</span>
            <span style={styles.coverCaption}>
              YOUR SPACE. YOUR VOICE.
            </span>
          </>
        )}

        <button
          style={styles.coverEdit}
          onClick={() => router.push("/profile/edit")}
        >
          Edit cover
        </button>
      </section>

      <section style={styles.profileCard}>
        <div style={styles.avatarRow}>
          {avatar ? (
            <img
              src={avatar}
              alt="Your profile"
              style={styles.avatar}
            />
          ) : (
            <div style={styles.avatarFallback}>
              {profile.name?.charAt(0)?.toUpperCase() || "T"}
            </div>
          )}

          <div style={styles.accountLabel}>
            <span style={styles.accountDot}></span>
            Your account
          </div>
        </div>

        <h1 style={styles.name}>{profile.name}</h1>

        {username && (
          <p style={styles.username}>{username}</p>
        )}

        {profile.bio ? (
          <p style={styles.bio}>{profile.bio}</p>
        ) : (
          <p style={styles.emptyBio}>
            Add a short introduction about yourself.
          </p>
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
            <strong>{following}</strong>
            <span>Following</span>
          </div>
        </div>

        <div style={styles.actions}>
          <button
            style={styles.darkButton}
            onClick={() => router.push("/profile/edit")}
          >
            Edit profile
          </button>

          <button
            style={styles.lightButton}
            onClick={shareProfile}
          >
            Share profile
          </button>
        </div>
      </section>

      {error && <p style={styles.error}>{error}</p>}

      <section style={styles.postsSection}>
        <div style={styles.tabs}>
          {["Posts", "Media"].map((item) => (
            <button
              key={item}
              onClick={() => setTab(item)}
              style={{
                ...styles.tab,
                ...(tab === item ? styles.activeTab : {}),
              }}
            >
              {item}
            </button>
          ))}
        </div>

        {displayedPosts.length === 0 ? (
          <div style={styles.empty}>
            <div style={styles.emptyIcon}>＋</div>

            <h3>
              {tab === "Media"
                ? "No media yet"
                : "Your story starts here"}
            </h3>

            <p>
              {tab === "Media"
                ? "Photos and videos you share will appear here."
                : "Share your first post with the TALK STER community."}
            </p>

            <Link href="/post" style={styles.createButton}>
              Create a post
            </Link>
          </div>
        ) : (
          <div style={styles.postGrid}>
            {displayedPosts.map((post) => (
              <div key={post.id} style={styles.post}>
                {post.image_url ? (
                  <img
                    src={post.image_url}
                    alt="Post"
                    style={styles.postMedia}
                  />
                ) : post.video_url ? (
                  <video
                    src={post.video_url}
                    style={styles.postMedia}
                    controls
                  />
                ) : (
                  <div style={styles.textPost}>
                    <p>{post.content}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <BottomNav />
    </main>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f5f6f8",
    color: "#17191d",
    paddingBottom: "90px",
    fontFamily: "Arial, sans-serif",
  },

  loading: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "12px",
    background: "#f5f6f8",
    color: "#555",
  },

  loader: {
    width: "28px",
    height: "28px",
    border: "3px solid #ddd",
    borderTop: "3px solid #222",
    borderRadius: "50%",
  },

  header: {
    height: "58px",
    padding: "0 18px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "#fff",
    borderBottom: "1px solid #eceef1",
  },

  backButton: {
    border: "none",
    background: "transparent",
    fontSize: "25px",
    cursor: "pointer",
    color: "#222",
  },

  headerTitle: {
    fontSize: "16px",
    fontWeight: "700",
  },

  shareButton: {
    border: "none",
    background: "transparent",
    color: "#333",
    fontWeight: "600",
    fontSize: "13px",
    cursor: "pointer",
  },

  cover: {
    height: "180px",
    position: "relative",
    background: "linear-gradient(125deg, #171a20, #353b46)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: "8px",
    color: "#fff",
    backgroundPosition: "center",
  },

  coverBrand: {
    fontSize: "21px",
    fontWeight: "800",
    letterSpacing: "5px",
  },

  coverCaption: {
    fontSize: "9px",
    letterSpacing: "2px",
    color: "#b9bec7",
  },

  coverEdit: {
    position: "absolute",
    right: "12px",
    bottom: "12px",
    padding: "9px 13px",
    border: "none",
    borderRadius: "8px",
    background: "rgba(255,255,255,0.94)",
    color: "#20242b",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
  },

  profileCard: {
    background: "#fff",
    padding: "0 20px 22px",
    borderBottom: "1px solid #eceef1",
  },

  avatarRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "-43px",
    position: "relative",
  },

  avatar: {
    width: "88px",
    height: "88px",
    borderRadius: "50%",
    border: "4px solid #fff",
    objectFit: "cover",
    background: "#eee",
  },

  avatarFallback: {
    width: "88px",
    height: "88px",
    borderRadius: "50%",
    border: "4px solid #fff",
    background: "#303640",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "34px",
    fontWeight: "700",
  },

  accountLabel: {
    marginTop: "48px",
    fontSize: "11px",
    color: "#69717d",
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },

  accountDot: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    background: "#24a36b",
  },

  name: {
    fontSize: "23px",
    margin: "13px 0 3px",
    fontWeight: "750",
  },

  username: {
    margin: "0",
    color: "#777f8b",
    fontSize: "13px",
  },

  bio: {
    fontSize: "14px",
    lineHeight: "1.6",
    margin: "13px 0",
    color: "#343941",
  },

  emptyBio: {
    fontSize: "13px",
    color: "#9a9fa8",
    margin: "13px 0",
  },

  stats: {
    display: "flex",
    gap: "35px",
    margin: "22px 0",
  },

  stat: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },

  actions: {
    display: "flex",
    gap: "10px",
  },

  darkButton: {
    flex: 1,
    padding: "12px",
    background: "#20242b",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    fontWeight: "600",
    cursor: "pointer",
  },

  lightButton: {
    flex: 1,
    padding: "12px",
    background: "#eef0f3",
    color: "#222",
    border: "none",
    borderRadius: "8px",
    fontWeight: "600",
    cursor: "pointer",
  },

  error: {
    padding: "12px 20px",
    color: "#b42318",
    fontSize: "13px",
  },

  postsSection: {
    marginTop: "10px",
    background: "#fff",
    minHeight: "250px",
  },

  tabs: {
    display: "flex",
    borderBottom: "1px solid #eceef1",
  },

  tab: {
    flex: 1,
    padding: "16px",
    border: "none",
    background: "#fff",
    color: "#858b95",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
  },

  activeTab: {
    color: "#17191d",
    borderBottom: "2px solid #20242b",
  },

  empty: {
    padding: "45px 25px",
    textAlign: "center",
  },

  emptyIcon: {
    width: "48px",
    height: "48px",
    border: "1px solid #dfe2e7",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 14px",
    fontSize: "25px",
    color: "#333",
  },

  createButton: {
    display: "inline-block",
    marginTop: "12px",
    padding: "11px 20px",
    background: "#20242b",
    color: "#fff",
    borderRadius: "8px",
    textDecoration: "none",
    fontSize: "13px",
    fontWeight: "600",
  },

  postGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "3px",
  },

  post: {
    aspectRatio: "1 / 1",
    background: "#e8eaee",
    overflow: "hidden",
  },

  postMedia: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },

  textPost: {
    width: "100%",
    height: "100%",
    padding: "10px",
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    background: "#303640",
    color: "#fff",
    fontSize: "12px",
    overflow: "hidden",
  },
};
