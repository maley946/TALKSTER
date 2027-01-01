'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useRouter } from 'next/navigation'

export default function Home() {
  const [profile, setProfile] = useState(null)
  const router = useRouter()

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return router.push('/auth')
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      if (!data?.age) return router.push('/age')
      setProfile(data)
    }
    load()
  }, [])

  if (!profile) return <div className="auth-page"><p>Loading...</p></div>

  return (
    <div className="auth-page">
      <h1>Welcome to TalkSter</h1>
      <p>@{profile.username} • Age {profile.age}</p>
    </div>
  )
}
