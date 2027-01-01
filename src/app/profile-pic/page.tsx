'use client'
import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useRouter } from 'next/navigation'

export default function ProfilePicPage() {
  const [preview, setPreview] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  function pickPhoto(e: any) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setPreview(reader.result as string)
    reader.readAsDataURL(file)
  }

  async function save() {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return router.push('/auth')
    if (preview) {
      const { error } = await supabase.from('profiles').update({ avatar_url: preview }).eq('id', user.id)
      if (error) { setLoading(false); return alert(error.message) }
    }
    router.push('/')
  }

  return (
    <div style={{minHeight:'100vh',background:'linear-gradient(180deg,#faf5ff,#fff)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:24,gap:20,fontFamily:'sans-serif',textAlign:'center'}}>
      <h1 style={{fontSize:40,fontWeight:900,margin:0}}>
        Profile <span style={{background:'linear-gradient(90deg,#a855f7,#ec4899)',WebkitBackgroundClip:'text',color:'transparent'}}>pic</span>
      </h1>
      <p style={{color:'#6b7280',margin:0}}>Add photo make people sabi you</p>

      {preview ? (
        <img src={preview} style={{width:150,height:150,borderRadius:'50%',objectFit:'cover',border:'4px solid #a855f7'}} />
      ) : (
        <div style={{width:150,height:150,borderRadius:'50%',background:'#f3e8ff',display:'flex',alignItems:'center',justifyContent:'center',fontSize:60,border:'4px solid #e9d5ff'}}>👤</div>
      )}

      <label style={{color:'#a855f7',fontWeight:800,cursor:'pointer',fontSize:17}}>
        Choose photo
        <input type="file" accept="image/*" onChange={pickPhoto} style={{display:'none'}} />
      </label>

      <button onClick={save} disabled={loading} style={{width:'100%',maxWidth:400,padding:16,borderRadius:16,border:0,color:'#fff',fontSize:17,fontWeight:800,background:'linear-gradient(90deg,#a855f7,#ec4899)',cursor:'pointer'}}>
        {loading ? 'Saving...' : preview ? 'Finish' : 'Skip for now'}
      </button>
    </div>
  )
}
