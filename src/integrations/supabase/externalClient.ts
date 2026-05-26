// External Supabase client for the user's own "veridian-path" project.
// This is intentionally separate from the Lovable-managed client in client.ts.
// Only the Course Mapper storage layer should import from here.
import { createClient } from "@supabase/supabase-js";

export const EXTERNAL_SUPABASE_URL = "https://hsveckguwkezkgueecqr.supabase.co";
// Publishable / anon key — safe to ship in the frontend.
export const EXTERNAL_SUPABASE_ANON_KEY = "sb_publishable_MWaSqE38LUOdKiqr4cRWgw_YwEkRFAx";

export const externalSupabase = createClient(
  EXTERNAL_SUPABASE_URL,
  EXTERNAL_SUPABASE_ANON_KEY,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  }
);
