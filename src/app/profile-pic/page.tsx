'use client'
import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useRouter } from 'next/navigation'

export default function ProfilePicPage() {
  const [preview, setPreview] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  function pickPhoto(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setPreview(reader.result)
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
    <div className="auth-page">
      <h1>Profile <span style={{color:'#a855f7'}}>pic</span></h1>
      <p>Add photo make people sabi you</p>

      {preview ? (
        <img src={preview} style={{width:140,height:140,borderRadius:'50%',objectFit:'cover'}} />
      ) : (
        <div style={{width:140,height:140,borderRadius:'50%',background:'#e9d5ff',display:'flex',alignItems:'center',justifyContent:'center',fontSize:50}}>👤</div>
      )}

      <label style={{color:'#a855f7',fontWeight:700,cursor:'pointer'}}>
        Choose photo
        <input type="file" accept="image/*" onChange={pickPhoto} style={{display:'none'}} />
      </label>

      <button className="btn-message" onClick={save} disabled={loading}>
        {loading ? 'Saving...' : preview ? 'Finish' : 'Skip for now'}
      </button>
    </div>
  )
}
