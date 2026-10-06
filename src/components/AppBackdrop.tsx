export function AppBackdrop() {
  return (
    <div className="app-backdrop" aria-hidden="true">
      <svg viewBox="0 0 440 900" preserveAspectRatio="none" className="app-strands">
        <g className="app-strand app-strand-one"><path d="M-120 180 Q100 80 260 270 T560 210" /><path d="M-120 196 Q100 96 260 286 T560 226" /></g>
        <g className="app-strand app-strand-two"><path d="M540 330 Q270 210 130 480 T-100 570" /><path d="M540 344 Q270 224 130 494 T-100 584" /></g>
        <g className="app-strand app-strand-three"><path d="M-100 720 Q160 540 340 740 T560 670" /><path d="M-100 734 Q160 554 340 754 T560 684" /></g>
      </svg>
    </div>
  );
}