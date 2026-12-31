"use client";
import Link from "next/link";
import Link from "next/link";
export default function Home() {
  return (
    <main className="welcome">
      <header className="topbar">
        <Link href="/" className="brand">
          <span className="brand-icon">T</span>
          TALKSTER
        </Link>

        <Link href="/login" className="login-link">
          Log in
        </Link>
      </header>

      <section className="hero">
        <div className="eyebrow">
          <span className="live-dot" />
          A NEW WAY TO CONNECT
        </div>

        <h1>
          Your voice.
          <br />
          Your world.
          <br />
          <span>Your conversation.</span>
        </h1>

        <p className="description">
          Find your people, share your perspective,
          and discover conversations worth having.
          Your next connection starts here.
        </p>

        <div className="actions">
          <Link href="/signup" className="primary-button">
            Create your account <span>↗</span>
          </Link>

          <Link href="/login" className="secondary-button">
            I already have an account
          </Link>
        </div>

        <div className="bottom-note">
          <span>01</span>
          <span>PEOPLE FIRST. CONVERSATIONS ALWAYS.</span>
        </div>
      </section>

      <footer>
        <span>© 2026 TALKSTER</span>
        <span>CONNECT. TALK. SHARE.</span>
      </footer>

      <style jsx global>{`
        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          background: #090b10;
          color: #fff;
          font-family: Arial, Helvetica, sans-serif;
        }

        .welcome {
          min-height: 100vh;
          padding: 0 7%;
          display: flex;
          flex-direction: column;
          background:
            radial-gradient(
              ellipse at 75% 45%,
              rgba(37, 99, 235, 0.16),
              transparent 48%
            ),
            #090b10;
        }

        .topbar {
          height: 90px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #242833;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 11px;
          color: white;
          text-decoration: none;
          font-size: 19px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .brand-icon {
          width: 34px;
          height: 34px;
          display: grid;
          place-items: center;
          border-radius: 11px;
          background: #2563eb;
          font-size: 21px;
        }

        .login-link {
          color: #d5d9e2;
          text-decoration: none;
          font-size: 14px;
          font-weight: 600;
        }

        .hero {
          width: 100%;
          max-width: 850px;
          margin: auto;
          padding: 75px 0;
        }

        .eyebrow {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #91a5cb;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2px;
          margin-bottom: 30px;
        }

        .live-dot {
          width: 7px;
          height: 7px;
          background: #3981ff;
          border-radius: 50%;
        }

        h1 {
          margin: 0;
          font-size: clamp(48px, 8vw, 88px);
          line-height: 1.04;
          letter-spacing: -5px;
          font-weight: 800;
        }

        h1 span {
          color: #4786ff;
        }

        .description {
          max-width: 480px;
          margin: 27px 0 34px;
          color: #a5adbd;
          font-size: 17px;
          line-height: 1.8;
        }

        .actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 20px;
        }

        .primary-button {
          display: inline-flex;
          align-items: center;
          gap: 24px;
          padding: 17px 21px;
          background: #2563eb;
          color: white;
          border-radius: 8px;
          text-decoration: none;
          font-size: 14px;
          font-weight: 700;
        }

        .primary-button span {
          font-size: 19px;
        }

        .secondary-button {
          color: #d2d8e4;
          text-decoration: none;
          font-size: 13px;
        }

        .bottom-note {
          display: flex;
          gap: 15px;
          align-items: center;
          margin-top: 75px;
          color: #69758a;
          font-size: 10px;
          letter-spacing: 1.5px;
        }

        .bottom-note span:first-child {
          color: #4786ff;
          font-weight: 800;
        }

        footer {
          min-height: 65px;
          border-top: 1px solid #242833;
          display: flex;
          justify-content: space-between;
          align-items: center;
          color: #69758a;
          font-size: 10px;
          letter-spacing: 1.2px;
        }

        @media (max-width: 600px) {
          .welcome {
            padding: 0 23px;
          }

          .topbar {
            height: 72px;
          }

          .hero {
            padding: 65px 0;
          }

          h1 {
            font-size: 51px;
            letter-spacing: -2.8px;
          }

          .description {
            font-size: 15px;
          }

          .actions {
            align-items: stretch;
            flex-direction: column;
          }

          .primary-button {
            justify-content: space-between;
          }

          .secondary-button {
            padding: 10px 0;
          }

          .bottom-note {
            margin-top: 55px;
            font-size: 8px;
          }

          footer {
            font-size: 8px;
          }
        }
      `}</style>
    </main>
  );
}
