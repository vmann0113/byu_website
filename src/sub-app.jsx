/* ===== byU 구독 서비스 — 라우터 / 마운트 ===== */
function App() {
  const [view, setView] = React.useState(() => {
    const v = localStorage.getItem(SK.view);
    return v || 'landing';
  });
  const [selectedPlanId, setSelectedPlanId] = React.useState('standard');
  const [toastMsg, showToast] = useToast();

  const go = React.useCallback((next, opts = {}) => {
    if (opts.plan) setSelectedPlanId(opts.plan);
    setView(next);
    localStorage.setItem(SK.view, next);
    window.scrollTo(0, 0);
    if (opts.toast) setTimeout(() => showToast(opts.toast), 120);
  }, [showToast]);

  let page;
  if (view === 'signup') page = <SignupPage go={go} selectedPlanId={selectedPlanId} />;
  else if (view === 'login') page = <LoginPage go={go} />;
  else if (view === 'checkout') page = <CheckoutPage go={go} selectedPlanId={selectedPlanId} />;
  else if (view === 'dashboard') page = <DashboardPage go={go} showToast={showToast} />;
  else page = <LandingPage go={go} />;

  return (
    <React.Fragment>
      {page}
      <Toast msg={toastMsg} />
    </React.Fragment>
  );
}

ReactDOM.createRoot(document.getElementById('sub-root')).render(<App />);
