'use client'

import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useRouter } from 'next/navigation'

export default function BirthdayPage() {
  const [dob, setDob] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function save() {
    if (!dob) return alert('Pick your date of birth')

    const birth = new Date(dob)
    const today = new Date()
    let age = today.getFullYear() - birth.getFullYear()
    if (today < new Date(today.getFullYear(), birth.getMonth(), birth.getDate())) age--

    if (age < 13) return alert('You must be 13 or older to use Talkster')

    setLoading(true)
    const { data } = await supabase.auth.getUser()
    if (!data.user) {
      setLoading(false)
      return router.push('/auth')
    }

    const { error } = await supabase
      .from('profiles')
      .update({ age, date_of_birth: dob })
      .eq('id', data.user.id)

    setLoading(false)
    if (error) return alert(error.message)
    router.push('/location')
  }

  return (
    <main style={{minHeight:'100vh',background:'linear-gradient(180deg,#faf5ff,#fff)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:24,gap:20,fontFamily:'sans-serif',textAlign:'center',boxSizing:'border-box'}}>
      <h1 style={{fontSize:42,fontWeight:900,margin:0,color:'#111'}}>
        Your <span style={{background:'linear-gradient(90deg,#a855f7,#ec4899)',WebkitBackgroundClip:'text',color:'transparent'}}>age</span>
      </h1>
      <p style={{color:'#6b7280',margin:0}}>Pick your date of birth. You must be 13+</p>
      <input type="date" value={dob} onChange={e=>setDob(e.target.value)}
        style={{width:'100%',maxWidth:400,padding:'16px 18px',borderRadius:16,border:'2px solid #f3e8ff',background:'#faf5ff',fontSize:16,boxSizing:'border-box'}} />
      <button onClick={save} disabled={loading}
        style={{width:'100%',maxWidth:400,padding:16,borderRadius:16,border:0,color:'#fff',fontSize:17,fontWeight:800,background:'linear-gradient(90deg,#a855f7,#ec4899)',cursor:'pointer'}}>
        {loading ? 'Saving...' : 'Continue'}
      </button>
    </main>
  )
}
