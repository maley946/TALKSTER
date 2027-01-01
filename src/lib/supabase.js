import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://fixsakvuqlngedkbgrvn.supabase.co'
const supabaseKey = 'sb_publishable_VRcgririgT17pTcyMfc8Ng_z2FHe7T8'

export const supabase = createClient(supabaseUrl, supabaseKey)
