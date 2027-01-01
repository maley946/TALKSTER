'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useRouter } from 'next/navigation'
import { Bell, MessageCircle, Heart, Share2, Bookmark, Home, Search, SquarePlus, Play, User } from 'lucide-react'

export default function HomePage() {
  const [profile, setProfile] = useState<any>(null)
  const [posts, setPosts] = useState<any[]>([])
  const router = useRouter()

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return router.push('/auth')

      const { data: profileData } = await supabase
        .from('profiles').select('*').eq('id', user.id).single()

      if (!profileData) return router.push('/auth')
      if (!profileData.age) return router.push('/age')
      if (!profileData.location) return router.push('/location')

      setProfile(profileData)

      const { data: postsData } = await supabase
        .from('posts').select('*').order('created_at', { ascending: false })
      if (postsData) setPosts(postsData)
    }
    load()
  }, [])

  async function logout() {
    await supabase.auth.signOut()
    router.push('/auth')
  }

  if (!profile) return (
    <div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'sans-serif'}}>
      <h1>Talk<span style={{color:'#a855f7'}}>ster</span></h1>
    </div>
  )

  return (
    <main className="app">
      <header className="topbar">
        <div className="logo">Talk<span>ster</span></div>
        <div style={{display:'flex',gap:20,alignItems:'center'}}>
          <Bell /><MessageCircle />
          <button onClick={logout} style={{background:'none',border:0,color:'#a855f7',fontWeight:700}}>Logout</button>
        </div>
      </header>

      <section className="stories">
        <div className="story">
          {profile.avatar_url ? (
            <img src={profile.avatar_url} className="avatar" style={{objectFit:'cover'}} />
          ) : (
            <div className="avatar">{profile.username?.[0]?.toUpperCase() || 'Y'}</div>
          )}
          You
        </div>
      </section>

      {posts.length === 0 ? (
        <div style={{padding:30,textAlign:'center'}}>
          <h2>Welcome, @{profile.username}</h2>
          <p className="grey" style={{marginTop:6}}>📍 {profile.location}</p>
          <p className="grey" style={{marginTop:14}}>No posts yet. Real posts go show here when people create am.</p>
        </div>
      ) : posts.map((post) => (
        <article className="post" key={post.id}>
          <div className="post-head">
            <div className="post-avatar">{post.username?.[0]?.toUpperCase() || 'T'}</div>
            <div>
              <b>@{post.username || 'talkster'}</b>
              <div className="grey">{new Date(post.created_at).toLocaleDateString()}</div>
            </div>
          </div>
          {post.image_url && <img src={post.image_url} style={{width:'100%'}} />}
          <div className="actions">
            <Heart /><MessageCircle /><Share2 />
            <span style={{marginLeft:'auto'}}><Bookmark /></span>
          </div>
          <p>{post.caption}</p>
        </article>
      ))}

      <nav className="bottom-nav">
        <a className="nav-item active" href="/"><Home />Home</a>
        <a className="nav-item" href="/"><Search />Explore</a>
        <a className="nav-item" href="/"><SquarePlus />Create</a>
        <a className="nav-item" href="/"><Play />Reels</a>
        <a className="nav-item" href="/home"><User />Profile</a>
      </nav>
    </main>
  )
}
