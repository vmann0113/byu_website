/* ===== byU 구독 서비스 — 구독 대시보드 (Supabase) ===== */

function DashboardPage({ go, showToast }) {
  const [sub, setSub] = React.useState(undefined); // undefined=로딩, null=없음
  const [user, setUser] = React.useState(null);

  const load = React.useCallback(async () => {
    const u = await byuDB.currentUser();
    setUser(u);
    if (!u) { setSub(null); return; }
    const s = await byuDB.mySubscription();
    setSub(s || null);
  }, []);
  React.useEffect(() => { load(); }, [load]);

  if (sub === undefined) {
    return (
      <AuthShell go={go}>
        <div className="card-panel sm" style={{ textAlign: 'center' }}>
          <div className="card-sub">불러오는 중…</div>
        </div>
      </AuthShell>
    );
  }

  if (!user || !sub) {
    return (
      <AuthShell go={go}>
        <div className="card-panel sm" style={{ textAlign: 'center' }}>
          <div className="card-title">로그인이 필요해요</div>
          <div className="card-sub">먼저 무료 체험을 시작하거나 로그인해 주세요.</div>
          <button className="btn block lg" style={{ marginTop: 22 }} onClick={() => go('signup')}>무료로 시작</button>
          <div className="auth-foot" style={{ marginTop: 16 }}>이미 계정이 있으세요? <a onClick={() => go('login')}>로그인</a></div>
        </div>
      </AuthShell>
    );
  }

  const plan = PLANS.find((p) => p.id === sub.plan) || PLANS[0];
  const isTrial = sub.status === 'trial';
  const dleft = daysLeft(sub.trial_ends_at);

  const copyLicense = () => {
    navigator.clipboard && navigator.clipboard.writeText(sub.license);
    showToast('라이선스 키가 복사되었어요');
  };
  const download = () => {
    showToast('설치 파일을 받는 중이에요…');
    const a = document.createElement('a');
    a.href = DOWNLOAD_URL; a.download = SETUP_FILENAME;
    document.body.appendChild(a); a.click(); a.remove();
  };
  const logout = async () => { await byuDB.signOut(); go('landing'); };
  const cancel = async () => {
    const next = await byuDB.updateSubscription({ status: 'canceled' });
    setSub(next); showToast('구독이 해지 예약되었습니다');
  };
  const resume = async () => {
    const next = await byuDB.updateSubscription({ status: 'trial' });
    setSub(next); showToast('구독이 재개되었어요');
  };

  return (
    <div className="dash">
      <div className="dash-top">
        <div className="wrap dash-top-inner">
          <Logo onClick={() => go('landing')} />
          <div className="dash-user">
            <div className="av">{(sub.store_name || sub.email || 'B')[0].toUpperCase()}</div>
            <div>
              <div className="nm">{sub.store_name}</div>
              <div className="em">{sub.email}</div>
            </div>
            <button className="btn ghost sm" style={{ marginLeft: 14 }} onClick={logout}>로그아웃</button>
          </div>
        </div>
      </div>

      <div className="dash-body">
        <div className="wrap">
          <div className={'status-banner ' + (isTrial ? 'trial' : 'active')}>
            <div className="ring">
              <span className="d">{isTrial ? dleft : '∞'}</span>
              <span className="u">{isTrial ? 'DAYS' : 'ACTIVE'}</span>
            </div>
            <div style={{ flex: 1 }}>
              <div className="st-main">
                {sub.status === 'trial' && `무료 체험 중 · ${plan.name}`}
                {sub.status === 'active' && `구독 중 · ${plan.name}`}
                {sub.status === 'canceled' && '구독 해지 예약됨'}
              </div>
              <div className="st-sub">
                {sub.status === 'trial' && `${fmtDate(sub.trial_ends_at)}까지 무료예요. 이후 ${fmtWon(plan.price)}/${plan.per} 결제됩니다.`}
                {sub.status === 'active' && `다음 결제일 ${fmtDate(sub.next_billing || sub.trial_ends_at)} · ${fmtWon(plan.price)}`}
                {sub.status === 'canceled' && `${fmtDate(sub.trial_ends_at)}까지 이용할 수 있어요.`}
              </div>
            </div>
            {isTrial && <button className="btn" onClick={() => go('checkout', { plan: plan.id })}>지금 정식 구독</button>}
            {sub.status === 'canceled' && <button className="btn dark" onClick={resume}>구독 재개</button>}
          </div>

          <div className="dash-grid">
            <div className="dl-box">
              <div className="dl-head">
                <div className="dl-ic"><Icon name="download" size={22} /></div>
                <div>
                  <h3>byU 포토부스 설치하기</h3>
                  <div className="ver">Windows · 버전 {APP_VERSION}</div>
                </div>
              </div>
              <div className="dl-meta">
                <div className="m"><div className="k">FILE</div><div className="v">Setup .exe</div></div>
                <div className="m"><div className="k">SIZE</div><div className="v">약 95 MB</div></div>
                <div className="m"><div className="k">OS</div><div className="v">Windows 10/11</div></div>
              </div>
              <button className="btn lg" style={{ position: 'relative', background: '#fff', color: 'var(--ink-dark)', boxShadow: 'none' }} onClick={download}>
                <Icon name="download" size={18} /> 설치 파일 다운로드
              </button>
              <p style={{ position: 'relative', fontSize: 12.5, color: 'rgba(255,255,255,0.55)', marginTop: 14 }}>
                {SETUP_FILENAME}
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div className="dash-card">
                <h3>라이선스 키</h3>
                <p style={{ fontSize: 14, color: 'var(--ink-2)', margin: '6px 0 16px' }}>설치 후 프로그램에 입력하면 활성화됩니다.</p>
                <div className="license">
                  <code>{sub.license}</code>
                  <button className="copy" onClick={copyLicense}>복사</button>
                </div>
              </div>

              <div className="dash-card">
                <h3>구독 정보</h3>
                <div style={{ marginTop: 12 }}>
                  <div className="kv-row"><span className="k">플랜</span><span className="v">{plan.name} · {fmtWon(plan.price)}</span></div>
                  <div className="kv-row"><span className="k">상태</span><span className="v">{isTrial ? <span className="badge-ok">무료 체험</span> : sub.status === 'active' ? <span className="badge-ok">구독 중</span> : '해지 예약'}</span></div>
                  <div className="kv-row"><span className="k">{isTrial ? '체험 종료' : '다음 결제'}</span><span className="v">{fmtDate(isTrial ? sub.trial_ends_at : (sub.next_billing || sub.trial_ends_at))}</span></div>
                  {sub.card_last4 && <div className="kv-row"><span className="k">결제 수단</span><span className="v">•••• {sub.card_last4}</span></div>}
                </div>
                {sub.status !== 'canceled' && (
                  <button className="btn ghost sm" style={{ marginTop: 16 }} onClick={cancel}>구독 해지</button>
                )}
              </div>
            </div>
          </div>

          <div className="dash-card" style={{ marginTop: 22, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 18, flexWrap: 'wrap' }}>
            <div>
              <h3>설치가 처음이신가요?</h3>
              <p style={{ fontSize: 14, color: 'var(--ink-2)', marginTop: 6 }}>다운로드 → 설치 → 라이선스 키 입력, 3단계면 끝나요. 막히면 언제든 문의해 주세요.</p>
            </div>
            <button className="btn ghost" onClick={() => go('landing')}>도입 가이드 보기</button>
          </div>
        </div>
      </div>
    </div>
  );
}

window.DashboardPage = DashboardPage;
