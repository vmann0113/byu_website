/* ===== byU 구독 서비스 — 공유 스토어 · 데이터 · 공통 컴포넌트 ===== */

/* ----- 가격 정책 (여기만 고치면 사이트 전체 반영) ----- */
const PLANS = [
  {
    id: 'standard', name: 'Standard', tagline: '매장 1대 운영',
    price: 89000, per: '월 / 매장 1대',
    features: ['포토부스 키오스크 프로그램', '4×6 인화 레이아웃 전체', 'QR 사진 공유', '원격 관리 콘솔', '자동 업데이트', '이메일 지원'],
    featured: false,
  },
  {
    id: 'pro', name: 'Pro', tagline: '여러 매장·우선 지원',
    price: 149000, per: '월 / 매장 3대',
    features: ['Standard의 모든 기능', '매장 최대 3대 연결', '인화지 템플릿 직접 제작', '매출·촬영 통계 리포트', '우선 기술 지원', '신규 기능 우선 제공'],
    featured: true,
  },
];
const TRIAL_DAYS = 30;
const APP_VERSION = '1.4.0';
const DOWNLOAD_URL = 'https://github.com/vmann0113/byu_photolab/releases/latest/download/byU-PhotoBooth-Setup.exe';
const SETUP_FILENAME = 'byU-PhotoBooth-Setup.exe';

/* ----- localStorage 저장소 ("가짜 서버") ----- */
const SK = { acct: 'byu_sub_account', sub: 'byu_sub_subscription', view: 'byu_sub_view' };

function loadJSON(key) { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; } }
function saveJSON(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

const Store = {
  getAccount() { return loadJSON(SK.acct); },
  setAccount(a) { saveJSON(SK.acct, a); },
  getSub() { return loadJSON(SK.sub); },
  setSub(s) { saveJSON(SK.sub, s); },
  clearAll() { localStorage.removeItem(SK.acct); localStorage.removeItem(SK.sub); localStorage.removeItem(SK.view); },
};

/* license key like  BYU-XXXX-XXXX-XXXX */
function genLicense() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const block = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return 'BYU-' + block() + '-' + block() + '-' + block();
}

function daysLeft(isoEnd) {
  const ms = new Date(isoEnd).getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / 86400000));
}
function fmtWon(n) { return '₩' + n.toLocaleString('ko-KR'); }
function fmtDate(iso) {
  const d = new Date(iso);
  return d.getFullYear() + '. ' + (d.getMonth() + 1) + '. ' + d.getDate() + '.';
}

/* ----- 공통 컴포넌트 ----- */
function Logo({ onClick }) {
  return (
    <div className="logo" onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default' }}>
      <div className="glyph">b</div>
      <div className="wordmark">
        <b>byU</b>
        <span>PHOTO BOOTH</span>
      </div>
    </div>
  );
}

const ICONS = {
  camera: 'M4 7h3l1.5-2h7L17 7h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Zm8 3.5A3.5 3.5 0 1 0 12 17a3.5 3.5 0 0 0 0-7Z',
  printer: 'M7 8V4h10v4M7 17H5a1 1 0 0 1-1-1v-5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5a1 1 0 0 1-1 1h-2M7 14h10v6H7z',
  cloud: 'M7 18a4 4 0 0 1-.5-7.97A5.5 5.5 0 0 1 17 9.5a3.5 3.5 0 0 1 .5 6.96',
  download: 'M12 3v11m0 0 4-4m-4 4-4-4M5 19h14',
  shield: 'M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3Z',
  bolt: 'M13 3 4 14h7l-1 7 9-11h-7l1-7Z',
  check: 'M5 12l5 5L20 6',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h3v3h-3zM19 14v6M17 19h3',
  refresh: 'M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2M18 4v5h-5M6 20v-5h5',
};
function Icon({ name, size = 22, stroke = 2 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
      <path d={ICONS[name]} />
    </svg>
  );
}

function Toast({ msg }) {
  if (!msg) return null;
  return <div className="toast">{msg}</div>;
}
function useToast() {
  const [msg, setMsg] = React.useState('');
  const show = React.useCallback((m) => {
    setMsg(m);
    clearTimeout(window.__byuToastT);
    window.__byuToastT = setTimeout(() => setMsg(''), 2200);
  }, []);
  return [msg, show];
}

Object.assign(window, {
  PLANS, TRIAL_DAYS, APP_VERSION, DOWNLOAD_URL, SETUP_FILENAME,
  Store, genLicense, daysLeft, fmtWon, fmtDate,
  Logo, Icon, Toast, useToast,
});
