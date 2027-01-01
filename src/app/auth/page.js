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

  async function handleSubmit(e: any) {
    e.preventDefault()
    setLoading(true)
    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        if (data.user) {
          const { error: profileError } = await supabase.from('profiles').upsert({
            id: data.user.id, username, email,
          })
          if (profileError) throw profileError
        }
        router.push(data.session ? '/age' : '/auth')
        if (!data.session) { alert('Account created. Now login.'); setMode('login') }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        const { data: profile } = await supabase.from('profiles').select('*').eq('id', data.user.id).single()
        if (!profile) {
          await supabase.from('profiles').insert({
            id: data.user.id,
            username: email.split('@')[0],
            email,
          })
        }
        router.push('/')
      }
    } catch (err: any) { alert(err.message) }
    setLoading(false)
  }

  const input: any = {
    width: '100%', padding: '16px 18px', borderRadius: 16,
    border: '2px solid #f3e8ff', background: '#faf5ff',
    fontSize: 16, outline: 'none', boxSizing: 'border-box',
  }

  return (
    <div style={{minHeight:'100vh',background:'linear-gradient(180deg,#faf5ff,#fff)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:24,fontFamily:'sans-serif'}}>
      <h1 style={{fontSize:52,fontWeight:900,margin:0,color:'#111'}}>
        Talk<span style={{background:'linear-gradient(90deg,#a855f7,#ec4899)',WebkitBackgroundClip:'text',color:'transparent'}}>ster</span>
      </h1>
      <p style={{color:'#6b7280',margin:'8px 0 32px'}}>
        {mode === 'signup' ? 'Create your account' : 'Welcome back'}
      </p>
      <form onSubmit={handleSubmit} style={{width:'100%',maxWidth:400,display:'flex',flexDirection:'column',gap:14,background:'#fff',padding:24,borderRadius:24,boxShadow:'0 10px 40px rgba(168,85,247,.15)'}}>
        {mode === 'signup' && (
          <input style={input} placeholder="Username" value={username} onChange={e=>setUsername(e.target.value)} required />
        )}
        <input style={input} type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required />
        <input style={input} type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} required />
        <button disabled={loading} style={{padding:16,borderRadius:16,border:0,color:'#fff',fontSize:17,fontWeight:800,background:'linear-gradient(90deg,#a855f7,#ec4899)',cursor:'pointer'}}>
          {loading ? 'Please wait...' : mode === 'signup' ? 'Sign up' : 'Login'}
        </button>
      </form>
      <button onClick={()=>setMode(mode==='signup'?'login':'signup')} style={{background:'none',border:0,color:'#a855f7',fontWeight:700,marginTop:24,fontSize:15}}>
        {mode === 'signup' ? 'Already have account? Login' : 'No account? Sign up'}
      </button>
    </div>
  )
}
