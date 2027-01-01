'use client'
import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useRouter } from 'next/navigation'

export default function Auth() {
  const [isSignUp, setIsSignUp] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const router = useRouter()

  async function handleSubmit(e) {
    e.preventDefault()
    if (isSignUp) {
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) return alert(error.message)
      if (data.user) {
        await supabase.from('profiles').upsert({ id: data.user.id, full_name: name, username: email.split('@')[0] })
      }
      router.push('/age')
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) return alert(error.message)
      router.push('/home')
    }
  }

  return (
    <div className="auth-page">
      <h1>TalkSter</h1>
      <p>Meet. Talk. Watch. Follow.</p>
      <form onSubmit={handleSubmit}>
        {isSignUp && <input placeholder="Full name" value={name} onChange={e=>setName(e.target.value)} required />}
        <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} required />
        <button className="btn-message">{isSignUp ? 'Sign Up' : 'Login'}</button>
      </form>
      <button onClick={()=>setIsSignUp(!isSignUp)}>
        {isSignUp ? 'Already have account? Login' : 'No account? Sign Up'}
      </button>
    </div>
  )
}
