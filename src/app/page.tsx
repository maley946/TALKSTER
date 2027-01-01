import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useNavigate } from 'react-router-dom'

export default function Auth() {
  const [isSignUp, setIsSignUp] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    if (isSignUp) {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) return alert(error.message)
      navigate('/age')
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) return alert(error.message)
      navigate('/home')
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
