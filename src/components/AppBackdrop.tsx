export function AppBackdrop() {
  return (
    <div className="app-backdrop" aria-hidden="true">
      <div className="app-light-rays" />
      <svg viewBox="0 0 390 624" preserveAspectRatio="none" className="app-strands">
        <defs>
          <linearGradient id="strand-pink" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" className="strand-stop-pink" /><stop offset="100%" className="strand-stop-red" /></linearGradient>
          <linearGradient id="strand-white" x1="100%" y1="0%" x2="0%" y2="100%"><stop offset="0%" className="strand-stop-white" /><stop offset="50%" className="strand-stop-pink" /><stop offset="100%" className="strand-stop-deep" /></linearGradient>
        </defs>
        <g className="app-strand app-strand-one"><path d="M-50 450C50 420 250 580 450 500" /><path d="M-50 460C60 435 260 595 450 515" /></g>
        <g className="app-strand app-strand-two"><path d="M450 150C350 180 150 20 50 100" /><path d="M460 165C360 195 160 35 60 115" /></g>
        <g className="app-strand app-strand-three"><path d="M-20 100C100 250 200 150 410 300" /></g>
      </svg>
    </div>
  );
}