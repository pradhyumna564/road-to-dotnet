/* Site configuration.
   Supabase login is switched on when both values below are filled in.
   Find them in Supabase: Project Settings → API (or "Connect"):
     supabaseUrl      = Project URL, e.g. https://abcdefghijklm.supabase.co
     supabaseAnonKey  = the "anon" / "publishable" key (NOT the service_role / secret key).
   The anon key is designed to be public: Row Level Security (supabase/schema.sql) keeps each user's data private. */
window.SITE_CONFIG = {
  supabaseUrl: 'https://xvpzlyshyyryakbdahot.supabase.co',
  supabaseAnonKey: 'sb_publishable_zwD4xldOEqgz50G9xckvvQ_deWd17CL',
};
