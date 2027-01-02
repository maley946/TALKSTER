"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import type { User } from "@supabase/supabase-js";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import BottomNav from "../BottomNav";

type Person = {
  id: string;
  name?: string;
  full_name?: string;
  username?: string;
  bio?: string;
  avatar_url?: string;
  photo_url?: string;
  profile_pic?: string;
};

type LocationCoords = {
  latitude: number;
  longitude: number;
};

export default function FollowPage() {
  const [me, setMe] = useState<User | null>(null);
  const [people, setPeople] = useState<Person[]>([]);
  const [following, setFollowing] = useState<string[]>([]);
  const [tab, setTab] = useState("For you");
  const [search, setSearch] = useState("");
  const [coords, setCoords] = useState<LocationCoords | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyFollowId, setBusyFollowId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [locationError, setLocationError] = useState("");

  useEffect(() => {
    void loadPeople();
    // Initial discovery load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadPeople(
    nearby = false,
    position: LocationCoords | null = null
  ) {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        setMe(null);
        setPeople([]);
        setFollowing([]);
        setError("Please log in to discover people.");
        return;
      }

      setMe(user);

      const { data: followData, error: followError } = await supabase
        .from("follows")
        .select("following_id")
        .eq("follower_id", user.id);

      if (followError) throw followError;

      setFollowing(
        (followData || []).map((item) => String(item.following_id))
      );

      const { data, error: discoverError } = await supabase.rpc(
        "discover_profiles",
        {
          p_lat: position?.latitude ?? null,
          p_lng: position?.longitude ?? null,
          p_nearby_only: nearby,
          p_radius_km: 100,
        }
      );

      if (discoverError) throw discoverError;

      const formattedPeople: Person[] = (data || [])
        .map((item: any) => item.profile || item)
        .filter(
          (person: any) =>
            person && person.id && person.id !== user.id
        );

      setPeople(formattedPeople);
    } catch (err: unknown) {
      console.error("Discover error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load people."
      );
    } finally {
      setLoading(false);
    }
  }

  function findNearby() {
    if (!navigator.geolocation) {
      setLocationError("Location is not supported on this device.");
      return;
    }

    setLocationError("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const location: LocationCoords = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };

        setCoords(location);
        setTab("Nearby");
        await loadPeople(true, location);
      },
      () => {
        setLocationError(
          "Location permission was not granted. You can still discover people."
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      }
    );
  }

  async function toggleFollow(personId: string) {
    if (!me || busyFollowId) return;

    setBusyFollowId(personId);

    const alreadyFollowing = following.includes(personId);

    try {
      if (alreadyFollowing) {
        const { error: deleteError } = await supabase
          .from("follows")
          .delete()
          .eq("follower_id", me.id)
          .eq("following_id", personId);

        if (deleteError) throw deleteError;

        setFollowing((current) =>
          current.filter((id) => id !== personId)
        );
      } else {
        const { error: insertError } = await supabase
          .from("follows")
          .insert({
            follower_id: me.id,
            following_id: personId,
          });

        if (insertError) throw insertError;

        setFollowing((current) => [...current, personId]);
      }
    } catch (err: unknown) {
      console.error("Follow error:", err);

      alert(
        err instanceof Error
          ? err.message
          : "Unable to update follow."
      );
    } finally {
      setBusyFollowId(null);
    }
  }

  const filteredPeople = people.filter((person) => {
    const name = String(
      person.name || person.full_name || ""
    ).toLowerCase();

    const username = String(person.username || "").toLowerCase();
    const searchTerm = search.toLowerCase();

    const matchesSearch =
      name.includes(searchTerm) ||
      username.includes(searchTerm);

    if (tab === "Groups") return false;

    return matchesSearch;
  });

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div>
          <h1 style={styles.heading}>Discover</h1>
          <p style={styles.subtitle}>
            Find people and build your community.
          </p>
        </div>
      </header>

      <div style={styles.searchBox}>
        <span style={styles.searchIcon}>⌕</span>

        <input
          type="text"
          placeholder="Search people..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.searchInput}
        />
      </div>

      <div style={styles.tabs}>
        {["For you", "Nearby", "Groups"].map((item) => (
          <button
            key={item}
            onClick={() => {
              if (item === "Nearby") {
                findNearby();
              } else {
                setTab(item);
              }
            }}
            style={{
              ...styles.tab,
              ...(tab === item ? styles.activeTab : {}),
            }}
          >
            {item}
          </button>
        ))}
      </div>

      {tab === "Nearby" && (
        <section style={styles.mapSection}>
          <div style={styles.mapHeader}>
            <div>
              <h2 style={styles.sectionTitle}>
                People around you
              </h2>

              <p style={styles.mapSubtitle}>
                Discover people in your area.
              </p>
            </div>

            <button
              style={styles.locationButton}
              onClick={findNearby}
            >
              Refresh
            </button>
          </div>

          {coords ? (
            <iframe
              title="Nearby map"
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${
                coords.longitude - 0.04
              }%2C${coords.latitude - 0.04}%2C${
                coords.longitude + 0.04
              }%2C${coords.latitude + 0.04}&layer=mapnik`}
              style={styles.map}
              loading="lazy"
            />
          ) : (
            <div style={styles.mapPlaceholder}>
              <span style={{ fontSize: 28 }}>⌖</span>

              <p>
                Enable location to explore nearby people.
              </p>

              <button
                style={styles.locationButton}
                onClick={findNearby}
              >
                Use my location
              </button>
            </div>
          )}

          {locationError && (
            <p style={styles.error}>{locationError}</p>
          )}
        </section>
      )}

      {tab === "Groups" ? (
        <div style={styles.empty}>
          <div style={styles.emptyIcon}>◎</div>
          <h3>Groups are coming soon</h3>
          <p>Community discovery will appear here.</p>
        </div>
      ) : (
        <section style={styles.peopleSection}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>
              {tab === "Nearby"
                ? "Nearby people"
                : "People you may know"}
            </h2>

            <span style={styles.count}>
              {filteredPeople.length}
            </span>
          </div>

          {loading ? (
            <div style={styles.empty}>
              Finding people...
            </div>
          ) : error ? (
            <div style={styles.empty}>
              <p style={styles.error}>{error}</p>

              <button
                style={styles.locationButton}
                onClick={() => void loadPeople()}
              >
                Try again
              </button>
            </div>
          ) : filteredPeople.length === 0 ? (
            <div style={styles.empty}>
              <div style={styles.emptyIcon}>⌕</div>
              <h3>No people found</h3>
              <p>
                Try another search or check again later.
              </p>
            </div>
          ) : (
            <div style={styles.peopleList}>
              {filteredPeople.map((person) => {
                const name =
                  person.name ||
                  person.full_name ||
                  person.username ||
                  "User";

                const username = person.username || "user";

                const avatar =
                  person.avatar_url ||
                  person.photo_url ||
                  person.profile_pic ||
                  "";

                const isFollowing = following.includes(person.id);

                return (
                  <div
                    key={person.id}
                    style={styles.person}
                  >
                    <Link
                      href={`/profile/${person.id}`}
                      style={styles.personLink}
                    >
                      {avatar ? (
                        <img
                          src={avatar}
                          alt={name}
                          style={styles.avatar}
                        />
                      ) : (
                        <div style={styles.avatarFallback}>
                          {name.charAt(0).toUpperCase()}
                        </div>
                      )}

                      <div style={styles.personInfo}>
                        <strong style={styles.personName}>
                          {name}
                        </strong>

                        <span style={styles.username}>
                          @{username}
                        </span>

                        {person.bio ? (
                          <span style={styles.bio}>
                            {person.bio}
                          </span>
                        ) : null}
                      </div>
                    </Link>

                    <button
                      onClick={() => void toggleFollow(person.id)}
                      disabled={busyFollowId === person.id}
                      style={{
                        ...styles.followButton,
                        ...(isFollowing
                          ? styles.followingButton
                          : {}),
                      }}
                    >
                      {busyFollowId === person.id
                        ? "..."
                        : isFollowing
                        ? "Following"
                        : "Follow"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      <BottomNav />
    </main>
  );
}

const styles: Record<string, CSSProperties> = {
  page: {
    minHeight: "100vh",
    background: "#f7f8fa",
    color: "#17191d",
    padding: "22px 16px 100px",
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
    margin: 0,
    letterSpacing: "-0.8px",
  },

  subtitle: {
    color: "#858a94",
    fontSize: 13,
    marginTop: 6,
  },

  searchBox: {
    display: "flex",
    alignItems: "center",
    background: "#fff",
    border: "1px solid #e8e9ed",
    borderRadius: 13,
    padding: "0 14px",
    height: 48,
    marginBottom: 18,
  },

  searchIcon: {
    fontSize: 25,
    color: "#8b9099",
    marginRight: 9,
  },

  searchInput: {
    border: "none",
    outline: "none",
    width: "100%",
    fontSize: 14,
    background: "transparent",
    color: "#17191d",
  },

  tabs: {
    display: "flex",
    gap: 9,
    marginBottom: 24,
  },

  tab: {
    border: "1px solid #e6e8ec",
    background: "#fff",
    color: "#777d87",
    borderRadius: 20,
    padding: "9px 17px",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
  },

  activeTab: {
    background: "#17191d",
    borderColor: "#17191d",
    color: "#fff",
  },

  mapSection: {
    marginBottom: 25,
  },

  mapHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: 750,
    margin: 0,
  },

  mapSubtitle: {
    fontSize: 12,
    color: "#9297a0",
    marginTop: 5,
  },

  map: {
    width: "100%",
    height: 190,
    border: "none",
    borderRadius: 15,
  },

  mapPlaceholder: {
    height: 150,
    borderRadius: 15,
    background: "#e9edf1",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    color: "#777d87",
    fontSize: 12,
    gap: 5,
  },

  locationButton: {
    border: "none",
    background: "#17191d",
    color: "#fff",
    padding: "9px 14px",
    borderRadius: 9,
    fontSize: 12,
    fontWeight: 600,
    cursor: "pointer",
  },

  peopleSection: {
    marginTop: 8,
  },

  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 13,
  },

  count: {
    fontSize: 12,
    color: "#8c929c",
  },

  peopleList: {
    display: "flex",
    flexDirection: "column",
    gap: 4,
  },

  person: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    background: "#fff",
    padding: "13px 11px",
    borderRadius: 13,
    marginBottom: 7,
    border: "1px solid #eff0f2",
  },

  personLink: {
    display: "flex",
    alignItems: "center",
    gap: 11,
    flex: 1,
    minWidth: 0,
    textDecoration: "none",
    color: "inherit",
  },

  avatar: {
    width: 47,
    height: 47,
    borderRadius: "50%",
    objectFit: "cover",
    background: "#e5e7eb",
    flexShrink: 0,
  },

  avatarFallback: {
    width: 47,
    height: 47,
    borderRadius: "50%",
    background: "#e9ebef",
    color: "#555b65",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 18,
    fontWeight: 700,
    flexShrink: 0,
  },

  personInfo: {
    display: "flex",
    flexDirection: "column",
    minWidth: 0,
    gap: 3,
  },

  personName: {
    fontSize: 13,
    fontWeight: 700,
  },

  username: {
    color: "#858b95",
    fontSize: 11,
  },

  bio: {
    color: "#777d87",
    fontSize: 11,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    maxWidth: 170,
  },

  followButton: {
    border: "none",
    background: "#17191d",
    color: "#fff",
    borderRadius: 9,
    padding: "9px 14px",
    fontSize: 12,
    fontWeight: 650,
    cursor: "pointer",
    minWidth: 82,
  },

  followingButton: {
    background: "#eef0f3",
    color: "#333943",
  },

  empty: {
    textAlign: "center",
    padding: "45px 15px",
    color: "#858b95",
    fontSize: 13,
  },

  emptyIcon: {
    fontSize: 35,
    marginBottom: 8,
    color: "#a0a5ae",
  },

  error: {
    color: "#c0392b",
    fontSize: 12,
  },
};
