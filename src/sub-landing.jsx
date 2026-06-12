/* ===== byU 구독 서비스 — 랜딩 / 요금 페이지 ===== */

function Nav({ go }) {
  return (
    <nav className="nav">
      <div className="wrap nav-inner">
        <Logo onClick={() => { window.location.href = 'index.html'; }} />
        <div className="nav-links">
          <a href="index.html">홈</a>
          <a href="#features">기능</a>
          <a href="#how">도입 절차</a>
          <a href="#pricing">요금</a>
        </div>
        <div className="nav-cta">
          <a className="link" onClick={() => go('login')}>로그인</a>
          <button className="btn sm" onClick={() => go('signup')}>무료로 시작</button>
        </div>
      </div>
    </nav>
  );
}

function Hero({ go }) {
  return (
    <header className="hero">
      <div className="wrap hero-grid">
        <div>
          <span className="pill"><span className="dot"></span>30일 무료 체험 · 카드 등록 없이 시작</span>
          <h1>매장에 두는 <em>포토부스</em>,<br />구독으로 시작하세요.</h1>
          <p className="lead">
            설치 한 번이면 끝나는 셀프 포토부스 프로그램. 촬영·인화·QR 공유부터
            원격 관리까지, byU가 매장 운영을 대신 챙깁니다.
          </p>
          <div className="hero-actions">
            <button className="btn lg" onClick={() => go('signup')}>30일 무료로 시작하기</button>
            <a className="btn ghost lg" href="#how">도입 절차 보기</a>
          </div>
          <div className="hero-note">
            <Icon name="check" size={16} stroke={2.5} />
            <span><b>지금 1호점부터</b> — 신용카드 없이 오늘 바로 설치할 수 있어요.</span>
          </div>
        </div>

        <div className="kioskart">
          <div className="frame">
            <div className="glow"></div>
            <div className="kmark">b</div>
            <div className="ktext">BYU PHOTO BOOTH</div>
            <div className="ksub">SELF · STUDIO</div>
            <div className="ktouch">터치하여 시작</div>
          </div>
          <div className="badge-float b1"><span className="ic"><Icon name="printer" size={16} /></span>4×6 즉석 인화</div>
          <div className="badge-float b2"><span className="ic"><Icon name="qr" size={16} /></span>QR 사진 공유</div>
        </div>
      </div>
    </header>
  );
}

const FEATURES = [
  { ic: 'camera', t: '셀프 촬영 플로우', d: '인원 선택 → 레이아웃 → 카운트다운 → 사진 고르기까지, 손님이 혼자서도 막힘없이.' },
  { ic: 'printer', t: '즉석 4×6 인화', d: '인원수에 맞춰 인화 매수가 자동 결정. 다양한 컷 레이아웃을 기본 제공합니다.' },
  { ic: 'qr', t: 'QR 디지털 공유', d: '인화와 동시에 원본을 QR로. 손님은 폰으로 바로 사진을 가져갑니다.' },
  { ic: 'cloud', t: '원격 관리 콘솔', d: '전 매장의 기기 상태·용지·버전을 어디서든 한눈에. 본부에서 통합 관리.' },
  { ic: 'refresh', t: '자동 업데이트', d: '새 버전이 나오면 매장 기기가 알아서 받습니다. 방문 없이 원격 배포.' },
  { ic: 'shield', t: '구독형 라이선스', d: '구독 기간 동안만 활성화. 매장 추가·해지가 클릭 한 번으로 끝납니다.' },
];

function Features() {
  return (
    <section className="section" id="features">
      <div className="wrap">
        <div className="section-head">
          <span className="eyebrow">Features</span>
          <h2>포토부스 매장에 필요한 전부</h2>
          <p>촬영 경험부터 매장 운영까지 — byU 하나로 묶었습니다.</p>
        </div>
        <div className="feat-grid">
          {FEATURES.map((f) => (
            <div className="feat" key={f.t}>
              <div className="ic"><Icon name={f.ic} size={24} /></div>
              <h3>{f.t}</h3>
              <p>{f.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  { n: '01', t: '무료로 가입', d: '이메일과 매장 이름만으로 30일 무료 체험을 시작합니다.' },
  { n: '02', t: '프로그램 설치', d: '대시보드에서 설치 파일을 받아 매장 PC에 설치합니다.' },
  { n: '03', t: '라이선스 입력', d: '발급된 라이선스 키를 넣으면 바로 포토부스가 켜집니다.' },
  { n: '04', t: '운영 시작', d: '손님은 촬영, 사장님은 콘솔에서 원격 관리. 끝.' },
];

function HowItWorks() {
  return (
    <section className="section alt" id="how">
      <div className="wrap">
        <div className="section-head">
          <span className="eyebrow">How it works</span>
          <h2>도입까지 10분이면 충분해요</h2>
          <p>설치 기사도, 복잡한 계약도 없이. 가입하고 받아서 켜면 됩니다.</p>
        </div>
        <div className="steps-row">
          {STEPS.map((s) => (
            <div className="step" key={s.n}>
              <div className="n">{s.n}</div>
              <h4>{s.t}</h4>
              <p>{s.d}</p>
              <div className="bar"><i></i></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Pricing({ go }) {
  return (
    <section className="section" id="pricing">
      <div className="wrap">
        <div className="section-head">
          <span className="eyebrow">Pricing</span>
          <h2>30일 무료, 그다음 합리적인 월 구독</h2>
          <p>체험 기간엔 카드 등록이 필요 없어요. 마음에 들 때 결제하세요.</p>
        </div>
        <div className="price-grid">
          {PLANS.map((p) => (
            <div className={'plan' + (p.featured ? ' featured' : '')} key={p.id}>
              {p.featured && <div className="tag-feat">가장 인기</div>}
              <h3>{p.name}</h3>
              <div className="ptag">{p.tagline}</div>
              <div className="price">
                <span className="amt">{fmtWon(p.price)}</span>
                <span className="per">/ {p.per}</span>
              </div>
              <div className="trial">첫 {TRIAL_DAYS}일 무료</div>
              <ul>
                {p.features.map((f) => (
                  <li key={f}><span className="ck"><Icon name="check" size={16} stroke={3} /></span>{f}</li>
                ))}
              </ul>
              <button className={'btn block' + (p.featured ? '' : ' dark')} onClick={() => go('signup', { plan: p.id })}>
                {p.name}로 무료 시작
              </button>
            </div>
          ))}
        </div>
        <p style={{ textAlign: 'center', color: 'var(--ink-3)', fontSize: '13.5px', marginTop: '24px' }}>
          4대 이상·프랜차이즈 단위 도입은 별도 문의 · 부가세 별도
        </p>
      </div>
    </section>
  );
}

function CtaBand({ go }) {
  return (
    <section className="section">
      <div className="wrap">
        <div className="ctaband">
          <h2>오늘 1호점을 켜보세요</h2>
          <p>30일 무료 체험으로 byU 포토부스를 직접 경험해보세요.</p>
          <button className="btn lg" onClick={() => go('signup')}>무료 체험 시작하기</button>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-inner">
        <Logo onClick={() => { window.location.href = 'index.html'; }} />
        <div className="fl">
          <a href="#features">기능</a>
          <a href="#pricing">요금</a>
          <a href="#how">도입 절차</a>
        </div>
        <div className="cc">© 2026 byU · 바이유포토랩</div>
      </div>
    </footer>
  );
}

function LandingPage({ go }) {
  return (
    <div>
      <Nav go={go} />
      <Hero go={go} />
      <Features />
      <HowItWorks />
      <Pricing go={go} />
      <CtaBand go={go} />
      <Footer />
    </div>
  );
}

window.LandingPage = LandingPage;
