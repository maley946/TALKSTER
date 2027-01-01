
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";
import BottomNav from "./BottomNav";

export default function HomePage() {
  const router = useRouter();

  const [people, setPeople] = useState<any[]>([]);
  const [index, setIndex] = useState(0);
  const [me, setMe] = useState<any>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    let active = true;
    let redirecting = false;

    async function load() {
      try {
        const { data: auth, error } = await supabase.auth.getUser();

        if (error || !auth?.user) {
          redirecting = true;
          router.replace("/auth");
          return;
        }

        if (!active) return;

        setMe(auth.user);

        const { data, error: profileError } = await supabase
          .from("profiles")
          .select("*");

        if (profileError) throw profileError;

        if (!active) return;

        setPeople(data || []);
      } catch (error) {
        console.error("TALK STER loading error:", error);
      } finally {
        if (active && !redirecting) {
          setCheckingAuth(false);
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [router]);

  if (checkingAuth) {
    return (
      <main
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#fff",
          fontFamily: "Arial, sans-serif",
          color: "#14243a",
          fontWeight: 700,
        }}
      >
        TALK STER...
      </main>
    );
  }

  const others = people.filter((p) => p.id !== me?.id);
  const current = others[index];
  const match = others[index + 1];

  const nameOf = (p: any) =>
    p?.name || p?.full_name || p?.username || "User";

  const photoOf = (p: any) =>
    p?.avatar_url || p?.photo_url || p?.profile_pic || "";

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "linear-gradient(180deg,#fff1f2,#fdf4ff)",
        padding: 20,
        paddingBottom: 110,
        fontFamily: "Poppins, sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: "50%",
              background: "linear-gradient(135deg,#f43f5e,#a855f7)",
              color: "#fff",
              display: "grid",
              placeItems: "center",
              fontWeight: 800,
            }}
          >
            {me?.email?.[0]?.toUpperCase() || "T"}
          </div>
          <span style={{ fontSize: 14 }}>Good evening</span>
        </div>

        <div style={{ fontSize: 20 }}>🔔 💬</div>
      </div>

      <h1 style={{ fontSize: 32, margin: "18px 0 2px" }}>
        Discover
      </h1>

      <p style={{ color: "#666", margin: "0 0 18px" }}>
        Near you
      </p>

      <div
        style={{
          display: "flex",
          gap: 16,
          overflowX: "auto",
          paddingBottom: 8,
        }}
      >
        {others.map((p) => (
          <Link
            key={p.id}
            href="/follow"
            style={{
              textAlign: "center",
              minWidth: 68,
              color: "#111",
              textDecoration: "none",
            }}
          >
            {photoOf(p) ? (
              <img
                src={photoOf(p)}
                alt={nameOf(p)}
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "3px solid #e879f9",
                }}
              />
            ) : (
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg,#fda4af,#c084fc)",
                  color: "#fff",
                  display: "grid",
                  placeItems: "center",
                  fontWeight: 800,
                  fontSize: 22,
                  border: "3px solid #e879f9",
                }}
              >
                {nameOf(p)[0]}
              </div>
            )}

            <div style={{ fontSize: 13, marginTop: 5 }}>
              {nameOf(p)}
            </div>
          </Link>
        ))}
      </div>

      {current ? (
        <div
          style={{
            marginTop: 18,
            borderRadius: 28,
            overflow: "hidden",
            background: "#111",
            position: "relative",
            height: 430,
            boxShadow: "0 20px 40px rgba(168,85,247,.25)",
          }}
        >
          {photoOf(current) ? (
            <img
              src={photoOf(current)}
              alt={nameOf(current)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          ) : (
            <div
              style={{
                width: "100%",
                height: "100%",
                background: "linear-gradient(160deg,#312e81,#db2777,#fb923c)",
                display: "grid",
                placeItems: "center",
                color: "#fff",
                fontSize: 90,
                fontWeight: 800,
              }}
            >
              {nameOf(current)[0]}
            </div>
          )}

          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              padding: 22,
              color: "#fff",
              background: "linear-gradient(transparent,rgba(0,0,0,.75))",
            }}
          >
            <h2 style={{ margin: 0, fontSize: 28 }}>
              {nameOf(current)}
              {current.age ? `, ${current.age}` : ""}
            </h2>

            <p style={{ margin: "4px 0" }}>
              {current.location || "Location not set"} • Online
            </p>

            <p style={{ margin: 0, fontSize: 14 }}>
              {current.bio || current.interests || ""}
            </p>
          </div>
        </div>
      ) : (
        <div
          style={{
            marginTop: 18,
            background: "#fff",
            borderRadius: 28,
            padding: 30,
            textAlign: "center",
          }}
        >
          No more people yet.
        </div>
      )}

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 22,
          marginTop: -28,
          position: "relative",
          zIndex: 2,
        }}
      >
        <button
          onClick={() => setIndex(index + 1)}
          style={{
            width: 58,
            height: 58,
            borderRadius: "50%",
            border: "none",
            background: "#fff",
            fontSize: 24,
            boxShadow: "0 8px 20px rgba(0,0,0,.15)",
          }}
        >
          ❤️
        </button>

        <button
          onClick={() => setIndex(index + 1)}
          style={{
            width: 58,
            height: 58,
            borderRadius: "50%",
            border: "none",
            background: "#fff",
            fontSize: 24,
            boxShadow: "0 8px 20px rgba(0,0,0,.15)",
          }}
        >
          ✕
        </button>

        <button
          onClick={() => setIndex(index + 1)}
          style={{
            width: 58,
            height: 58,
            borderRadius: "50%",
            border: "none",
            background: "#fff",
            fontSize: 24,
            boxShadow: "0 8px 20px rgba(0,0,0,.15)",
          }}
        >
          ⭐
        </button>
      </div>

      {match && (
        <div
          style={{
            marginTop: 28,
            background: "#fff",
            borderRadius: 22,
            padding: 18,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <b>Today's Match</b>
            <div style={{ color: "#666", fontSize: 14 }}>
              {nameOf(match)}
              {match.age ? `, ${match.age}` : ""}
            </div>
          </div>

          <Link
            href="/follow"
            style={{
              background: "linear-gradient(90deg,#f43f5e,#a855f7)",
              color: "#fff",
              padding: "10px 18px",
              borderRadius: 999,
              textDecoration: "none",
              fontWeight: 700,
            }}
          >
            View
          </Link>
        </div>
      )}

      <BottomNav />
    </main>
  );
}
