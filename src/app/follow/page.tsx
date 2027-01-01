"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export default function FollowPage() {
  const [me, setMe] = useState<any>(null);
  const [people, setPeople] = useState<any[]>([]);
  const [following, setFollowing] = useState<string[]>([]);
  const [tab, setTab] = useState("People");
  const [coords, setCoords] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
    navigator.geolocation?.getCurrentPosition(
      (pos) => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setCoords(null)
    );
  }, []);

  async function load() {
    const { data: auth } = await supabase.auth.getUser();
    const user = auth?.user;
    setMe(user);

    const { data: profiles } = await supabase
      .from("profiles")
      .select("*")
      .neq("id", user?.id || "");

    setPeople(profiles || []);

    if (user) {
      const { data: follows } = await supabase
        .from("follows")
        .select("following_id")
        .eq("follower_id", user.id);
      setFollowing((follows || []).map((f: any) => f.following_id));
    }
    setLoading(false);
  }

  async function toggleFollow(id: string) {
    if (!me) return alert("Login first");
    if (following.includes(id)) {
      await supabase.from("follows").delete().eq("follower_id", me.id).eq("following_id", id);
      setFollowing(following.filter((x) => x !== id));
    } else {
      await supabase.from("follows").insert({ follower_id: me.id, following_id: id });
      setFollowing([...following, id]);
    }
  }

  const shown = tab === "Near You"
    ? people.filter((p) => p.latitude && p.longitude)
    : people;

  const mapSrc = coords
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${coords.lng - 0.05}%2C${coords.lat - 0.05}%2C${coords.lng + 0.05}%2C${coords.lat + 0.05}&layer=mapnik&marker=${coords.lat}%2C${coords.lng}`
    : null;

  return (
    <main style={{ minHeight: "100vh", background: "#fff7ed", padding: 20, paddingBottom: 100, fontFamily: "sans-serif" }}>
      <h1 style={{ fontSize: 32, margin: "10px 0 20px" }}>Follow</h1>

      <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        {["People", "Near You", "Groups"].map((t) => (
          <button key={t} onClick={() => setTab(t)}
            style={{ flex: 1, padding: 12, borderRadius: 999, border: "none", fontWeight: 700,
              background: tab === t ? "#f97316" : "#fff", color: tab === t ? "#fff" : "#111" }}>
            {t}
          </button>
        ))}
      </div>

      {mapSrc ? (
        <iframe src={mapSrc} style={{ width: "100%", height: 260, border: 0, borderRadius: 24 }} />
      ) : (
        <div style={{ background: "#fff", borderRadius: 24, padding: 20 }}>
          Allow location to see the map near you.
        </div>
      )}

      <h2 style={{ margin: "24px 0 14px" }}>
        {tab === "Groups" ? "Groups" : `${shown.length} people ${tab === "Near You" ? "nearby" : ""}`}
      </h2>

      {loading && <p>Loading...</p>}
      {!loading && tab === "Groups" && <p>No groups yet.</p>}
      {!loading && tab !== "Groups" && shown.length === 0 && <p>No people found yet.</p>}

      {tab !== "Groups" && shown.map((p) => {
        const name = p.name || p.full_name || p.username || "User";
        const photo = p.avatar_url || p.photo_url || p.profile_pic || "";
        const isFollowing = following.includes(p.id);
        return (
          <div key={p.id} style={{ background: "#fff", borderRadius: 20, padding: 14, marginBottom: 12, display: "flex", alignItems: "center", gap: 14 }}>
            {photo ? (
              <img src={photo} alt={name} style={{ width: 58, height: 58, borderRadius: "50%", objectFit: "cover" }} />
            ) : (
              <div style={{ width: 58, height: 58, borderRadius: "50%", background: "#fed7aa", display: "grid", placeItems: "center", fontWeight: 800 }}>
                {name[0]}
              </div>
            )}
            <div style={{ flex: 1 }}>
              <b>{name}{p.age ? `, ${p.age}` : ""}</b>
              <div style={{ color: "#666", fontSize: 14 }}>{p.location || "Location not set"}</div>
            </div>
            <button onClick={() => toggleFollow(p.id)}
              style={{ padding: "10px 18px", borderRadius: 999, border: "none", fontWeight: 700,
                background: isFollowing ? "#e5e7eb" : "#f97316", color: isFollowing ? "#111" : "#fff" }}>
              {isFollowing ? "Followed" : "Follow"}
            </button>
          </div>
        );
      })}
    </main>
  );
}
