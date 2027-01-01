'use client'
import { useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useRouter } from 'next/navigation'

export default function Page() {
  const router = useRouter()

  useEffect(() => {
    async function checkUser() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        router.push('/home')
      }
    }
    checkUser()
  }, [])

  return (
    <div className="auth-page">
      <h1>TalkSter</h1>
      <p>Chat, connect and meet new people.</p>

      <button
        className="btn-message"
        onClick={() => router.push('/auth')}
      >
        Login
      </button>

      <button
        className="btn-message"
        onClick={() => router.push('/auth')}
      >
        Create account
      </button>
    </div>
  )
}
