'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useRouter } from 'next/navigation'
import { ArrowLeft, MapPin, Search, Users, Check, Compass, MessageCircle, Play, User } from 'lucide-react'

export default function FollowPage() {
  const [profile, setProfile] = useState<any>(null)
  const [people, setPeople] = useState<any[]>([])
  const [following, setFollowing] = useState<string[]>([])
  const [tab, setTab] = useState('people')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return router.push('/auth')

      const { data: profileData } = await supabase
        .from('profiles').select('*').eq('id', user.id).single()
      setProfile(profileData)

      const { data: peopleData } = await supabase
        .from('profiles').select('*').neq('id', user.id).limit(50)
      setPeople(peopleData || [])

      const { data: followData } = await supabase
        .from('follows').select('following_id').eq('follower_id', user.id)
      setFollowing((followData || []).map((f: any) => f.following_id))

      setLoading(false)
    }
    load()
  }, [router])

  async function toggleFollow(person: any) {
    if (!profile) return
    if (following.includes(person.id)) {
      await supabase.from('follows').delete()
        .eq('follower_id', profile.id).eq('following_id', person.id)
      setFollowing(following.filter(id => id !== person.id))
    } else {
      const { error } = await supabase.from('follows')
        .insert({ follower_id: profile.id, following_id: person.id })
      if (error) return alert(error.message)
      setFollowing([...following, person.id])
    }
  }

  const shown = people.filter(p =>
    (p.username || '').toLowerCase().includes(search.toLowerCase()) ||
    (p.location || '').toLowerCase().includes(search.toLowerCase())
  )

  if (loading) {
    return (
      <main style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'sans-serif'}}>
        <p>Loading...</p>
      </main>
    )
  }

  return (
    <main style={{minHeight:'100vh',background:'#fff',fontFamily:'sans-serif',padding:'18px 18px 100px',boxSizing:'border-box'}}>
      <div style={{maxWidth:520,margin:'0 auto'}}>

        <div style={{display:'flex',alignItems:'center',gap:14,marginBottom:18}}>
          <button onClick={() => router.push('/')} style={{border:0,background:'#fdf2f8',width:42,height:42,borderRadius:'50%',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}>
            <ArrowLeft size={22} color="#111" />
          </button>
          <h1 style={{fontSize:30,fontWeight:900,margin:0,color:'#111'}}>Follow</h1>
        </div>

        <div style={{display:'flex',gap:8,background:'#f9fafb',borderRadius:16,padding:6,marginBottom:16}}>
          {[
            {id:'people', label:'People'},
            {id:'near', label:'Near You'},
            {id:'groups', label:'Groups'},
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              style={{flex:1,padding:'11px 4px',borderRadius:12,border:0,cursor:'pointer',fontFamily:'sans-serif',fontWeight:800,fontSize:14,color:tab===t.id?'#db2777':'#6b7280',background:tab===t.id?'#fff':'transparent',boxShadow:tab===t.id?'0 2px 10px rgba(0,0,0,0.08)':'none'}}>
              {t.label}
            </button>
          ))}
        </div>

        <div style={{position:'relative',height:220,borderRadius:24,overflow:'hidden',marginBottom:18,background:'linear-gradient(135deg,#fce7f3,#ede9fe,#dbeafe)'}}>
          <div style={{position:'absolute',inset:0,opacity:0.35,backgroundImage:'linear-gradient(#fff 2px,transparent 2px),linear-gradient(90deg,#fff 2px,transparent 2px)',backgroundSize:'44px 44px'}}></div>
          {people.slice(0,5).map((p:any, i:number) => (
            <div key={p.id} style={{position:'absolute',left:(12+i*18)+'%',top:(18+(i%3)*26)+'%',textAlign:'center'}}>
              <div style={{width:44,height:44,borderRadius:'50%',border:'3px solid #fff',background:'linear-gradient(135deg,#ec4899,#7c3aed)',color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:900,boxShadow:'0 6px 16px rgba(0,0,0,0.2)'}}>
                {(p.username || '?').charAt(0).toUpperCase()}
              </div>
              <MapPin size={18} color="#db2777" fill="#db2777" style={{marginTop:-4}} />
            </div>
          ))}
          <div style={{position:'absolute',left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:20,height:20,borderRadius:'50%',background:'#3b82f6',border:'4px solid #fff',boxShadow:'0 0 0 14px rgba(59,130,246,0.25)'}}></div>
        </div>

        <div style={{display:'flex',alignItems:'center',gap:10,background:'#f9fafb',borderRadius:16,padding:'13px 16px',marginBottom:16}}>
          <Search size={20} color="#9ca3af" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search people or country"
            style={{border:0,outline:'none',background:'transparent',fontSize:15,width:'100%',fontFamily:'sans-serif',color:'#111'}} />
        </div>

        <p style={{margin:'0 0 14px',fontWeight:900,fontSize:17,color:'#111'}}>
          {shown.length} {shown.length === 1 ? 'person' : 'people'} nearby
        </p>

        {tab === 'groups' ? (
          <div style={{textAlign:'center',padding:'36px 20px',background:'#fdf2f8',borderRadius:24}}>
            <Users size={40} color="#db2777" />
            <p style={{fontWeight:900,fontSize:18,color:'#111'}}>No groups yet</p>
            <p style={{color:'#6b7280'}}>Groups will appear here when they are created.</p>
          </div>
        ) : shown.length === 0 ? (
          <div style={{textAlign:'center',padding:'36px 20px',background:'#fdf2f8',borderRadius:24}}>
            <p style={{fontWeight:900,fontSize:18,color:'#111',margin:0}}>No people found</p>
            <p style={{color:'#6b7280'}}>Try a different search.</p>
          </div>
        ) : (
          shown.map(person => {
            const isFollowing = following.includes(person.id)
            return (
              <div key={person.id} style={{display:'flex',alignItems:'center',gap:14,padding:'13px 4px',borderBottom:'1px solid #f3f4f6'}}>
                {person.avatar_url || person.profile_pic ? (
                  <img src={person.avatar_url || person.profile_pic} alt="" style={{width:56,height:56,borderRadius:'50%',objectFit:'cover'}} />
                ) : (
                  <div style={{width:56,height:56,borderRadius:'50%',background:'linear-gradient(135deg,#f9a8d4,#c4b5fd)',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontWeight:900,fontSize:22,flexShrink:0}}>
                    {(person.username || '?').charAt(0).toUpperCase()}
                  </div>
                )}
                <div style={{flex:1,minWidth:0}}>
                  <p style={{margin:0,fontWeight:900,fontSize:16,color:'#111'}}>
                    {person.username || 'User'}{person.age ? ', ' + person.age : ''}
                  </p>
                  <p style={{margin:'3px 0 0',color:'#6b7280',fontSize:13,display:'flex',alignItems:'center',gap:4}}>
                    <MapPin size={13} /> {person.location || 'Location not set'}
                  </p>
                </div>
                <button onClick={() => toggleFollow(person)}
                  style={{padding:'11px 22px',borderRadius:999,border:0,cursor:'pointer',fontFamily:'sans-serif',fontWeight:900,fontSize:14,display:'flex',alignItems:'center',gap:5,color:isFollowing?'#7c3aed':'#fff',background:isFollowing?'#ede9fe':'linear-gradient(90deg,#ec4899,#db2777)'}}>
                  {isFollowing && <Check size={16} />}
                  {isFollowing ? 'Followed' : 'Follow'}
                </button>
              </div>
            )
          })
        )}
      </div>

      <nav style={{position:'fixed',left:0,right:0,bottom:0,background:'#fff',borderTop:'1px solid #f3e8ff',display:'flex',justifyContent:'space-around',padding:'10px 4px 14px',zIndex:10}}>
        <button onClick={() => router.push('/')} style={{border:0,background:'none',cursor:'pointer',display:'flex',flexDirection:'column',alignItems:'center',gap:3,color:'#9ca3af',fontSize:11,fontWeight:600,fontFamily:'sans-serif'}}>
          <Compass size={25} />Discover
        </button>
        <button style={{border:0,background:'none',cursor:'pointer',display:'flex',flexDirection:'column',alignItems:'center',gap:3,color:'#9ca3af',fontSize:11,fontWeight:600,fontFamily:'sans-serif'}}>
          <MessageCircle size={25} />Messages
        </button>
        <button style={{border:0,background:'none',cursor:'pointer',display:'flex',flexDirection:'column',alignItems:'center',gap:3,color:'#9ca3af',fontSize:11,fontWeight:600,fontFamily:'sans-serif'}}>
          <Play size={25} />Watch
        </button>
        <button onClick={() => router.push('/follow')} style={{border:0,background:'none',cursor:'pointer',display:'flex',flexDirection:'column',alignItems:'center',gap:3,color:'#db2777',fontSize:11,fontWeight:800,fontFamily:'sans-serif'}}>
          <MapPin size={25} />Connect
        </button>
        <button style={{border:0,background:'none',cursor:'pointer',display:'flex',flexDirection:'column',alignItems:'center',gap:3,color:'#9ca3af',fontSize:11,fontWeight:600,fontFamily:'sans-serif'}}>
          <User size={25} />Profile
        </button>
      </nav>
    </main>
  )
}
