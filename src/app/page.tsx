
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";
import BottomNav from "./BottomNav";

function Icon({ name, size = 23, filled = false }: any) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: filled ? "currentColor" : "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  const paths: any = {
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />,
    comment: <><path d="M21 11.5a8.4 8.4 0 0 1-9 8.5 9 9 0 0 1-4-.9L3 21l1.5-4.5A8.5 8.5 0 1 1 21 11.5Z" /></>,
    send: <><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>,
    bookmark: <path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18l-6-4-6 4Z" />,
    more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
    image: <><rect x="3" y="3" width="18" height="18" rx="3" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></>,
    video: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m10 9 5 3-5 3Z" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
  };

  return <svg {...common}>{paths[name]}</svg>;
}

export default function HomePage() {
  const router = useRouter();

  const [posts, setPosts] = useState<any[]>([]);
  const [me, setMe] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [commentDrafts, setCommentDrafts] = useState<any>({});
  const [openComments, setOpenComments] = useState<any>({});
  const [busy, setBusy] = useState<any>({});

  async function loadFeed() {
    const { data: auth, error: authError } =
      await supabase.auth.getUser();

    if (authError || !auth?.user) {
      router.replace("/auth");
      return;
    }

    setMe(auth.user);

    const { data: postData, error: postError } = await supabase
      .from("posts")
      .select("*")
      .order("created_at", { ascending: false });

    if (postError) throw postError;

    const rows = postData || [];

    if (rows.length === 0) {
      setPosts([]);
      setLoading(false);
      return;
    }

    const userIds = [
      ...new Set([
        ...rows.map((p: any) => p.user_id),
        auth.user.id,
      ]),
    ];

    const postIds = rows.map((p: any) => p.id);

    const [
      { data: profiles },
      { data: likes },
      { data: saved },
      { data: comments },
    ] = await Promise.all([
      supabase.from("profiles").select("*").in("id", userIds),
      supabase.from("post_likes").select("*").in("post_id", postIds),
      supabase.from("saved_posts").select("*")
        .eq("user_id", auth.user.id).in("post_id", postIds),
      supabase.from("post_comments").select("*")
        .in("post_id", postIds).order("created_at"),
    ]);

    const profileMap: any = {};

    (profiles || []).forEach((p: any) => {
      profileMap[p.id] = p;
    });

    const feed = rows.map((post: any) => {
      const postLikes = (likes || []).filter(
        (like: any) => like.post_id === post.id
      );

      const postComments = (comments || [])
        .filter((comment: any) => comment.post_id === post.id)
        .map((comment: any) => ({
          ...comment,
          profile: profileMap[comment.user_id],
        }));

      return {
        ...post,
        profile: profileMap[post.user_id],
        likes: postLikes,
        comments: postComments,
        liked: postLikes.some(
          (like: any) => like.user_id === auth.user.id
        ),
        saved: (saved || []).some(
          (item: any) => item.post_id === post.id
        ),
      };
    });

    setPosts(feed);
    setLoading(false);
  }

  useEffect(() => {
    loadFeed().catch((error) => {
      console.error("TALK STER feed error:", error);
      setLoading(false);
    });
  }, []);

  function nameOf(post: any) {
    return (
      post.profile?.username ||
      post.profile?.name ||
      post.profile?.full_name ||
      "User"
    );
  }

  function photoOf(post: any) {
    return (
      post.profile?.avatar_url ||
      post.profile?.photo_url ||
      post.profile?.profile_pic ||
      ""
    );
  }

  function updatePost(id: string, changes: any) {
    setPosts((old) =>
      old.map((post) =>
        post.id === id ? { ...post, ...changes } : post
      )
    );
  }

  async function toggleLike(post: any) {
    if (busy[post.id]) return;

    setBusy((old: any) => ({ ...old, [post.id]: true }));

    try {
      if (post.liked) {
        const { error } = await supabase
          .from("post_likes")
          .delete()
          .eq("post_id", post.id)
          .eq("user_id", me.id);

        if (error) throw error;

        updatePost(post.id, {
          liked: false,
          likes: post.likes.filter(
            (like: any) => like.user_id !== me.id
          ),
        });
      } else {
        const { data, error } = await supabase
          .from("post_likes")
          .insert({
            post_id: post.id,
            user_id: me.id,
          })
          .select()
          .single();

        if (error) throw error;

        updatePost(post.id, {
          liked: true,
          likes: [...post.likes, data],
        });
      }
    } catch (error) {
      console.error("Like error:", error);
      alert("Couldn't update your like. Please try again.");
    } finally {
      setBusy((old: any) => ({ ...old, [post.id]: false }));
    }
  }

  async function toggleSave(post: any) {
    if (busy["save" + post.id]) return;

    setBusy((old: any) => ({
      ...old,
      ["save" + post.id]: true,
    }));

    try {
      if (post.saved) {
        const { error } = await supabase
          .from("saved_posts")
          .delete()
          .eq("post_id", post.id)
          .eq("user_id", me.id);

        if (error) throw error;

        updatePost(post.id, { saved: false });
      } else {
        const { error } = await supabase
          .from("saved_posts")
          .insert({
            post_id: post.id,
            user_id: me.id,
          });

        if (error) throw error;

        updatePost(post.id, { saved: true });
      }
    } catch (error) {
      console.error("Save error:", error);
      alert("Couldn't update saved post.");
    } finally {
      setBusy((old: any) => ({
        ...old,
        ["save" + post.id]: false,
      }));
    }
  }

  async function addComment(post: any) {
    const content = (commentDrafts[post.id] || "").trim();

    if (!content || !me) return;

    try {
      const { data, error } = await supabase
        .from("post_comments")
        .insert({
          post_id: post.id,
          user_id: me.id,
          content,
        })
        .select()
        .single();

      if (error) throw error;

      updatePost(post.id, {
        comments: [
          ...post.comments,
          { ...data, profile: {} },
        ],
      });

      setCommentDrafts((old: any) => ({
        ...old,
        [post.id]: "",
      }));
    } catch (error) {
      console.error("Comment error:", error);
      alert("Couldn't send your comment.");
    }
  }

  async function sharePost(post: any) {
    const text = `${nameOf(post)} on TALK STER: ${post.content || "Check out this post."}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: "TALK STER",
          text,
        });
      } else {
        await navigator.clipboard.writeText(text);
        alert("Post text copied.");
      }
    } catch (error) {
      if ((error as any)?.name !== "AbortError") {
        alert("Sharing isn't available right now.");
      }
    }
  }

  function timeAgo(date: string) {
    const seconds = Math.floor(
      (Date.now() - new Date(date).getTime()) / 1000
    );

    if (seconds < 60) return "Just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  }

  if (loading) {
    return (
      <main style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: "#fff",
        color: "#172033",
        fontWeight: 800,
        fontFamily: "Arial, sans-serif",
      }}>
        TALK STER
      </main>
    );
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#fff",
      color: "#171717",
      fontFamily: "Arial, sans-serif",
      paddingBottom: 100,
      maxWidth: 650,
      margin: "0 auto",
    }}>

      {/* HEADER */}
      <header style={{
        height: 60,
        padding: "0 17px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottom: "1px solid #f0f0f0",
        position: "sticky",
        top: 0,
        background: "#fff",
        zIndex: 10,
      }}>
        <h1 style={{
          fontSize: 24,
          letterSpacing: "-1px",
          fontWeight: 900,
          margin: 0,
          color: "#172b4d",
        }}>
          TALK STER
        </h1>

        <Link href="/post" aria-label="Create post"
          style={{ color: "#171717", display: "flex" }}>
          <Icon name="plus" size={27} />
        </Link>
      </header>

      {/* CREATE POST */}
      <Link href="/post" style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "15px 16px",
        borderBottom: "7px solid #f7f7f7",
        color: "#333",
        textDecoration: "none",
      }}>
        <div style={{
          width: 42,
          height: 42,
          borderRadius: "50%",
          background: "#edf1f7",
          display: "grid",
          placeItems: "center",
          overflow: "hidden",
          flexShrink: 0,
        }}>
          {me?.user_metadata?.avatar_url ? (
            <img src={me.user_metadata.avatar_url}
              alt="Your profile"
              style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <Icon name="image" size={21} />
          )}
        </div>

        <div style={{
          flex: 1,
          border: "1px solid #e5e5e5",
          borderRadius: 25,
          padding: "11px 15px",
          color: "#777",
          fontSize: 14,
        }}>
          Share something with everyone...
        </div>

        <Icon name="image" size={23} />
      </Link>

      {/* FEED */}
      {posts.length === 0 ? (
        <div style={{
          textAlign: "center",
          padding: "75px 25px",
        }}>
          <div style={{ marginBottom: 15 }}>
            <Icon name="image" size={42} />
          </div>
          <h2 style={{ fontSize: 20 }}>Your feed starts here</h2>
          <p style={{ color: "#777", fontSize: 14, lineHeight: 1.6 }}>
            Share your first post or follow people to see their updates here.
          </p>
          <Link href="/post" style={{
            display: "inline-block",
            marginTop: 12,
            padding: "12px 23px",
            borderRadius: 25,
            background: "#2563eb",
            color: "#fff",
            textDecoration: "none",
            fontWeight: 700,
          }}>
            Create a post
          </Link>
        </div>
      ) : (
        posts.map((post) => (
          <article key={post.id} style={{
            borderBottom: "7px solid #f6f6f6",
            paddingBottom: 15,
          }}>

            {/* POST HEADER */}
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "13px 15px",
            }}>
              <div style={{
                width: 40,
                height: 40,
                borderRadius: "50%",
                overflow: "hidden",
                background: "#e8edf5",
                display: "grid",
                placeItems: "center",
                fontWeight: 800,
              }}>
                {photoOf(post) ? (
                  <img src={photoOf(post)} alt={nameOf(post)}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : nameOf(post)[0].toUpperCase()}
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 700 }}>
                  {nameOf(post)}
                </div>
                <div style={{ fontSize: 11, color: "#888", marginTop: 3 }}>
                  {timeAgo(post.created_at)}
                </div>
              </div>

              <button aria-label="More post options"
                onClick={() => sharePost(post)}
                style={{
                  border: 0,
                  background: "transparent",
                  padding: 7,
                  color: "#333",
                }}>
                <Icon name="more" />
              </button>
            </div>

            {/* POST TEXT */}
            {post.content && (
              <p style={{
                padding: "0 15px",
                margin: "2px 0 12px",
                fontSize: 14,
                lineHeight: 1.6,
                whiteSpace: "pre-wrap",
              }}>
                {post.content}
              </p>
            )}

            {/* POST IMAGE */}
            {post.image_url && (
              <img
                src={post.image_url}
                alt="Post"
                style={{
                  width: "100%",
                  maxHeight: 550,
                  objectFit: "contain",
                  display: "block",
                  background: "#f4f4f4",
                }}
              />
            )}

            {/* POST VIDEO */}
            {post.video_url && (
              <video
                src={post.video_url}
                controls
                playsInline
                style={{
                  width: "100%",
                  maxHeight: 550,
                  background: "#000",
                  display: "block",
                }}
              />
            )}

            {/* ACTIONS */}
            <div style={{
              display: "flex",
              alignItems: "center",
              padding: "12px 15px 5px",
              gap: 19,
            }}>
              <button onClick={() => toggleLike(post)}
                aria-label={post.liked ? "Unlike post" : "Like post"}
                style={{
                  border: 0,
                  background: "transparent",
                  padding: 0,
                  color: post.liked ? "#e11d48" : "#222",
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                }}>
                <Icon name="heart" size={25} filled={post.liked} />
                <span style={{ fontSize: 13 }}>{post.likes.length}</span>
              </button>

              <button
                onClick={() => setOpenComments((old: any) => ({
                  ...old,
                  [post.id]: !old[post.id],
                }))}
                aria-label="Comments"
                style={{
                  border: 0,
                  background: "transparent",
                  padding: 0,
                  color: "#222",
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                }}>
                <Icon name="comment" size={24} />
                <span style={{ fontSize: 13 }}>{post.comments.length}</span>
              </button>

              <button onClick={() => sharePost(post)}
                aria-label="Share post"
                style={{
                  border: 0,
                  background: "transparent",
                  padding: 0,
                  color: "#222",
                }}>
                <Icon name="send" size={24} />
              </button>

              <div style={{ flex: 1 }} />

              <button onClick={() => toggleSave(post)}
                aria-label={post.saved ? "Unsave post" : "Save post"}
                style={{
                  border: 0,
                  background: "transparent",
                  padding: 0,
                  color: post.saved ? "#2563eb" : "#222",
                }}>
                <Icon name="bookmark" size={24} filled={post.saved} />
              </button>
            </div>

            {/* COMMENTS */}
            {openComments[post.id] && (
              <div style={{ padding: "10px 15px 0" }}>
                {post.comments.map((comment: any) => (
                  <div key={comment.id} style={{
                    fontSize: 13,
                    marginBottom: 9,
                    lineHeight: 1.5,
                  }}>
                    <b>
                      {comment.profile?.username ||
                        comment.profile?.name || "User"}
                    </b>{" "}
                    {comment.content}
                  </div>
                ))}

                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    addComment(post);
                  }}
                  style={{
                    display: "flex",
                    gap: 8,
                    marginTop: 10,
                  }}>
                  <input
                    value={commentDrafts[post.id] || ""}
                    onChange={(event) => setCommentDrafts((old: any) => ({
                      ...old,
                      [post.id]: event.target.value,
                    }))}
                    placeholder="Write a comment..."
                    style={{
                      flex: 1,
                      minWidth: 0,
                      border: "1px solid #e5e5e5",
                      borderRadius: 20,
                      padding: "10px 13px",
                      outline: "none",
                      fontSize: 13,
                    }}
                  />
                  <button type="submit" style={{
                    border: 0,
                    background: "#2563eb",
                    color: "#fff",
                    borderRadius: 20,
                    padding: "0 16px",
                    fontWeight: 700,
                  }}>
                    Send
                  </button>
                </form>
              </div>
            )}
          </article>
        ))
      )}

      <BottomNav />
    </main>
  );
}
