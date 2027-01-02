"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../../../lib/supabase";

export default function ProfileViewsPage() {
  const [user, setUser] = useState(null);
  const [viewers, setViewers] = useState([]);
  const [enabled, setEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadViews();
  }, []);

  async function loadViews() {
    setLoading(true);
    setError("");

    const { data: auth, error: authError } =
      await supabase.auth.getUser();

    const currentUser = auth?.user;

    if (authError || !currentUser) {
      window.location.href = "/auth";
      return;
    }

    setUser(currentUser);

    const { data: myProfile, error: profileError } =
      await supabase
        .from("profiles")
        .select("profile_views_enabled")
        .eq("id", currentUser.id)
        .maybeSingle();

    if (profileError || !myProfile) {
      setError("Could not load your privacy settings.");
      setLoading(false);
      return;
    }

    setEnabled(myProfile.profile_views_enabled !== false);

    const { data: visits, error: visitsError } =
      await supabase
        .from("profile_views")
        .select("id, viewer_id, viewed_at")
        .eq("profile_id", currentUser.id)
        .order("viewed_at", { ascending: false });

    if (visitsError) {
      setError("Could not load profile viewers.");
      setLoading(false);
      return;
    }

    if (!visits || visits.length === 0) {
      setViewers([]);
      setLoading(false);
      return;
    }

    const viewerIds = [
      ...new Set(visits.map((visit) => visit.viewer_id)),
    ];

    const { data: people, error: peopleError } =
      await supabase
        .from("profiles")
        .select("*")
        .in("id", viewerIds);

    if (peopleError) {
      setError("Could not load viewer profiles.");
      setLoading(false);
      return;
    }

    const viewerMap = {};

    (people || []).forEach((person) => {
      viewerMap[person.id] = person;
    });

    const combined = visits.map((visit) => ({
      ...visit,
      person: viewerMap[visit.viewer_id] || null,
    }));

    setViewers(combined);
    setLoading(false);
  }

  async function togglePrivacy() {
    if (!user || saving) return;

    setSaving(true);

    const newValue = !enabled;

    const { error: updateError } = await supabase
      .from("profiles")
      .update({
        profile_views_enabled: newValue,
      })
      .eq("id", user.id);

    if (updateError) {
      alert("Could not update your privacy setting.");
    } else {
      setEnabled(newValue);
    }

    setSaving(false);
  }

  function formatDate(date) {
    if (!date) return "";

    return new Date(date).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  if (loading) {
    return (
      <main style={styles.page}>
        <p style={styles.loading}>Loading profile views...</p>
      </main>
    );
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <Link href="/profile" style={styles.back}>
          ← Back
        </Link>

        <h1 style={styles.heading}>Profile views</h1>

        <span style={{ width: 45 }} />
      </header>

      <section style={styles.summary}>
        <span style={styles.summaryLabel}>
          Your profile viewers
        </span>

        <strong style={styles.total}>{viewers.length}</strong>

        <p style={styles.description}>
          See the people who have visited your profile.
        </p>
      </section>

      <section style={styles.privacyCard}>
        <div style={styles.privacyText}>
          <strong>Profile view history</strong>

          <p style={styles.privacyDescription}>
            {enabled
              ? "Your profile visits can appear in other people's viewer lists."
              : "Your profile visits will not appear in other people's viewer lists."}
          </p>
        </div>

        <button
          onClick={togglePrivacy}
          disabled={saving}
          style={{
            ...styles.toggle,
            background: enabled ? "#252a32" : "#d5d8de",
          }}
        >
          <span
            style={{
              ...styles.toggleCircle,
              transform: enabled
                ? "translateX(20px)"
                : "translateX(0)",
            }}
          />
        </button>
      </section>

      {error && (
        <div style={styles.error}>{error}</div>
      )}

      <section style={styles.listSection}>
        <div style={styles.listHeader}>
          <h2 style={styles.listTitle}>Recent viewers</h2>

          <span style={styles.listCount}>
            {viewers.length} visits
          </span>
        </div>

        {viewers.length === 0 ? (
          <div style={styles.empty}>
            <div style={styles.emptyIcon}>◉</div>

            <strong>No profile views yet</strong>

            <p style={styles.emptyDescription}>
              When someone visits your profile and profile
              view history is enabled, they will appear here.
            </p>
          </div>
        ) : (
          <div style={styles.viewerList}>
            {viewers.map((visit) => {
              const person = visit.person;

              if (!person) return null;

              const name =
                person.name ||
                person.full_name ||
                person.username ||
                "User";

              const photo =
                person.avatar_url ||
                person.photo_url ||
                person.profile_pic ||
                "";

              return (
                <Link
                  href={`/profile/${visit.viewer_id}`}
                  key={visit.id}
                  style={styles.viewer}
                >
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

                  <div style={styles.viewerInfo}>
                    <strong>{name}</strong>

                    {person.username && (
                      <span style={styles.username}>
                        @{person.username}
                      </span>
                    )}

                    <span style={styles.time}>
                      {formatDate(visit.viewed_at)}
                    </span>
                  </div>

                  <span style={styles.arrow}>›</span>
                </Link>
              );
            })}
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
    color: "#252a32",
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
  back: {
    color: "#252a32",
    textDecoration: "none",
    fontSize: 13,
    fontWeight: 700,
    width: 45,
  },
  heading: {
    fontSize: 17,
    margin: 0,
  },
  summary: {
    background: "#252a32",
    color: "#fff",
    margin: 16,
    padding: 23,
    borderRadius: 15,
  },
  summaryLabel: {
    fontSize: 13,
    color: "#c4c9d1",
  },
  total: {
    display: "block",
    fontSize: 42,
    marginTop: 10,
  },
  description: {
    fontSize: 13,
    color: "#c4c9d1",
    marginBottom: 0,
  },
  privacyCard: {
    background: "#fff",
    margin: "16px",
    padding: 17,
    borderRadius: 13,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 15,
    border: "1px solid #e9ebef",
  },
  privacyText: {
    flex: 1,
  },
  privacyDescription: {
    color: "#858c98",
    fontSize: 12,
    lineHeight: 1.5,
    marginBottom: 0,
  },
  toggle: {
    width: 46,
    height: 26,
    border: 0,
    borderRadius: 20,
    padding: 3,
    display: "flex",
    alignItems: "center",
    cursor: "pointer",
  },
  toggleCircle: {
    width: 20,
    height: 20,
    borderRadius: "50%",
    background: "#fff",
    transition: "transform 0.2s",
  },
  listSection: {
    background: "#fff",
    margin: "16px",
    padding: 17,
    borderRadius: 13,
    border: "1px solid #e9ebef",
  },
  listHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  listTitle: {
    fontSize: 16,
    margin: 0,
  },
  listCount: {
    color: "#858c98",
    fontSize: 12,
  },
  viewerList: {
    display: "flex",
    flexDirection: "column",
  },
  viewer: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "13px 0",
    borderBottom: "1px solid #f0f1f3",
    textDecoration: "none",
    color: "#252a32",
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: "50%",
    objectFit: "cover",
  },
  avatarFallback: {
    width: 48,
    height: 48,
    borderRadius: "50%",
    background: "#343b46",
    color: "#fff",
    display: "grid",
    placeItems: "center",
    fontSize: 18,
    fontWeight: 700,
  },
  viewerInfo: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: 4,
    minWidth: 0,
  },
  username: {
    fontSize: 12,
    color: "#858c98",
  },
  time: {
    fontSize: 11,
    color: "#9ba1aa",
  },
  arrow: {
    fontSize: 25,
    color: "#a0a5ad",
  },
  empty: {
    textAlign: "center",
    padding: "35px 15px",
    color: "#858c98",
  },
  emptyIcon: {
    fontSize: 35,
    marginBottom: 12,
  },
  emptyDescription: {
    fontSize: 13,
    lineHeight: 1.5,
  },
  error: {
    margin: 16,
    padding: 13,
    background: "#fff0f0",
    color: "#b42318",
    borderRadius: 9,
    fontSize: 13,
  },
  loading: {
    padding: 25,
    color: "#737b87",
  },
};
