// Line icons used across the app. Stroke-only so they take the text colour.

export default function Icon({ name, size = 20 }) {
  const commonProps = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.8",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
  };

  const icons = {
    food: (
      <svg {...commonProps}>
        <path d="M7 3v18" />
        <path d="M4 3v6a3 3 0 0 0 6 0V3" />
        <path d="M17 3v18" />
        <path d="M17 3c2 1.5 3 3.5 3 6v2h-3" />
      </svg>
    ),
    transport: (
      <svg {...commonProps}>
        <path d="M5 17h14l-1-8H6l-1 8Z" />
        <path d="M7 9l1.5-4h7L17 9" />
        <circle cx="8" cy="17" r="1.5" />
        <circle cx="16" cy="17" r="1.5" />
      </svg>
    ),
    bills: (
      <svg {...commonProps}>
        <path d="M13 2 5 13h6l-1 9 8-11h-6l1-9Z" />
      </svg>
    ),
    shopping: (
      <svg {...commonProps}>
        <path d="M5 8h14l-1 12H6L5 8Z" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" />
      </svg>
    ),
    entertainment: (
      <svg {...commonProps}>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m10 9 5 3-5 3V9Z" />
      </svg>
    ),
    health: (
      <svg {...commonProps}>
        <path d="M12 20s-7-4.35-7-10a4 4 0 0 1 7-2.65A4 4 0 0 1 19 10c0 5.65-7 10-7 10Z" />
        <path d="M12 8v6" />
        <path d="M9 11h6" />
      </svg>
    ),
    education: (
      <svg {...commonProps}>
        <path d="m3 9 9-5 9 5-9 5-9-5Z" />
        <path d="M7 11v5c2.5 2 7.5 2 10 0v-5" />
        <path d="M21 9v6" />
      </svg>
    ),
    other: (
      <svg {...commonProps}>
        <circle cx="5" cy="12" r="1" />
        <circle cx="12" cy="12" r="1" />
        <circle cx="19" cy="12" r="1" />
      </svg>
    ),
    balance: (
      <svg {...commonProps}>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7v10" />
        <path d="M15 9.5c-.7-.7-1.7-1-3-1-1.7 0-3 .8-3 2s1.3 2 3 2 3 .8 3 2-1.3 2-3 2c-1.3 0-2.3-.3-3-1" />
      </svg>
    ),
    income: (
      <svg {...commonProps}>
        <path d="M5 15 15 5" />
        <path d="M8 5h7v7" />
        <path d="M19 19H5V5" />
      </svg>
    ),
    expense: (
      <svg {...commonProps}>
        <path d="M5 9 15 19" />
        <path d="M8 19h7v-7" />
        <path d="M19 5H5v14" />
      </svg>
    ),
    budget: (
      <svg {...commonProps}>
        <circle cx="12" cy="12" r="8.5" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    ),
    insight: (
      <svg {...commonProps}>
        <path d="m12 3 1.4 5.6L19 10l-5.6 1.4L12 17l-1.4-5.6L5 10l5.6-1.4L12 3Z" />
      </svg>
    ),
    search: (
      <svg {...commonProps}>
        <circle cx="11" cy="11" r="6.5" />
        <path d="m16 16 5 5" />
      </svg>
    ),
    sun: (
      <svg {...commonProps}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2.5" />
        <path d="M12 19.5V22" />
        <path d="M4.2 4.2l1.8 1.8" />
        <path d="M18 18l1.8 1.8" />
        <path d="M2 12h2.5" />
        <path d="M19.5 12H22" />
        <path d="M4.2 19.8 6 18" />
        <path d="M18 6l1.8-1.8" />
      </svg>
    ),
    moon: (
      <svg {...commonProps}>
        <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z" />
      </svg>
    ),
    user: (
      <svg {...commonProps}>
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5 20c1.2-3.5 4-5.5 7-5.5s5.8 2 7 5.5" />
      </svg>
    ),
    logout: (
      <svg {...commonProps}>
        <path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3" />
        <path d="M15 16l4-4-4-4" />
        <path d="M19 12H9" />
      </svg>
    ),
    home: (
      <svg {...commonProps}>
        <path d="M4 11.5 12 5l8 6.5" />
        <path d="M6 10v9h12v-9" />
        <path d="M10 19v-5h4v5" />
      </svg>
    ),
    dashboard: (
      <svg {...commonProps}>
        <rect x="4" y="4" width="7" height="7" rx="1.5" />
        <rect x="13" y="4" width="7" height="4" rx="1.5" />
        <rect x="13" y="10" width="7" height="10" rx="1.5" />
        <rect x="4" y="13" width="7" height="7" rx="1.5" />
      </svg>
    ),
    reports: (
      <svg {...commonProps}>
        <path d="M4 20h16" />
        <path d="M7 16v-5" />
        <path d="M12 16V7" />
        <path d="M17 16v-8" />
      </svg>
    ),
    plus: (
      <svg {...commonProps}>
        <path d="M12 5v14" />
        <path d="M5 12h14" />
      </svg>
    ),
    download: (
      <svg {...commonProps}>
        <path d="M12 4v11" />
        <path d="m7 10 5 5 5-5" />
        <path d="M5 20h14" />
      </svg>
    ),
    arrow: (
      <svg {...commonProps}>
        <path d="M5 12h14" />
        <path d="m13 6 6 6-6 6" />
      </svg>
    ),
    check: (
      <svg {...commonProps}>
        <path d="m5 12.5 4.5 4.5L19 7.5" />
      </svg>
    ),
    shield: (
      <svg {...commonProps}>
        <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z" />
      </svg>
    ),
    wallet: (
      <svg {...commonProps}>
        <rect x="3" y="6" width="18" height="13" rx="2.5" />
        <path d="M3 10h18" />
        <path d="M16 14.5h2" />
      </svg>
    ),
    back: (
      <svg {...commonProps}>
        <path d="M19 12H5" />
        <path d="m11 6-6 6 6 6" />
      </svg>
    ),
    close: (
      <svg {...commonProps}>
        <path d="M6 6l12 12" />
        <path d="M18 6 6 18" />
      </svg>
    ),
    chevron: (
      <svg {...commonProps}>
        <path d="m6 9 6 6 6-6" />
      </svg>
    ),
    menu: (
      <svg {...commonProps}>
        <path d="M4 7h16" />
        <path d="M4 12h16" />
        <path d="M4 17h10" />
      </svg>
    ),
    bell: (
      <svg {...commonProps}>
        <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15L6 16Z" />
        <path d="M10 20.5a2 2 0 0 0 4 0" />
      </svg>
    ),
    salary: (
      <svg {...commonProps}>
        <rect x="3" y="6" width="18" height="12" rx="2" />
        <circle cx="12" cy="12" r="2.5" />
      </svg>
    ),
  };

  return icons[name] || icons.other;
}
