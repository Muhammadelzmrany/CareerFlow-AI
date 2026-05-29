import { getSupabaseClient } from "@/lib/supabase";

export type OAuthProvider = "google" | "facebook";

export function signInWithPassword(email: string, password: string) {
  const supabase = getSupabaseClient();
  return supabase.auth.signInWithPassword({ email, password });
}

export function signUpWithPassword(email: string, password: string, fullName: string) {
  const supabase = getSupabaseClient();
  return supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName }
    }
  });
}

export function signInWithOAuth(provider: OAuthProvider) {
  const supabase = getSupabaseClient();
  const redirectTo = typeof window === "undefined" ? undefined : `${window.location.origin}/dashboard`;
  return supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo }
  });
}

export function resetPasswordForEmail(email: string) {
  const supabase = getSupabaseClient();
  const redirectTo = typeof window === "undefined" ? undefined : `${window.location.origin}/account/security`;
  return supabase.auth.resetPasswordForEmail(email, { redirectTo });
}

export async function changePassword(newPassword: string, currentPassword?: string) {
  const supabase = getSupabaseClient();

  if (currentPassword) {
    const { data } = await supabase.auth.getSession();
    const email = data.session?.user.email;
    if (email) {
      const reauth = await supabase.auth.signInWithPassword({ email, password: currentPassword });
      if (reauth.error) {
        return reauth;
      }
    }
  }

  return supabase.auth.updateUser({ password: newPassword });
}

export function signOut() {
  return getSupabaseClient().auth.signOut();
}
