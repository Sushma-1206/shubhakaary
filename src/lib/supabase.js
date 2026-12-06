import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = url && publishableKey ? createClient(url, publishableKey) : null;

export async function signInWithGoogle(role) {
  if (!supabase) throw new Error("Add your Supabase URL and publishable key to .env.local first.");
  sessionStorage.setItem("shubhakaary-pending-role", role);
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${window.location.origin}/` }
  });
  if (error) throw error;
}

export async function signInWithEmail(email, role, name = "") {
  if (!supabase) throw new Error("Add your Supabase URL and publishable key before using email sign-in.");
  sessionStorage.setItem("shubhakaary-pending-role", role);
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${window.location.origin}/`,
      shouldCreateUser: true,
      data: name ? { full_name: name } : {}
    }
  });
  if (error) throw error;
}
