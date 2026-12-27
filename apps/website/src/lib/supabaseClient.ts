import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let supabase: SupabaseClient | null = null;

export const getSupabaseClient = (): SupabaseClient | null => {
  if (supabase) return supabase;

  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('Supabase environment variables are not configured.');
    return null;
  }

  try {
    const url = new URL(supabaseUrl);
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
      console.warn('Invalid Supabase URL. It must start with http:// or https://');
      return null;
    }
    supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, detectSessionInUrl: false, autoRefreshToken: false },
    });
  } catch {
    console.error('Could not initialize the website forms.');
    return null;
  }
  return supabase;
};
