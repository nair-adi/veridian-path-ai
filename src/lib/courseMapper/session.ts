import { supabaseClient } from "@/integrations/supabase/client";
import { getLocalUserId } from "@/lib/localStore";

let pendingUserId: Promise<string> | null = null;

const resolveSupabaseUserId = async (client: NonNullable<typeof supabaseClient>) => {
  const { data: sessionData, error: sessionError } = await client.auth.getSession();
  if (sessionError) throw sessionError;
  if (sessionData.session) return sessionData.session.user.id;

  const { data, error } = await client.auth.signInAnonymously();
  if (error) throw error;
  if (!data.user) throw new Error("Anonymous sign-in returned no user");
  return data.user.id;
};

/**
 * The id that owns this visitor's rows.
 *
 * With Supabase it is the signed-in user's id, which row level security checks
 * against auth.uid() on the server. Without Supabase it is a local id for data
 * that never leaves the browser.
 */
export async function getActiveUserId(): Promise<string> {
  if (!supabaseClient) return getLocalUserId();

  // Share one in-flight request so parallel callers don't create several users.
  pendingUserId ??= resolveSupabaseUserId(supabaseClient).finally(() => {
    pendingUserId = null;
  });
  return pendingUserId;
}
