import { useRef } from "react";

// Decorative hero for the logged-out home page: an editorial headline with
// retro "pixel window" popups that drift with the pointer. Everything inside
// the window layer is aria-hidden; the headline and copy stay readable.

const COIN = [
  "...XX...",
  ".XXXXXX.",
  "XX.XX...",
  ".XXXXX..",
  "...XX.XX",
  "XXXXXXX.",
  "...XX...",
  "........",
];

function PixelCoin({ size = 72 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 8 8"
      shapeRendering="crispEdges"
      fill="currentColor"
      aria-hidden="true"
    >
      {COIN.flatMap((row, y) =>
        [...row].map((cell, x) =>
          cell === "X" ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" /> : null,
        ),
      )}
    </svg>
  );
}

function PixelWindow({ title, className = "", children }) {
  return (
    <div className={`px-window ${className}`}>
      <div className="px-window-bar">
        <span>{title}</span>
        <span>×</span>
      </div>
      {children}
    </div>
  );
}

function Checker({ className, columns, cells }) {
  return (
    <div
      className={`px-checker ${className}`}
      style={{ gridTemplateColumns: `repeat(${columns}, var(--cell))` }}
    >
      {Array.from({ length: cells }, (_, index) => {
        const row = Math.floor(index / columns);
        const column = index % columns;
        return <span key={index} className={(column + row) % 2 === 0 ? "on" : ""} />;
      })}
    </div>
  );
}

export default function AuthHero() {
  const heroRef = useRef(null);

  function handlePointerMove(event) {
    const hero = heroRef.current;
    if (!hero || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const rect = hero.getBoundingClientRect();
    hero.style.setProperty("--mx", ((event.clientX - rect.left) / rect.width - 0.5) * 2);
    hero.style.setProperty("--my", ((event.clientY - rect.top) / rect.height - 0.5) * 2);
  }

  return (
    <section
      className="auth-hero"
      ref={heroRef}
      onPointerMove={handlePointerMove}
      aria-labelledby="hero-title"
    >
      <div className="auth-hero-copy">
        <p className="px-eyebrow">Personal finance, made visible</p>
        <h1 id="hero-title">
          Know where your money goes <em>before it’s gone.</em>
        </h1>
        <p className="auth-hero-lede">
          Log income and expenses, set a monthly budget, and get a clear warning
          the moment your spending starts to drift.
        </p>
        <ul className="auth-hero-points">
          <li>Private account, private data</li>
          <li>Budget alerts</li>
          <li>CSV export</li>
        </ul>
      </div>

      <div className="px-layer" aria-hidden="true">
        <PixelWindow title="BUDGET ALERT" className="w-alert">
          <div className="w-alert-body">
            <span className="w-alert-figure">82%</span>
            <span>OF MAY BUDGET USED</span>
            <div className="px-meter">
              <div style={{ width: "82%" }} />
            </div>
          </div>
        </PixelWindow>

        <PixelWindow title="SYNCING" className="w-sync">
          <div className="w-sync-body">
            <div className="w-sync-row">
              <span>transactions</span>
              <span className="px-chip">128 ROWS</span>
            </div>
            <div className="px-progress">
              <div className="px-progress-fill" />
            </div>
          </div>
        </PixelWindow>

        <PixelWindow title="SAVED" className="w-coin">
          <div className="w-coin-body">
            <PixelCoin />
            <span>+ KSH 2,400</span>
          </div>
        </PixelWindow>

        <PixelWindow title="WARNING · FOOD" className="w-warn">
          <div className="w-warn-body px-glitch">
            OVER BUDGET
            <br />
            BY KSH 365
          </div>
        </PixelWindow>

        <Checker className="checker-a" columns={8} cells={16} />
        <Checker className="checker-b" columns={5} cells={15} />
      </div>
    </section>
  );
}
