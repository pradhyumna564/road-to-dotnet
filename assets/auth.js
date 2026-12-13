/* Login, registration and per-user progress with Supabase (email + password).
   Turned on by filling in assets/config.js. Table + security rules: supabase/schema.sql. */
(() => {
  const cfg = window.SITE_CONFIG || {};
  const enabled = !!(cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase?.createClient);
  const client = enabled
    ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
      // PKCE puts "?code=..." in the query string, which doesn't clash with the site's #/hash routes
      auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
    : null;

  let user = null;
  let recovery = false;
  const listeners = [];
  // Where confirmation / reset emails send people back to (the site root, without any #route)
  const home = () => location.origin + location.pathname;

  async function init() {
    if (!client) return;
    const { data } = await client.auth.getSession();       // also finishes a sign-in coming back from an email link
    user = data.session?.user || null;
    if (/[?&]code=/.test(location.search)) history.replaceState(null, '', home() + location.hash);
    client.auth.onAuthStateChange((event, session) => {
      const before = user?.id;
      user = session?.user || null;
      if (event === 'PASSWORD_RECOVERY') recovery = true;
      if (before !== user?.id || event === 'PASSWORD_RECOVERY') listeners.forEach((f) => f(event));
    });
  }

  const check = ({ data, error }) => { if (error) throw error; return data; };

  window.Auth = {
    enabled,
    init,
    get user() { return user; },
    get recovery() { return recovery; },
    clearRecovery() { recovery = false; },
    onChange(f) { listeners.push(f); },
    displayName() { return user?.user_metadata?.name || user?.email?.split('@')[0] || ''; },

    signUp: async (email, password, name) => check(await client.auth.signUp({
      email, password, options: { emailRedirectTo: home(), data: { name } },
    })),
    signIn: async (email, password) => check(await client.auth.signInWithPassword({ email, password })),
    signOut: async () => check(await client.auth.signOut()),
    resetPassword: async (email) => check(await client.auth.resetPasswordForEmail(email, { redirectTo: home() })),
    updatePassword: async (password) => check(await client.auth.updateUser({ password })),

    // Progress: one row per user in public.user_progress, same JSON shape as data/progress.json
    async loadProgress() {
      const data = check(await client.from('user_progress').select('data').eq('user_id', user.id).maybeSingle());
      return data?.data || null;
    },
    async saveProgress(progress) {
      check(await client.from('user_progress').upsert({ user_id: user.id, data: progress, updated_at: new Date().toISOString() }));
    },
  };
})();
