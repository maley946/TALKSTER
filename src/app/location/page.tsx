'use client'
import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useRouter } from 'next/navigation'

export default function LocationPage() {
  const [location, setLocation] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  function useMyLocation() {
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${pos.coords.latitude}&longitude=${pos.coords.longitude}&localityLanguage=en`)
      const data = await res.json()
      setLocation(`${data.city || data.locality}, ${data.countryName}`)
    }, () => alert('Location permission denied. Type am yourself.'))
  }

  async function save() {
    if (!location.trim()) return alert('Enter your location')
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return router.push('/auth')
    const { error } = await supabase.from('profiles').update({ location }).eq('id', user.id)
    setLoading(false)
    if (error) return alert(error.message)
    router.push('/profile-pic')
  }

  return (
    <div className="auth-page">
      <h1>Your <span style={{color:'#a855f7'}}>location</span></h1>
      <p>Where you dey?</p>
      <input placeholder="e.g. Lagos, Nigeria" value={location} onChange={e=>setLocation(e.target.value)} />
      <button onClick={useMyLocation} style={{background:'none',border:0,color:'#a855f7',fontWeight:700}}>
        Use my current location
      </button>
      <button className="btn-message" onClick={save} disabled={loading}>
        {loading ? 'Saving...' : 'Continue'}
      </button>
    </div>
  )
}
