import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm";

const SUPABASE_URL = "https://wtpnefdxeinlkigyojdt.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_ZF852W982tJwAPsOHh-6DQ_w-Vcsedw";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});
