/**
 * Supabase Client Configuration
 *
 * MANUAL SETUP FOR FIGMA MAKE:
 * Replace the values below with your actual Supabase credentials:
 * 1. Go to https://supabase.com/dashboard → select your project
 * 2. Navigate to Settings → API
 * 3. Copy "Project URL" and "anon/public" key
 * 4. Paste them directly below (this is safe for demo/development)
 *
 * NOTE: For production, use environment variables instead of hardcoding.
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// 👇 REPLACE THESE WITH YOUR ACTUAL SUPABASE CREDENTIALS
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://zewfdruirpsbghofspui.supabase.co";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpld2ZkcnVpcnBzYmdob2ZzcHVpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE3NDY0NjEsImV4cCI6MjA4NzMyMjQ2MX0.KkxVd0xIA5OM_TyfWnrzNv7m28LRH6zc04dyg0PI7b8";

/**
 * Helper to check if Supabase is properly configured.
 * Use this to decide whether to call Supabase or fall back to mock data.
 */
export function isSupabaseConfigured(): boolean {
  // Check that credentials exist AND are not placeholder values
  const hasUrl = Boolean(supabaseUrl && supabaseUrl !== "YOUR_SUPABASE_PROJECT_URL");
  const hasKey = Boolean(supabaseAnonKey && supabaseAnonKey !== "YOUR_SUPABASE_ANON_KEY");
  
  // Validate URL format
  const isValidUrl = hasUrl && (supabaseUrl.startsWith('http://') || supabaseUrl.startsWith('https://'));
  
  return isValidUrl && hasKey;
}

/**
 * Supabase client instance.
 * Only created when valid credentials are provided.
 * Always check isSupabaseConfigured() before using this.
 */
export const supabase: SupabaseClient = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey)
  : (null as unknown as SupabaseClient);