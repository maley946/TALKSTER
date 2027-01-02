"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";

export default function EditProfilePage() {
  const router = useRouter();

  const [userId, setUserId] = useState("");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");

  const [avatarUrl, setAvatarUrl] = useState("");
  const [coverUrl, setCoverUrl] = useState("");

  const [avatarFile, setAvatarFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);

  const [avatarPreview, setAvatarPreview] = useState("");
  const [coverPreview, setCoverPreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    if (authError || !authData?.user) {
      router.replace("/auth");
      return;
    }

    const user = authData.user;
    setUserId(user.id);

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    if (error) {
      alert("Could not load your profile.");
      setLoading(false);
      return;
    }

    setName(
      data?.name ||
      data?.full_name ||
      user.user_metadata?.full_name ||
      ""
    );

    setUsername(data?.username || "");
    setBio(data?.bio || "");
    setAvatarUrl(data?.avatar_url || "");
    setCoverUrl(data?.cover_url || "");

    setLoading(false);
  }

  function chooseImage(e, type) {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      alert("Choose a JPG, PNG or WebP image.");
      e.target.value = "";
      return;
    }

    const maxSize = 5 * 1024 * 1024;

    if (file.size > maxSize) {
      alert("Image must be under 5MB.");
      e.target.value = "";
      return;
    }

    const preview = URL.createObjectURL(file);

    if (type === "avatar") {
      setAvatarFile(file);
      setAvatarPreview(preview);
    } else {
      setCoverFile(file);
      setCoverPreview(preview);
    }
  }

  async function uploadImage(file, bucket) {
    const extension =
      file.name.split(".").pop()?.toLowerCase() || "jpg";

    const filePath =
      `${userId}/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}.${extension}`;

    const { error } = await supabase.storage
      .from(bucket)
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

    if (error) {
      throw error;
    }

    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  async function saveProfile(e) {
    e.preventDefault();

    if (!name.trim() || !username.trim()) {
      alert("Name and username are required.");
      return;
    }

    setSaving(true);

    try {
      let finalAvatarUrl = avatarUrl;
      let finalCoverUrl = coverUrl;

      if (avatarFile) {
        finalAvatarUrl = await uploadImage(
          avatarFile,
          "avatars"
        );
      }

      if (coverFile) {
        finalCoverUrl = await uploadImage(
          coverFile,
          "covers"
        );
      }

      const cleanUsername = username
        .trim()
        .replace(/^@/, "")
        .toLowerCase();

      const { error } = await supabase
        .from("profiles")
        .upsert(
          {
            id: userId,
            name: name.trim(),
            username: cleanUsername,
            bio: bio.trim(),
            avatar_url: finalAvatarUrl,
            cover_url: finalCoverUrl,
          },
          { onConflict: "id" }
        );

      if (error) {
        throw error;
      }

      alert("Profile updated successfully.");
      router.replace("/profile");
      router.refresh();
    } catch (error) {
      alert(error.message || "Could not update your profile.");
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main style={styles.loading}>
        Loading your profile...
      </main>
    );
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <button
          type="button"
          onClick={() => router.back()}
          style={styles.back}
        >
          ←
        </button>

        <strong>Edit profile</strong>

        <span style={{ width: 28 }} />
      </header>

      <form onSubmit={saveProfile} style={styles.form}>
        <div style={styles.heading}>
          <h1>Edit your details</h1>
          <p>Make your TALK STER profile your own.</p>
        </div>

        <section style={styles.photoSection}>
          <h2 style={styles.sectionTitle}>Cover photo</h2>

          <div style={styles.cover}>
            {(coverPreview || coverUrl) ? (
              <img
                src={coverPreview || coverUrl}
                alt="Cover preview"
                style={styles.coverImage}
              />
            ) : (
              <div style={styles.coverPlaceholder}>
                <span>Cover photo</span>
              </div>
            )}

            <label style={styles.coverButton}>
              Change cover
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => chooseImage(e, "cover")}
                style={{ display: "none" }}
              />
            </label>
          </div>

          <p style={styles.hint}>
            Recommended: a wide landscape image. Maximum 5MB.
          </p>

          <h2 style={styles.sectionTitle}>Profile picture</h2>

          <div style={styles.avatarSection}>
            <div style={styles.avatar}>
              {(avatarPreview || avatarUrl) ? (
                <img
                  src={avatarPreview || avatarUrl}
                  alt="Profile preview"
                  style={styles.avatarImage}
                />
              ) : (
                <span style={styles.avatarPlaceholder}>
                  {name.trim().charAt(0).toUpperCase() || "?"}
                </span>
              )}
            </div>

            <label style={styles.photoButton}>
              Change profile picture
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => chooseImage(e, "avatar")}
                style={{ display: "none" }}
              />
            </label>

            <p style={styles.hint}>
              Maximum 5MB.
            </p>
          </div>
        </section>

        <label style={styles.label}>Display name</label>

        <input
          style={styles.input}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          maxLength={50}
          required
        />

        <label style={styles.label}>Username</label>

        <div style={styles.usernameBox}>
          <span>@</span>
          <input
            style={styles.usernameInput}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="username"
            maxLength={30}
            required
          />
        </div>

        <label style={styles.label}>Bio</label>

        <textarea
          style={styles.textarea}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Tell people a little about yourself..."
          maxLength={160}
        />

        <p style={styles.counter}>
          {bio.length}/160
        </p>

        <button
          type="submit"
          disabled={saving}
          style={{
            ...styles.saveButton,
            opacity: saving ? 0.6 : 1,
          }}
        >
          {saving ? "Saving..." : "Save changes"}
        </button>

        <button
          type="button"
          onClick={() => router.push("/profile")}
          style={styles.cancelButton}
        >
          Cancel
        </button>
      </form>
    </main>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f5f6f8",
    color: "#17191d",
    fontFamily: "Arial, sans-serif",
  },
  loading: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#f5f6f8",
    color: "#555",
  },
  header: {
    height: 58,
    padding: "0 18px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "#fff",
    borderBottom: "1px solid #eceef1",
  },
  back: {
    border: 0,
    background: "transparent",
    fontSize: 25,
    color: "#222",
    cursor: "pointer",
  },
  form: {
    maxWidth: 480,
    margin: "0 auto",
    padding: "28px 20px",
    display: "flex",
    flexDirection: "column",
  },
  heading: {
    marginBottom: 25,
  },
  photoSection: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 700,
    marginBottom: 12,
  },
  cover: {
    width: "100%",
    height: 155,
    position: "relative",
    overflow: "hidden",
    borderRadius: 12,
    background: "#e4e7ec",
  },
  coverImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  coverPlaceholder: {
    width: "100%",
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#727987",
    fontSize: 14,
  },
  coverButton: {
    position: "absolute",
    right: 10,
    bottom: 10,
    padding: "9px 12px",
    borderRadius: 8,
    background: "#fff",
    color: "#20242b",
    fontSize: 12,
    fontWeight: 700,
    cursor: "pointer",
  },
  avatarSection: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 15,
  },
  avatar: {
    width: 108,
    height: 108,
    borderRadius: "50%",
    overflow: "hidden",
    background: "#e4e7ec",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  avatarImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  avatarPlaceholder: {
    fontSize: 38,
    fontWeight: 700,
    color: "#596273",
  },
  photoButton: {
    padding: "10px 16px",
    border: "1px solid #dfe2e7",
    borderRadius: 8,
    background: "#fff",
    fontSize: 13,
    fontWeight: 700,
    cursor: "pointer",
  },
  hint: {
    fontSize: 11,
    color: "#858b95",
    marginTop: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: 700,
    marginBottom: 8,
    marginTop: 18,
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: 14,
    border: "1px solid #dfe2e7",
    borderRadius: 9,
    background: "#fff",
    fontSize: 15,
    outline: "none",
  },
  usernameBox: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "0 14px",
    border: "1px solid #dfe2e7",
    borderRadius: 9,
    background: "#fff",
  },
  usernameInput: {
    flex: 1,
    minWidth: 0,
    padding: 14,
    border: 0,
    outline: "none",
    fontSize: 15,
    background: "transparent",
  },
  textarea: {
    width: "100%",
    minHeight: 120,
    boxSizing: "border-box",
    padding: 14,
    border: "1px solid #dfe2e7",
    borderRadius: 9,
    background: "#fff",
    fontSize: 15,
    resize: "vertical",
    outline: "none",
  },
  counter: {
    textAlign: "right",
    fontSize: 11,
    color: "#858b95",
    marginTop: 6,
  },
  saveButton: {
    marginTop: 25,
    padding: 14,
    border: 0,
    borderRadius: 9,
    background: "#20242b",
    color: "#fff",
    fontSize: 15,
    fontWeight: 700,
    cursor: "pointer",
  },
  cancelButton: {
    marginTop: 12,
    padding: 13,
    border: 0,
    background: "transparent",
    color: "#555",
    fontSize: 14,
    cursor: "pointer",
  },
};
