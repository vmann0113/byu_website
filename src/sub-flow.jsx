/* ===== byU 구독 서비스 — 회원가입 · 로그인 · 결제 ===== */

function AuthShell({ go, children }) {
  return (
    <div className="auth-page">
      <nav className="nav">
        <div className="wrap nav-inner">
          <Logo onClick={() => { window.location.href = 'index.html'; }} />
          <a className="link" style={{ fontSize: 14, color: 'var(--ink-2)' }} onClick={() => go('landing')}>← 구독 안내</a>
        </div>
      </nav>
      <div className="auth-body">{children}</div>
    </div>
  );
}

function SignupPage({ go, selectedPlanId }) {
  const [email, setEmail] = React.useState('');
  const [store, setStore] = React.useState('');
  const [pw, setPw] = React.useState('');
  const [err, setErr] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const plan = PLANS.find((p) => p.id === selectedPlanId) || PLANS[0];

  const submit = async (e) => {
    e.preventDefault();
    if (!email.includes('@')) return setErr('올바른 이메일을 입력해 주세요.');
    if (!store.trim()) return setErr('매장 이름을 입력해 주세요.');
    if (pw.length < 6) return setErr('비밀번호는 6자 이상으로 설정해 주세요.');
    setErr(''); setBusy(true);
    try {
      const res = await byuDB.signUp(email.trim(), pw, store.trim(), plan.id);
      if (res && res.session) {
        go('dashboard', { toast: '30일 무료 체험이 시작되었어요!' });
      } else {
        setBusy(false);
        setErr('가입 확인 메일을 보냈어요. 메일의 링크를 누른 뒤 로그인해 주세요. (테스트 중이면 Supabase → Authentication → Email 에서 "Confirm email"을 꺼두면 바로 로그인됩니다)');
      }
    } catch (e2) {
      setBusy(false);
      if (/registered|already/i.test(e2.message || '')) setErr('이미 가입된 이메일이에요. 로그인해 주세요.');
      else setErr('가입 실패: ' + (e2.message || e2));
    }
  };

  return (
    <AuthShell go={go}>
      <div className="card-panel sm">
        <div className="card-title">무료 체험 시작</div>
        <div className="card-sub">{plan.name} 플랜 · 카드 등록 없이 {TRIAL_DAYS}일 무료</div>
        <form onSubmit={submit}>
          <div className="field">
            <label>이메일</label>
            <input type="email" value={email} placeholder="owner@store.com" onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <label>매장 이름</label>
            <input value={store} placeholder="예) 바이유 강남점" onChange={(e) => setStore(e.target.value)} />
          </div>
          <div className="field">
            <label>비밀번호</label>
            <input type="password" value={pw} placeholder="6자 이상" onChange={(e) => setPw(e.target.value)} />
          </div>
          {err && <div className="err">{err}</div>}
          <button className="btn block lg" type="submit" disabled={busy} style={{ marginTop: 24 }}>{busy ? '가입 중…' : '무료로 시작하기'}</button>
        </form>
        <div className="auth-foot">이미 계정이 있으세요? <a onClick={() => go('login')}>로그인</a></div>
      </div>
    </AuthShell>
  );
}

function LoginPage({ go }) {
  const [email, setEmail] = React.useState('');
  const [pw, setPw] = React.useState('');
  const [err, setErr] = React.useState('');
  const [busy, setBusy] = React.useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr(''); setBusy(true);
    try {
      await byuDB.signIn(email.trim(), pw);
      go('dashboard', { toast: '다시 오신 걸 환영해요!' });
    } catch (e2) {
      setBusy(false);
      setErr('이메일 또는 비밀번호가 일치하지 않아요.');
    }
  };

  return (
    <AuthShell go={go}>
      <div className="card-panel sm">
        <div className="card-title">로그인</div>
        <div className="card-sub">byU 구독 대시보드로 이동합니다.</div>
        <form onSubmit={submit}>
          <div className="field">
            <label>이메일</label>
            <input type="email" value={email} placeholder="owner@store.com" onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <label>비밀번호</label>
            <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} />
          </div>
          {err && <div className="err">{err}</div>}
          <button className="btn block lg" type="submit" disabled={busy} style={{ marginTop: 24 }}>{busy ? '로그인 중…' : '로그인'}</button>
        </form>
        <div className="auth-foot">아직 계정이 없으세요? <a onClick={() => go('signup')}>무료로 시작</a></div>
      </div>
    </AuthShell>
  );
}

function FlowSteps({ active }) {
  const steps = ['플랜 선택', '결제 정보', '완료'];
  return (
    <div className="flow-steps">
      {steps.map((s, i) => (
        <React.Fragment key={s}>
          {i > 0 && <div className="sep"></div>}
          <div className={'fs ' + (i < active ? 'done' : i === active ? 'active' : '')}>
            <span className="num">{i < active ? '✓' : i + 1}</span>
            <span className="lbl">{s}</span>
          </div>
        </React.Fragment>
      ))}
    </div>
  );
}

/* card field formatting helpers */
function formatCard(v) { return v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim(); }
function formatExp(v) { const d = v.replace(/\D/g, '').slice(0, 4); return d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d; }

function CheckoutPage({ go, selectedPlanId }) {
  const [sub, setSub] = React.useState(null);
  React.useEffect(() => { byuDB.mySubscription().then(setSub); }, []);
  const plan = PLANS.find((p) => p.id === (selectedPlanId || (sub && sub.plan))) || PLANS[0];
  const [card, setCard] = React.useState('');
  const [exp, setExp] = React.useState('');
  const [cvc, setCvc] = React.useState('');
  const [name, setName] = React.useState('');
  const [err, setErr] = React.useState('');
  const [busy, setBusy] = React.useState(false);

  const firstBill = sub && sub.status === 'trial' ? sub.trial_ends_at : new Date(Date.now() + TRIAL_DAYS * 86400000).toISOString();

  const submit = async (e) => {
    e.preventDefault();
    if (card.replace(/\s/g, '').length < 15) return setErr('카드 번호를 확인해 주세요.');
    if (exp.length < 5) return setErr('유효기간을 입력해 주세요.');
    if (cvc.length < 3) return setErr('CVC를 입력해 주세요.');
    if (!name.trim()) return setErr('카드 소유자 이름을 입력해 주세요.');
    setErr(''); setBusy(true);
    try {
      await byuDB.updateSubscription({ plan: plan.id, status: 'active', next_billing: firstBill, card_last4: card.replace(/\s/g, '').slice(-4) });
      go('dashboard', { toast: '구독이 시작되었습니다. 감사합니다!' });
    } catch (e2) { setBusy(false); setErr('처리 실패: ' + (e2.message || e2)); }
  };

  return (
    <AuthShell go={go}>
      <div className="card-panel md">
        <FlowSteps active={1} />
        <div className="card-title" style={{ marginTop: 18 }}>결제 정보 입력</div>
        <div className="card-sub">지금 등록해도 <b style={{ color: 'var(--ink)' }}>{fmtDate(firstBill)}</b>까지는 무료예요. 그 전에 해지하면 청구되지 않습니다.</div>

        <div className="co-grid" style={{ marginTop: 26 }}>
          <form onSubmit={submit}>
            <div className="field">
              <label>카드 번호</label>
              <input value={card} placeholder="0000 0000 0000 0000" inputMode="numeric"
                onChange={(e) => setCard(formatCard(e.target.value))} />
            </div>
            <div className="field-row">
              <div className="field">
                <label>유효기간</label>
                <input value={exp} placeholder="MM/YY" inputMode="numeric" onChange={(e) => setExp(formatExp(e.target.value))} />
              </div>
              <div className="field">
                <label>CVC</label>
                <input value={cvc} placeholder="000" inputMode="numeric" maxLength={4}
                  onChange={(e) => setCvc(e.target.value.replace(/\D/g, '').slice(0, 4))} />
              </div>
            </div>
            <div className="field">
              <label>카드 소유자</label>
              <input value={name} placeholder="HONG GILDONG" onChange={(e) => setName(e.target.value)} />
            </div>
            {err && <div className="err">{err}</div>}
            <button className="btn block lg" type="submit" disabled={busy} style={{ marginTop: 22 }}>
              {busy ? '처리 중…' : `${plan.name} 구독 시작`}
            </button>
            <p style={{ fontSize: 12.5, color: 'var(--ink-3)', marginTop: 14, textAlign: 'center' }}>
              데모용 화면입니다 · 실제로 청구되지 않으며 카드 정보는 저장되지 않습니다.
            </p>
          </form>

          <div className="summary">
            <h4>주문 요약</h4>
            <div className="line"><span>플랜</span><span className="v">{plan.name}</span></div>
            <div className="line"><span>{plan.tagline}</span><span className="v">{fmtWon(plan.price)} / {plan.per}</span></div>
            <div className="line"><span>무료 체험</span><span className="v">{TRIAL_DAYS}일</span></div>
            <div className="total"><span>오늘 결제 금액</span><span className="amt">₩0</span></div>
            <div className="trial-note">{fmtDate(firstBill)}부터 {fmtWon(plan.price)} 정기 결제 · 언제든 해지 가능</div>
          </div>
        </div>
      </div>
    </AuthShell>
  );
}

Object.assign(window, { SignupPage, LoginPage, CheckoutPage });
