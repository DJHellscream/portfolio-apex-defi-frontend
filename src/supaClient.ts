import { createClient } from '@supabase/supabase-js';

// ✅ Single shared client instance
export const supabase = createClient(import.meta.env.VITE_SUPABASE_URL!, import.meta.env.VITE_SUPABASE_ANON_KEY!, {
  // ✅ Performance optimizations
  auth: {
    persistSession: false, // Faster if you don't need auth
    autoRefreshToken: false,
  },
  db: {
    schema: 'public',
  },
  global: {
    headers: {
      Connection: 'keep-alive', // ✅ Only this one is actually beneficial
    },
  },
});
