'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useRouter } from 'next/navigation'
import { Bell, Heart, X, MessageCircle, Play, MapPin, User, Compass } from 'lucide-react'

export default function HomePage() {
  const [profile, setProfile] = useState<any>(null)
  const [people, setPeople] = useState<any[]>([])
  const [index, setIndex] = useState(0)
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

      const { data: peopleData } = await supabase
        .from('profiles').select('*').neq('id', user.id).limit(20)

      setPeople(peopleData || [])
      setLoading(false)
    }
    load()
  }, [router])

  const person = people[index]

  function next() {
    setIndex(i => i + 1)
  }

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

        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:18}}>
          <div style={{display:'flex',alignItems:'center',gap:10}}>
            <div style={{width:42,height:42,borderRadius:13,background:'linear-gradient(135deg,#ec4899,#7c3aed,#1e3a8a)',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontSize:26,fontWeight:900}}>T</div>
            <div>
              <p style={{margin:0,fontSize:26,fontWeight:900,color:'#111',lineHeight:1}}>talkster</p>
              <p style={{margin:'3px 0 0',fontSize:11,color:'#6b7280'}}>Dating, Communication, Videos, Connect</p>
            </div>
          </div>
          <div style={{position:'relative'}}>
            <Bell size={27} color="#111" />
            <span style={{position:'absolute',top:-4,right:-4,width:11,height:11,borderRadius:'50%',background:'#ec4899',border:'2px solid #fff'}}></span>
          </div>
        </div>

        <h1 style={{fontSize:30,fontWeight:900,margin:'0 0 16px',color:'#111'}}>Discover</h1>

        <div style={{display:'flex',gap:14,overflowX:'auto',paddingBottom:8,marginBottom:18}}>
          {[profile, ...people].slice(0,8).map((p:any, i:number) => (
            <div key={i} style={{textAlign:'center',flexShrink:0}}>
              <div style={{width:64,height:64,borderRadius:'50%',padding:3,background:'linear-gradient(135deg,#ec4899,#7c3aed)',boxSizing:'border-box'}}>
                {p?.avatar_url || p?.profile_pic ? (
                  <img src={p.avatar_url || p.profile_pic} alt="" style={{width:'100%',height:'100%',borderRadius:'50%',objectFit:'cover'}} />
                ) : (
                  <div style={{width:'100%',height:'100%',borderRadius:'50%',background:'linear-gradient(135deg,#f9a8d4,#c4b5fd)',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontWeight:900,fontSize:22}}>
                    {(p?.username || '?').charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <p style={{margin:'6px 0 0',fontSize:12,color:'#374151',maxWidth:64,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>
                {i === 0 ? 'You' : (p?.username || 'User')}
              </p>
            </div>
          ))}
        </div>

        {person ? (
          <div>
            <div style={{position:'relative',borderRadius:28,overflow:'hidden',height:520,background:'linear-gradient(160deg,#ec4899,#7c3aed,#1e3a8a)'}}>
              {(person.avatar_url || person.profile_pic) && (
                <img src={person.avatar_url || person.profile_pic} alt="" style={{width:'100%',height:'100%',objectFit:'cover'}} />
              )}
              <div style={{position:'absolute',left:0,right:0,bottom:0,padding:24,background:'linear-gradient(transparent,rgba(0,0,0,0.75))',color:'#fff'}}>
                <p style={{margin:0,fontSize:30,fontWeight:900}}>
                  {person.username || 'User'}{person.age ? ', ' + person.age : ''}
                </p>
                <p style={{margin:'6px 0 0',display:'flex',alignItems:'center',gap:5,fontSize:15}}>
                  <MapPin size={17} /> {person.location || 'Location not set'}
                </p>
                {person.bio && <p style={{margin:'8px 0 0',lineHeight:1.45}}>{person.bio}</p>}
              </div>
            </div>

            <div style={{display:'flex',justifyContent:'center',gap:22,marginTop:22}}>
              <button onClick={next} style={{width:68,height:68,borderRadius:'50%',border:0,background:'#fff',boxShadow:'0 8px 24px rgba(0,0,0,0.14)',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}>
                <X size={32} color="#ef4444" />
              </button>
              <button onClick={next} style={{width:78,height:78,borderRadius:'50%',border:0,background:'linear-gradient(135deg,#ec4899,#7c3aed)',boxShadow:'0 10px 28px rgba(236,72,153,0.4)',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}>
                <Heart size={36} color="#fff" fill="#fff" />
              </button>
              <button style={{width:68,height:68,borderRadius:'50%',border:0,background:'#fff',boxShadow:'0 8px 24px rgba(0,0,0,0.14)',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}>
                <MessageCircle size={30} color="#7c3aed" />
              </button>
            </div>
          </div>
        ) : (
          <div style={{borderRadius:28,padding:'52px 24px',textAlign:'center',background:'linear-gradient(160deg,#fdf2f8,#ede9fe)'}}>
            <p style={{margin:0,fontSize:24,fontWeight:900,color:'#111'}}>No more people to discover</p>
            <p style={{color:'#6b7280',lineHeight:1.5}}>New people will appear here when they join talkster.</p>
            <button onClick={() => setIndex(0)} style={{padding:'14px 24px',borderRadius:16,border:0,color:'#fff',fontWeight:800,background:'linear-gradient(90deg,#ec4899,#7c3aed)',cursor:'pointer'}}>
              Start again
            </button>
          </div>
        )}
      </div>

      <nav style={{position:'fixed',left:0,right:0,bottom:0,background:'#fff',borderTop:'1px solid #f3e8ff',display:'flex',justifyContent:'space-around',padding:'10px 4px 14px',zIndex:10}}>
        {[
          {icon:<Compass size={25} />, label:'Discover', active:true},
          {icon:<MessageCircle size={25} />, label:'Messages', active:false},
          {icon:<Play size={25} />, label:'Watch', active:false},
          {icon:<MapPin size={25} />, label:'Connect', active:false},
          {icon:<User size={25} />, label:'Profile', active:false},
        ].map(item => (
          <button key={item.label} style={{border:0,background:'none',cursor:'pointer',display:'flex',flexDirection:'column',alignItems:'center',gap:3,color:item.active?'#db2777':'#9ca3af',fontSize:11,fontWeight:item.active?800:600,fontFamily:'sans-serif'}}>
            {item.icon}
            {item.label}
          </button>
        ))}
      </nav>
    </main>
  )
}
