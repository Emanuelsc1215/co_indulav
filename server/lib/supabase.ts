import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { getServerEnv } from '../config/env.js'
import type { Database } from '../db/database.types.js'

export type Db = SupabaseClient<Database>

let client: Db | undefined

/**
 * Cliente de Supabase con service_role. Solo existe en el servidor:
 * omite RLS, por eso nunca debe llegar al navegador.
 */
export function getSupabase(): Db {
  if (client) return client
  const env = getServerEnv()
  client = createClient<Database>(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  return client
}
