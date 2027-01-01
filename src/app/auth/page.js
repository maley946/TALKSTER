'use client'
import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useRouter } from 'next/navigation'

export default function Auth() {
  const [mode, setMode] = useState('signup')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        if (data.user) {
          const { error: profileError } = await supabase.from('profiles').insert({
            id: data.user.id,
            username,
            email,
          })
          if (profileError) throw profileError
        }
        if (data.session) router.push('/age')
        else alert('Account created. Now login.')
        setMode('login')
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        router.push('/')
      }
    } catch (err) {
      alert(err.message)
    }
    setLoading(false)
  }

  return (
    <div className="auth-page">
      <h1>Talk<span style={{color:'#a855f7'}}>ster</span></h1>
      <p>{mode === 'signup' ? 'Create your account' : 'Welcome back'}</p>
      <form onSubmit={handleSubmit} style={{display:'flex',flexDirection:'column',gap:14}}>
        {mode === 'signup' && (
          <input placeholder="Username" value={username} onChange={e=>setUsername(e.target.value)} required />
        )}
        <input type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} required />
        <button className="btn-message" disabled={loading}>
          {loading ? 'Please wait...' : mode === 'signup' ? 'Sign up' : 'Login'}
        </button>
      </form>
      <button onClick={()=>setMode(mode==='signup'?'login':'signup')} style={{background:'none',border:0,color:'#a855f7'}}>
        {mode === 'signup' ? 'Already have account? Login' : 'No account? Sign up'}
      </button>
    </div>
  )
}
