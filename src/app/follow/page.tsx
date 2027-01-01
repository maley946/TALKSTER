"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import BottomNav from "../BottomNav";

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
    const { data: profiles } = await supabase.from("profiles").select("*").neq("id", user?.id || "");
    setPeople(profiles || []);
    if (user) {
      const { data: follows } = await supabase.from("follows").select("following_id").eq("follower_id", user.id);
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

  function distance(p: any) {
    if (!coords || !p.latitude || !p.longitude) return p.location || "Location not set";
    const R = 6371;
    const dLat = ((p.latitude - coords.lat) * Math.PI) / 180;
    const dLng = ((p.longitude - coords.lng) * Math.PI) / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos((coords.lat * Math.PI) / 180) * Math.cos((p.latitude * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
    const km = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
  }

  const shown = tab === "Near You" ? people.filter((p) => p.latitude && p.longitude) : people;
  const mapSrc = coords
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${coords.lng - 0.05}%2C${coords.lat - 0.05}%2C${coords.lng + 0.05}%2C${coords.lat + 0.05}&layer=mapnik&marker=${coords.lat}%2C${coords.lng}`
    : null;

  return (
    <main style={{ minHeight: "100vh", background: "#fff", padding: 20, paddingBottom: 110, fontFamily: "Poppins, sans-serif" }}>
      <h1 style={{ fontSize: 28, margin: "6px 0 16px" }}>Follow</h1>

      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {["👥 People", "📍 Near You", "👥 Groups"].map((t) => {
          const value = t.split(" ").slice(1).join(" ");
          return (
            <button key={t} onClick={() => setTab(value)}
              style={{ padding: "8px 14px", borderRadius: 999, border: "1px solid #eee", fontWeight: 600, fontSize: 13,
                background: tab === value ? "#fdf4ff" : "#fff", color: tab === value ? "#a855f7" : "#666" }}>
              {t}
            </button>
          );
        })}
      </div>

      {mapSrc ? (
        <iframe src={mapSrc} style={{ width: "100%", height: 220, border: 0, borderRadius: 20 }} />
      ) : (
        <div style={{ background: "#f8fafc", borderRadius: 20, padding: 20, color: "#666" }}>Allow location to see the map near you.</div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "20px 0 10px" }}>
        <b>{tab === "Groups" ? "Groups" : `${shown.length} people nearby`}</b>
        <span style={{ color: "#666" }}>👥 ☰ +</span>
      </div>

      {loading && <p>Loading...</p>}
      {!loading && tab === "Groups" && <p>No groups yet.</p>}
      {!loading && tab !== "Groups" && shown.length === 0 && <p>No people found yet.</p>}

      {tab !== "Groups" && shown.map((p) => {
        const name = p.name || p.full_name || p.username || "User";
        const photo = p.avatar_url || p.photo_url || p.profile_pic || "";
        const interest = p.interests || p.bio || "";
        const isFollowing = following.includes(p.id);
        return (
          <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0" }}>
            {photo ? (
              <img src={photo} alt={name} style={{ width: 52, height: 52, borderRadius: "50%", objectFit: "cover" }} />
            ) : (
              <div style={{ width: 52, height: 52, borderRadius: "50%", background: "linear-gradient(135deg,#fda4af,#c084fc)", color: "#fff", display: "grid", placeItems: "center", fontWeight: 800, fontSize: 20 }}>{name[0]}</div>
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700 }}>{name}{p.age ? `, ${p.age}` : ""}</div>
              <div style={{ color: "#888", fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {distance(p)}{interest ? ` • ${interest}` : ""}
              </div>
            </div>
            <button onClick={() => toggleFollow(p.id)}
              style={{ minWidth: 104, padding: "10px 16px", borderRadius: 999, fontWeight: 700, fontSize: 14,
                border: isFollowing ? "1px solid #e879f9" : "none",
                background: isFollowing ? "#fff" : "linear-gradient(90deg,#f43f5e,#d946ef)",
                color: isFollowing ? "#d946ef" : "#fff" }}>
              {isFollowing ? "✓ Followed" : "Follow"}
            </button>
          </div>
        );
      })}
      <BottomNav />
    </main>
  );
}
