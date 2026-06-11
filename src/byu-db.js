/* =====================================================================
   byU — Supabase 클라이언트 + 데이터 레이어
   가입/로그인(Auth), 구독(subscribers), 대여사례(portfolio), 어드민
   supabase-js v2 (CDN)로 로드된 window.supabase 사용
   ===================================================================== */
(function () {
  const cfg = window.BYU_SUPABASE || {};
  const sb = window.supabase.createClient(cfg.url, cfg.anonKey);

  function genLicense() {
    const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const b = () => Array.from({ length: 4 }, () => c[Math.floor(Math.random() * c.length)]).join('');
    return 'BYU-' + b() + '-' + b() + '-' + b();
  }

  const byuDB = {
    sb,

    /* ----- Auth ----- */
    async signUp(email, password, storeName, planId) {
      // 구독자 행은 DB 트리거(handle_new_user)가 가입 즉시 자동 생성
      const { data, error } = await sb.auth.signUp({
        email, password,
        options: { data: { store_name: storeName, plan: planId || 'standard' } },
      });
      if (error) throw error;
      return data;   // { user, session } — session 이 null 이면 이메일 확인 필요
    },
    async signIn(email, password) {
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      return data.user;
    },
    async signOut() { await sb.auth.signOut(); },
    async currentUser() {
      const { data } = await sb.auth.getUser();
      return data ? data.user : null;
    },
    onAuth(cb) { return sb.auth.onAuthStateChange((_e, session) => cb(session ? session.user : null)); },

    /* ----- 구독 ----- */
    async mySubscription() {
      const u = await this.currentUser();
      if (!u) return null;
      const { data } = await sb.from('subscribers').select('*').eq('id', u.id).single();
      if (data) return data;
      // 행이 없으면 자동 생성 (이전 가입자 / 트리거 누락 대비)
      const meta = u.user_metadata || {};
      const ins = {
        id: u.id, email: u.email,
        store_name: meta.store_name || '내 매장',
        plan: meta.plan || 'standard',
        status: 'trial', license: genLicense(),
      };
      const { data: created, error } = await sb.from('subscribers').insert(ins).select().single();
      if (error) return null;
      return created;
    },
    async updateSubscription(patch) {
      const u = await this.currentUser();
      if (!u) throw new Error('로그인이 필요합니다.');
      const { data, error } = await sb.from('subscribers').update(patch).eq('id', u.id).select().single();
      if (error) throw error;
      return data;
    },

    /* ----- 대여 사례 ----- */
    async listPortfolio(all) {
      let q = sb.from('portfolio').select('*').order('sort', { ascending: true }).order('created_at', { ascending: false });
      if (!all) q = q.eq('published', true);
      const { data, error } = await q;
      if (error) throw error;
      return data || [];
    },
    async addPortfolio(item) {
      const { data, error } = await sb.from('portfolio').insert(item).select().single();
      if (error) throw error;
      return data;
    },
    async updatePortfolio(id, patch) {
      const { data, error } = await sb.from('portfolio').update(patch).eq('id', id).select().single();
      if (error) throw error;
      return data;
    },
    async removePortfolio(id) {
      const { error } = await sb.from('portfolio').delete().eq('id', id);
      if (error) throw error;
    },
    async uploadImage(file) {
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
      const path = 'case-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7) + '.' + ext;
      const { error } = await sb.storage.from('portfolio').upload(path, file, { upsert: false });
      if (error) throw error;
      const { data } = sb.storage.from('portfolio').getPublicUrl(path);
      return data.publicUrl;
    },

    /* ----- 어드민 ----- */
    async isAdmin() {
      const u = await this.currentUser();
      if (!u) return false;
      const { data } = await sb.from('admins').select('id').eq('id', u.id).maybeSingle();
      return !!data;
    },
    async listSubscribers() {
      const { data, error } = await sb.from('subscribers').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },

    genLicense,
  };

  window.byuDB = byuDB;
})();
