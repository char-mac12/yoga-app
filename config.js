// Public settings. The anon key is meant to be public: your data is protected
// by the row level security rules in supabase/schema.sql and by sign-ups being off.
// Find both under Supabase > Project Settings > API.
window.YOGA_CONFIG = {
  url: 'YOUR_SUPABASE_URL',
  anonKey: 'YOUR_SUPABASE_ANON_KEY'
};
