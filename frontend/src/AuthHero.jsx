// Decorative holographic card for the welcome screen.
export default function AuthHero() {
  return (
    <div className="card-stage" aria-hidden="true">
      <div className="holo-card">
        <span className="holo-card-name">SMART EXPENSE</span>
        <span className="holo-card-chip" />
        <span className="holo-card-number">•••• 2026</span>
        <span className="holo-card-rings">
          <span />
          <span />
        </span>
        <span className="holo-card-ksh">KSH</span>
      </div>
    </div>
  );
}
