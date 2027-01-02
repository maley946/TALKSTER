"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import BottomNav from "../BottomNav";

const MY_ACCOUNT_ID = "5769342f-ee61-43b0-bcd7-3af2da8ed96f";

export default function FollowPage() {
  const [me, setMe] = useState<any>(null);
  const [people, setPeople] = useState<any[]>([]);
  const [following, setFollowing] = useState<string[]>([]);
  const [tab, setTab] = useState("For you");
  const [search, setSearch] = useState("");
  const [coords, setCoords] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [busyFollowId, setBusyFollowId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [locationError, setLocationError] = useState("");

  async function loadPeople(nearby = false, position: any = null) {
    setLoading(true);
    setError("");

    const { data: auth, error: authError } =
      await supabase.auth.getUser();

    const user = auth?.user;

    if (authError || !user) {
      setError("Please log in to discover people.");
      setLoading(false);
      return;
    }

    setMe(user);

    const { data: followData, error: followError } = await supabase
      .from("follows")
      .select("following_id")
      .eq("follower_id", user.id);

    if (followError) {
      setError("Could not load your following list. Please try again.");
      setLoading(false);
      return;
    }

    setFollowing(
      (followData || []).map((item: any) => item.following_id)
    );

    const { data, error: discoverError } = await supabase.rpc(
      "discover_profiles",
      {
        p_lat: position ? position.lat : null,
        p_lng: position ? position.lng : null,
        p_nearby_only: nearby,
        p_radius_km: 25,
      }
    );

    if (discoverError) {
      setError(discoverError.message);
      setPeople([]);
      setLoading(false);
      return;
    }

    const results = (data || [])
      .map((item: any) => {
        const profile = item.profile || {};

        return {
          ...profile,
          id: String(profile.id || ""),
          distance_label: item.distance_label,
        };
      })
      .filter(
        (person: any) =>
          person.id &&
          person.id !== user.id &&
          person.id !== MY_ACCOUNT_ID
      );

    setPeople(results);
    setLoading(false);
  }

  useEffect(() => {
    loadPeople(false, null);
  }, []);

  function openNearby() {
    setTab("Nearby");
    setLocationError("");

    if (coords) {
      loadPeople(true, coords);
      return;
    }

    if (!navigator.geolocation) {
      setLocationError("Location is not supported on this device.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const current = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        setCoords(current);
        loadPeople(true, current);
      },
      () => {
        setLocationError(
          "Location permission was not granted. You can still discover people in For you."
        );
        setLoading(false);
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      }
    );
  }

  function changeTab(nextTab: string) {
    if (nextTab === "Nearby") {
      openNearby();
      return;
    }

    setTab(nextTab);

    if (nextTab === "For you") {
      loadPeople(false, null);
    }
  }

  async function toggleFollow(id: string) {
    if (!me || busyFollowId || id === me.id || id === MY_ACCOUNT_ID) {
      return;
    }

    setBusyFollowId(id);

    const alreadyFollowing = following.includes(id);

    if (alreadyFollowing) {
      const { error: deleteError } = await supabase
        .from("follows")
        .delete()
        .eq("follower_id", me.id)
        .eq("following_id", id);

      if (deleteError) {
        alert("Could not unfollow this person. Please try again.");
      } else {
        setFollowing((current) =>
          current.filter((item) => item !== id)
        );
      }
    } else {
      const { error: insertError } = await supabase
        .from("follows")
        .insert({
          follower_id: me.id,
          following_id: id,
        });

      if (insertError) {
        alert("Could not follow this person. Please try again.");
      } else {
        setFollowing((current) => [...current, id]);
      }
    }

    setBusyFollowId(null);
  }

  const filteredPeople = people.filter((person: any) => {
    if (
      !person.id ||
      person.id === MY_ACCOUNT_ID ||
      (me && person.id === me.id)
    ) {
      return false;
    }

    const term = search.trim().toLowerCase();

    if (!term) return true;

    const name = person.name || person.full_name || "";
    const username = person.username || "";
    const bio = person.bio || "";
    const interests = person.interests || "";

    return `${name} ${username} ${bio} ${interests}`
      .toLowerCase()
      .includes(term);
  });

  const mapSrc = coords
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${coords.lng - 0.08}%2C${coords.lat - 0.08}%2C${coords.lng + 0.08}%2C${coords.lat + 0.08}&layer=mapnik`
    : null;

  const styles: any = {
    page: {
      minHeight: "100vh",
      background: "#f7f8fa",
      color: "#20242c",
      padding: "22px 18px 110px",
      fontFamily: "Arial, sans-serif",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 22,
    },
    heading: {
      fontSize: 27,
      fontWeight: 800,
      letterSpacing: "-0.8px",
      margin: 0,
    },
    subtitle: {
      color: "#858b96",
      fontSize: 13,
      marginTop: 5,
    },
    search: {
      width: "100%",
      boxSizing: "border-box",
      border: "1px solid #e7e9ed",
      background: "#fff",
      borderRadius: 13,
      padding: "14px 15px",
      fontSize: 14,
      outline: "none",
      marginBottom: 17,
      color: "#20242c",
    },
    tabs: {
      display: "flex",
      gap: 8,
      overflowX: "auto",
      marginBottom: 19,
      paddingBottom: 2,
    },
    tab: {
      border: "1px solid #e6e8ec",
      background: "#fff",
      color: "#6f7580",
      borderRadius: 10,
      padding: "10px 15px",
      fontSize: 13,
      fontWeight: 700,
      whiteSpace: "nowrap",
      cursor: "pointer",
    },
    activeTab: {
      background: "#20242c",
      color: "#fff",
      borderColor: "#20242c",
    },
    mapCard: {
      background: "#fff",
      border: "1px solid #e9ebef",
      borderRadius: 17,
      padding: 13,
      marginBottom: 25,
    },
    mapTop: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 10,
    },
    mapTitle: {
      fontSize: 14,
      fontWeight: 800,
      margin: 0,
    },
    mapAction: {
      border: 0,
      background: "none",
      color: "#303844",
      fontWeight: 700,
      fontSize: 12,
      cursor: "pointer",
    },
    map: {
      width: "100%",
      height: 115,
      border: 0,
      borderRadius: 11,
      display: "block",
    },
    mapPlaceholder: {
      height: 95,
      borderRadius: 11,
      background: "#f0f2f5",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      color: "#737b87",
      fontSize: 12,
      gap: 7,
    },
    privacy: {
      fontSize: 11,
      color: "#9298a2",
      margin: "9px 2px 0",
    },
    sectionTitle: {
      fontSize: 17,
      fontWeight: 800,
      margin: "0 0 5px",
      letterSpacing: "-0.3px",
    },
    sectionSubtitle: {
      color: "#9298a2",
      fontSize: 12,
      margin: "0 0 14px",
    },
    person: {
      display: "flex",
      alignItems: "center",
      gap: 12,
      background: "#fff",
      border: "1px solid #eceef1",
      borderRadius: 15,
      padding: 12,
      marginBottom: 10,
    },
    avatar: {
      width: 49,
      height: 49,
      borderRadius: "50%",
      objectFit: "cover",
      flexShrink: 0,
      background: "#e7e9ed",
    },
    fallbackAvatar: {
      width: 49,
      height: 49,
      borderRadius: "50%",
      flexShrink: 0,
      background: "#303844",
      color: "#fff",
      display: "grid",
      placeItems: "center",
      fontSize: 19,
      fontWeight: 800,
    },
    personInfo: {
      flex: 1,
      minWidth: 0,
      textDecoration: "none",
      color: "inherit",
    },
    personName: {
      fontSize: 14,
      fontWeight: 800,
      marginBottom: 4,
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
    personMeta: {
      color: "#9298a2",
      fontSize: 12,
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
    followButton: {
      border: "1px solid #20242c",
      background: "#20242c",
      color: "#fff",
      borderRadius: 9,
      padding: "9px 13px",
      minWidth: 83,
      fontSize: 12,
      fontWeight: 800,
      cursor: "pointer",
      flexShrink: 0,
    },
    followingButton: {
      border: "1px solid #e1e4e8",
      background: "#fff",
      color: "#343a44",
    },
    message: {
      background: "#fff",
      border: "1px solid #eceef1",
      borderRadius: 14,
      padding: 20,
      color: "#777f8b",
      fontSize: 13,
      lineHeight: 1.6,
    },
  };

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div>
          <h1 style={styles.heading}>Follow</h1>
          <div style={styles.subtitle}>
            Find people and build your circle.
          </div>
        </div>

        <div style={{ color: "#737b87" }}>
          <svg
            width="25"
            height="25"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
        </div>
      </header>

      <input
        style={styles.search}
        type="search"
        placeholder="Search people, interests..."
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      <div style={styles.tabs}>
        {["For you", "Nearby", "Groups"].map((item) => (
          <button
            key={item}
            onClick={() => changeTab(item)}
            style={{
              ...styles.tab,
              ...(tab === item ? styles.activeTab : {}),
            }}
          >
            {item}
          </button>
        ))}
      </div>

      <section style={styles.mapCard}>
        <div style={styles.mapTop}>
          <h2 style={styles.mapTitle}>People around you</h2>
          <button style={styles.mapAction} onClick={openNearby}>
            Explore nearby
          </button>
        </div>

        {mapSrc ? (
          <iframe
            title="Approximate nearby area map"
            src={mapSrc}
            style={styles.map}
            loading="lazy"
          />
        ) : (
          <button
            onClick={openNearby}
            style={{
              ...styles.mapPlaceholder,
              width: "100%",
              border: 0,
              cursor: "pointer",
            }}
          >
            <span>Explore your nearby area</span>
            <strong style={{ color: "#303844" }}>
              Enable location
            </strong>
          </button>
        )}

        <p style={styles.privacy}>
          Approximate area only. Other users' exact locations are never shown.
        </p>

        {locationError && (
          <p style={{ color: "#a34b4b", fontSize: 12, margin: "9px 2px 0" }}>
            {locationError}
          </p>
        )}
      </section>

      {tab === "Groups" ? (
        <section>
          <h2 style={styles.sectionTitle}>Groups</h2>
          <p style={styles.sectionSubtitle}>
            Find communities around your interests.
          </p>
          <div style={styles.message}>
            Groups are not available yet. We'll add this when the groups
            feature and database are ready.
          </div>
        </section>
      ) : (
        <section>
          <h2 style={styles.sectionTitle}>
            {tab === "Nearby" ? "People nearby" : "People you may like"}
          </h2>

          <p style={styles.sectionSubtitle}>
            {tab === "Nearby"
              ? "People who have chosen to appear in nearby discovery."
              : "Discover new people and choose who to follow."}
          </p>

          {loading && (
            <div style={styles.message}>Loading people...</div>
          )}

          {!loading && error && (
            <div style={styles.message}>{error}</div>
          )}

          {!loading && !error && filteredPeople.length === 0 && (
            <div style={styles.message}>
              {search
                ? "No people match your search."
                : tab === "Nearby"
                ? "No nearby profiles are available yet."
                : "No profiles found yet. Check back later."}
            </div>
          )}

          {!loading &&
            !error &&
            filteredPeople.map((person: any) => {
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

              const detail =
                tab === "Nearby"
                  ? person.distance_label || "Nearby"
                  : person.interests || person.bio || "TALK STER member";

              const isFollowing = following.includes(person.id);
              const isBusy = busyFollowId === person.id;

              return (
                <div key={person.id} style={styles.person}>
                  <Link
                    href={`/profile/${encodeURIComponent(person.id)}`}
                    style={{ textDecoration: "none" }}
                  >
                    {photo ? (
                      <img src={photo} alt={name} style={styles.avatar} />
                    ) : (
                      <div style={styles.fallbackAvatar}>
                        {name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </Link>

                  <Link
                    href={`/profile/${encodeURIComponent(person.id)}`}
                    style={styles.personInfo}
                  >
                    <div style={styles.personName}>{name}</div>
                    <div style={styles.personMeta}>
                      {person.username ? `@${person.username} · ` : ""}
                      {detail}
                    </div>
                  </Link>

                  <button
                    onClick={() => toggleFollow(person.id)}
                    disabled={isBusy}
                    style={{
                      ...styles.followButton,
                      ...(isFollowing ? styles.followingButton : {}),
                      opacity: isBusy ? 0.6 : 1,
                    }}
                  >
                    {isBusy
                      ? "..."
                      : isFollowing
                      ? "Following"
                      : "Follow"}
                  </button>
                </div>
              );
            })}
        </section>
      )}

      <BottomNav />
    </main>
  );
}
