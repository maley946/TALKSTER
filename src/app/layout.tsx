import { Bell, MessageCircle, Heart, Share2, Bookmark, Home, Search, SquarePlus, Play, User } from "lucide-react";

export default function HomePage() {
  return (
    <main className="app">
      <header className="topbar">
        <div className="logo">Talk<span>ster</span></div>
        <div style={{ display: "flex", gap: 20 }}>
          <Bell />
          <MessageCircle />
        </div>
      </header>

      <section className="stories">
        {["You", "Ada", "Tunde", "Zainab", "Kelechi", "Fatima"].map((name) => (
          <div className="story" key={name}>
            <div className="avatar">{name[0]}</div>
            {name}
          </div>
        ))}
      </section>

      <article className="post">
        <div className="post-head">
          <div className="post-avatar">A</div>
          <div>
            <b>Adaeze</b>
            <div className="grey">@adaeze · Lagos</div>
          </div>
        </div>
        <div className="post-img">Welcome to Talkster</div>
        <div className="actions">
          <Heart /><MessageCircle /><Share2 />
          <span style={{ marginLeft: "auto" }}><Bookmark /></span>
        </div>
        <b>128 likes</b>
        <p><b>@adaeze</b> Every voice starts a connection.</p>
      </article>

      <nav className="bottom-nav">
        <a className="nav-item active" href="/"><Home />Home</a>
        <a className="nav-item" href="/explore"><Search />Explore</a>
        <a className="nav-item" href="/create"><SquarePlus />Create</a>
        <a className="nav-item" href="/reels"><Play />Reels</a>
        <a className="nav-item" href="/profile"><User />Profile</a>
      </nav>
    </main>
  );
}
