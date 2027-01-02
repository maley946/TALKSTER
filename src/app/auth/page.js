"use client";

import { useState } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";

export default function Auth() {
  const [mode, setMode] = useState("signup");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { username },
          },
        });

        if (error) throw error;

        if (data.user) {
          const { error: profileError } = await supabase
            .from("profiles")
            .upsert({
              id: data.user.id,
              username,
              email,
            });

          if (profileError) throw profileError;
        }

        if (data.session) {
          router.push("/age");
        } else {
          alert("Account created. Please verify your email, then log in.");
          setMode("login");
        }
      } else {
        const { data, error } =
          await supabase.auth.signInWithPassword({
            email,
            password,
          });

        if (error) throw error;

        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", data.user.id)
          .maybeSingle();

        if (profileError) throw profileError;

        if (!profile) {
          const { error: insertError } = await supabase
            .from("profiles")
            .insert({
              id: data.user.id,
              username: email.split("@")[0],
              email,
            });

          if (insertError) throw insertError;
        }

        router.replace("/");
        router.refresh();
      }
    } catch (err) {
      alert(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  const inputStyle = {
    width: "100%",
    padding: "15px 16px",
    border: "1px solid #e5e7eb",
    borderRadius: 9,
    background: "#fafafa",
    fontSize: 15,
    outline: "none",
    boxSizing: "border-box",
    color: "#111827",
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#ffffff",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: 22,
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 380,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: 42,
            fontWeight: 900,
            letterSpacing: "-2px",
            color: "#14243a",
            marginBottom: 10,
          }}
        >
          TALK STER
        </div>

        <p
          style={{
            color: "#737373",
            fontSize: 14,
            marginBottom: 28,
          }}
        >
          {mode === "signup"
            ? "Create your account and join the conversation."
            : "Log in to continue to TALK STER."}
        </p>

        <form
          onSubmit={handleSubmit}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 13,
          }}
        >
          {mode === "signup" && (
            <input
              style={inputStyle}
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              minLength={3}
            />
          )}

          <input
            style={inputStyle}
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <div style={{ position: "relative" }}>
            <input
              style={{ ...inputStyle, paddingRight: 75 }}
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: "absolute",
                right: 13,
                top: "50%",
                transform: "translateY(-50%)",
                border: 0,
                background: "none",
                color: "#14243a",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          {mode === "login" && (
            <div style={{ textAlign: "right" }}>
              <a
                href="/reset-password"
                style={{
                  color: "#2563eb",
                  fontSize: 13,
                  textDecoration: "none",
                  fontWeight: 600,
                }}
              >
                Forgot password?
              </a>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: 15,
              border: 0,
              borderRadius: 9,
              background: "#2563eb",
              color: "#fff",
              fontSize: 16,
              fontWeight: 700,
              cursor: loading ? "wait" : "pointer",
              opacity: loading ? 0.7 : 1,
              marginTop: 5,
            }}
          >
            {loading
              ? "Please wait..."
              : mode === "signup"
              ? "Create account"
              : "Log in"}
          </button>
        </form>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            margin: "25px 0",
            color: "#a3a3a3",
            fontSize: 12,
          }}
        >
          <div style={{ flex: 1, height: 1, background: "#e5e7eb" }} />
          OR
          <div style={{ flex: 1, height: 1, background: "#e5e7eb" }} />
        </div>

        <button
          type="button"
          onClick={() => {
            setMode(mode === "signup" ? "login" : "signup");
            setPassword("");
          }}
          style={{
            background: "transparent",
            border: 0,
            color: "#2563eb",
            fontSize: 14,
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          {mode === "signup"
            ? "Already have an account? Log in"
            : "New to TALK STER? Create an account"}
        </button>

        <p
          style={{
            color: "#a3a3a3",
            fontSize: 11,
            marginTop: 45,
          }}
        >
          By continuing, you agree to our Terms and Privacy Policy.
        </p>
      </div>
    </main>
  );
}
