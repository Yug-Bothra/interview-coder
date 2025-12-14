import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase environment variables!');
  throw new Error('Missing Supabase configuration. Please check your .env file.');
}

// Production-optimized configuration
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    storage: window.localStorage,
    storageKey: 'interviewcoder-auth',
    flowType: 'pkce'
  },
  db: {
    schema: 'public'
  },
  global: {
    headers: {
      'x-application-name': 'InterviewCoder'
    }
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
});

// Preload session on app start
let sessionPromise = null;

export function getSessionPreload() {
  if (!sessionPromise) {
    sessionPromise = supabase.auth.getSession();
  }
  return sessionPromise;
}

// Helper to check if user is authenticated (cached)
let cachedSession = null;
let lastCheck = 0;
const CACHE_DURATION = 5000; // 5 seconds

export async function isAuthenticated() {
  const now = Date.now();
  if (cachedSession && (now - lastCheck) < CACHE_DURATION) {
    return cachedSession;
  }

  const { data: { session } } = await supabase.auth.getSession();
  cachedSession = !!session;
  lastCheck = now;
  return cachedSession;
}

// Clear auth cache
export function clearAuthCache() {
  cachedSession = null;
  lastCheck = 0;
  sessionPromise = null;
}

// Initialize session preload
getSessionPreload();