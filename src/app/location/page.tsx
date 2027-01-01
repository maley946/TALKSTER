'use client'

import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useRouter } from 'next/navigation'

const codes = 'AF AX AL DZ AS AD AO AI AQ AG AR AM AW AU AT AZ BS BH BD BB BY BE BZ BJ BM BT BO BQ BA BW BV BR IO BN BG BF BI CV KH CM CA KY CF TD CL CN CX CC CO KM CG CD CK CR CI HR CU CW CY CZ DK DJ DM DO EC EG SV GQ ER EE ET FK FO FJ FI FR GF PF TF GA GM GE DE GH GI GR GL GD GP GU GT GG GN GW GY HT HM VA HN HK HU IS IN ID IR IQ IE IM IL IT JM JP JE JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MQ MR MU YT MX FM MD MC MN ME MS MA MZ MM NA NR NP NL NC NZ NI NE NG NU NF MK MP NO OM PK PW PS PA PG PY PE PH PN PL PT PR QA RE RO RU RW BL SH KN LC MF PM VC WS SM ST SA SN RS SC SL SG SX SK SI SB SO ZA GS SS ES LK SD SR SJ SZ SE CH SY TW TJ TZ TH TL TG TK TO TT TN TR TM TC TV UG UA AE GB US UM UY UZ VU VE VN VG VI WF EH YE ZM ZW'.split(' ')

const names = new Intl.DisplayNames(['en'], { type: 'region' })
const countries = codes.map(c => names.of(c) || c).sort((a, b) => a.localeCompare(b))

export default function LocationPage() {
  const [country, setCountry] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function save() {
    if (!country) return alert('Select your country')

    setLoading(true)
    const { data } = await supabase.auth.getUser()
    if (!data.user) {
      setLoading(false)
      return router.push('/auth')
    }

    const { error } = await supabase
      .from('profiles')
      .update({ location: country })
      .eq('id', data.user.id)

    setLoading(false)
    if (error) return alert(error.message)
    router.push('/profile-pic')
  }

  return (
    <main style={{minHeight:'100vh',background:'linear-gradient(180deg,#faf5ff,#fff)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:24,gap:20,fontFamily:'sans-serif',textAlign:'center',boxSizing:'border-box'}}>
      <h1 style={{fontSize:42,fontWeight:900,margin:0,color:'#111'}}>
        Your <span style={{background:'linear-gradient(90deg,#a855f7,#ec4899)',WebkitBackgroundClip:'text',color:'transparent'}}>location</span>
      </h1>
      <p style={{color:'#6b7280',margin:0}}>Select your country</p>

      <select value={country} onChange={e => setCountry(e.target.value)}
        style={{width:'100%',maxWidth:400,padding:'16px 18px',borderRadius:16,border:'2px solid #f3e8ff',background:'#faf5ff',fontSize:16,boxSizing:'border-box',color:'#111'}}>
        <option value="">Select country</option>
        {countries.map(c => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>

      <button onClick={save} disabled={loading}
        style={{width:'100%',maxWidth:400,padding:16,borderRadius:16,border:0,color:'#fff',fontSize:17,fontWeight:800,background:'linear-gradient(90deg,#a855f7,#ec4899)',cursor:'pointer'}}>
        {loading ? 'Saving...' : 'Continue'}
      </button>
    </main>
  )
}
