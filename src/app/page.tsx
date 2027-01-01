'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useRouter } from 'next/navigation'
import { Bell, MessageCircle, Heart, Share2, Home, Search, Plus, User } from 'lucide-react'

export default function HomePage() {
  const [profile, setProfile] = useState<any>(null)
  const [posts, setPosts] = useState<any[]>([])
  const [tab, setTab] = useState('discover')
  const [loading, setLoading] = useState(true)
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

      const { data: postData } = await supabase
        .from('posts').select('*').order('created_at', { ascending: false })

      setPosts(postData || [])
      setLoading(false)
    }
    load()
  }, [router])

  if (loading) {
    return (
      <main style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'sans-serif'}}>
        <p>Loading...</p>
      </main>
    )
  }

  return (
    <main style={{minHeight:'100vh',background:'linear-gradient(180deg,#faf5ff,#fff)',fontFamily:'sans-serif',padding:'20px 20px 90px',boxSizing:'border-box'}}>
      <div style={{maxWidth:600,margin:'0 auto'}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
          <h1 style={{fontSize:34,fontWeight:900,margin:0,color:'#111'}}>
            Home <span style={{fontSize:14,color:'#a855f7'}}>v2</span>
          </h1>
          <div style={{display:'flex',gap:14,alignItems:'center'}}>
            <Bell size={24} color="#7e22ce" />
            <button onClick={() => router.push('/create')}
              style={{padding:'12px 20px',borderRadius:14,border:0,color:'#fff',fontWeight:800,fontSize:15,background:'linear-gradient(90deg,#a855f7,#ec4899)',cursor:'pointer'}}>
              + Create
            </button>
          </div>
        </div>

        {profile && (
          <div style={{background:'#fff',border:'2px solid #f3e8ff',borderRadius:20,padding:18,marginBottom:20}}>
            <p style={{margin:0,fontWeight:800,fontSize:18,color:'#111'}}>
              {profile.username ? '@' + profile.username : 'Welcome'}
            </p>
            {profile.location && (
              <p style={{margin:'6px 0 0',color:'#6b7280'}}>{profile.location}</p>
            )}
          </div>
        )}

        <div style={{display:'flex',gap:10,marginBottom:20}}>
          <button onClick={() => setTab('following')}
            style={{flex:1,padding:13,borderRadius:14,border:0,fontWeight:800,cursor:'pointer',background:tab==='following'?'linear-gradient(90deg,#a855f7,#ec4899)':'#f3e8ff',color:tab==='following'?'#fff':'#7e22ce'}}>
            Following
          </button>
          <button onClick={() => setTab('discover')}
            style={{flex:1,padding:13,borderRadius:14,border:0,fontWeight:800,cursor:'pointer',background:tab==='discover'?'linear-gradient(90deg,#a855f7,#ec4899)':'#f3e8ff',color:tab==='discover'?'#fff':'#7e22ce'}}>
            Discover
          </button>
        </div>

        {posts.length === 0 ? (
          <div style={{background:'#fff',border:'2px solid #f3e8ff',borderRadius:20,padding:28,textAlign:'center'}}>
            <p style={{margin:0,fontWeight:800,fontSize:18,color:'#111'}}>No posts yet</p>
            <p style={{color:'#6b7280'}}>Posts will appear here when people create them.</p>
            <button onClick={() => router.push('/create')}
              style={{padding:'13px 22px',borderRadius:14,border:0,color:'#fff',fontWeight:800,background:'linear-gradient(90deg,#a855f7,#ec4899)',cursor:'pointer'}}>
              Create the first post
            </button>
          </div>
        ) : (
          posts.map(post => (
            <div key={post.id} style={{background:'#fff',border:'2px solid #f3e8ff',borderRadius:20,padding:18,marginBottom:16}}>
              {post.image_url && (
                <img src={post.image_url} alt="" style={{width:'100%',borderRadius:14,marginBottom:12}} />
              )}
              <p style={{margin:0,color:'#111',lineHeight:1.5}}>
                {post.content || post.caption || post.text || ''}
              </p>
              <div style={{display:'flex',gap:20,marginTop:14,color:'#7e22ce'}}>
                <Heart size={22} />
                <MessageCircle size={22} />
                <Share2 size={22} />
              </div>
            </div>
          ))
        )}
      </div>

      <nav style={{position:'fixed',left:0,right:0,bottom:0,background:'#fff',borderTop:'2px solid #f3e8ff',display:'flex',justifyContent:'space-around',padding:'14px 0'}}>
        <Home size={26} color="#a855f7" />
        <Search size={26} color="#9ca3af" />
        <Plus size={26} color="#9ca3af" onClick={() => router.push('/create')} />
        <Bell size={26} color="#9ca3af" />
        <User size={26} color="#9ca3af" />
      </nav>
    </main>
  )
}
