import { createClient } from "@supabase/supabase-js";
import { env } from "../config/env.js";

// Service-role client: bypasses RLS. Only ever used on the server,
// and every query must filter by the verified user id.
export const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
