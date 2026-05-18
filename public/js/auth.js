const Auth = {
  supabase: null,
  user: null,
  session: null,
  onAuthChange: null,

  init(supabaseUrl, supabaseKey) {
    if (!supabaseUrl || supabaseUrl === 'your_supabase_project_url') {
      console.warn('Supabase not configured — auth disabled');
      return;
    }
    this.supabase = window.supabase.createClient(supabaseUrl, supabaseKey);
    this.supabase.auth.onAuthStateChange((event, session) => {
      this.session = session;
      this.user = session?.user || null;
      if (this.onAuthChange) this.onAuthChange(this.user);
    });
    this.supabase.auth.getSession().then(({ data: { session } }) => {
      this.session = session;
      this.user = session?.user || null;
      if (this.onAuthChange) this.onAuthChange(this.user);
    });
  },

  async signInWithGoogle() {
    if (!this.supabase) {
      UI.showToast('Auth not configured');
      return;
    }
    const { error } = await this.supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin }
    });
    if (error) UI.showToast('Sign in failed: ' + error.message);
  },

  async signOut() {
    if (!this.supabase) return;
    await this.supabase.auth.signOut();
  },

  getToken() {
    return this.session?.access_token || null;
  },

  isSignedIn() {
    return !!this.user;
  }
};
