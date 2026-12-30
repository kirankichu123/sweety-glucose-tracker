// Brand mark: heart containing a blood droplet (matches the Sweety mockup)
export function SweetyHeartLogo({ size = 44, variant = 'sidebar' }) {
  const heartColor = variant === 'sidebar' ? '#b9a8ff' : '#5b3df5';
  const dropColor = variant === 'sidebar' ? '#251b5a' : '#251b5a';
  const highlightColor = variant === 'sidebar' ? '#e5deff' : '#9f8bff';

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path
        d="M32 54.5C32 54.5 9 40.3 9 23.8C9 15.8 15.1 10 22.4 10C26.7 10 30.2 12.1 32 15.3C33.8 12.1 37.3 10 41.6 10C48.9 10 55 15.8 55 23.8C55 40.3 32 54.5 32 54.5Z"
        fill={variant === 'sidebar' ? heartColor : 'none'}
        stroke={heartColor}
        strokeWidth={variant === 'sidebar' ? '0' : '5'}
        strokeLinejoin="round"
      />
      <path
        d="M32 21C32 21 24 30.4 24 36.2C24 40.6 27.6 44 32 44C36.4 44 40 40.6 40 36.2C40 30.4 32 21 32 21Z"
        fill={dropColor}
      />
      <path
        d="M28.5 35.5C28.5 37.8 29.8 39.8 31.6 40.5"
        stroke={highlightColor}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

// Auth hero emblem: purple heart with droplet + tiny glucometer
export function SweetyHeroMark() {
  return (
    <div className="hero-logo-wrap">
      <SweetyHeartLogo size={76} variant="hero" />
      <svg width="34" height="44" viewBox="0 0 34 44" fill="none" className="hero-mini-meter" aria-hidden="true">
        <rect x="3" y="4" width="28" height="36" rx="9" fill="#322876" />
        <rect x="7.5" y="9" width="19" height="14" rx="3.5" fill="#e9e6fb" />
        <path d="M17 12c0 0-3.2 3.6-3.2 5.4a3.2 3.2 0 0 0 6.4 0C20.2 15.6 17 12 17 12Z" fill="#5b3df5" />
        <circle cx="17" cy="30" r="3.4" fill="#6f5bff" />
        <rect x="14.5" y="39" width="5" height="4" rx="1" fill="#8b7dff" />
      </svg>
    </div>
  );
}

// Glucometer illustration for the auth page and dashboard status card
export function GlucometerIllustration({
  value = '98',
  unit = 'mg/dl',
  size = 180,
  showCheck = false,
  checkColor = '#16a34a',
  showDroplet = true,
  dropletColor = '#ef4444',
}) {
  return (
    <svg
      width={size}
      height={size * 0.92}
      viewBox="0 0 220 202"
      fill="none"
      aria-hidden="true"
      className="glucometer-svg"
    >
      {/* Soft lavender ground oval */}
      <ellipse cx="106" cy="177" rx="84" ry="15" fill="#d8d4f5" opacity="0.55" />

      {/* Left botanical leaves */}
      <g opacity="0.88">
        <path
          d="M52 162C30 154 16 132 16 108C34 114 48 134 52 162Z"
          fill="#6f9c88"
        />
        <path
          d="M55 156C44 134 45 104 60 88C71 108 69 134 55 156Z"
          fill="#9abca9"
        />
        <path
          d="M46 164C28 164 12 154 8 140C24 138 38 147 46 164Z"
          fill="#b9c8ef"
        />
      </g>

      {/* Right soft leaf */}
      <path
        d="M158 166C174 156 186 138 189 119C172 125 160 143 158 166Z"
        fill="#c6cff7"
        opacity="0.7"
      />

      {/* Floating blood droplet */}
      {showDroplet && (
        <g transform="translate(154, 72)">
          <path
            d="M15 0C15 0 0 17.2 0 26.8C0 35.1 6.7 42 15 42C23.3 42 30 35.1 30 26.8C30 17.2 15 0 15 0Z"
            fill={dropletColor}
          />
          <path
            d="M9.5 25C9.5 28.8 11.4 31.8 14 33"
            stroke="#fff"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.6"
          />
        </g>
      )}

      {/* Test strip sticking out bottom */}
      <rect x="97" y="156" width="16" height="30" rx="3" fill="#4f46a5" />
      <rect x="100" y="160" width="10" height="10" rx="1.5" fill="#e9e6fb" />
      <rect x="100" y="176" width="10" height="6" rx="1.5" fill="#2c2368" />

      {/* Glucometer body */}
      <g transform="rotate(-6 104 96)">
        <rect x="58" y="26" width="90" height="138" rx="30" fill="#292066" />
        <rect x="64" y="30" width="84" height="130" rx="27" fill="#3a2f8f" />
        <rect x="74" y="46" width="64" height="62" rx="12" fill="#e9edfb" />
        <text
          x="106"
          y="83"
          textAnchor="middle"
          fill="#1b1544"
          fontSize={String(value).length > 3 ? '24' : '30'}
          fontWeight="800"
          fontFamily="Plus Jakarta Sans, Inter, sans-serif"
        >
          {value}
        </text>
        <text
          x="106"
          y="99"
          textAnchor="middle"
          fill="#55527a"
          fontSize="11.5"
          fontWeight="600"
          fontFamily="Plus Jakarta Sans, Inter, sans-serif"
        >
          {unit}
        </text>
        {/* Buttons */}
        <circle cx="106" cy="129" r="10.5" fill="#5e52c7" />
        <circle cx="106" cy="129" r="6" fill="#3b3191" />
        <circle cx="84" cy="130" r="4" fill="#6f64d6" />
        <circle cx="128" cy="130" r="4" fill="#6f64d6" />
      </g>

      {/* Optional status checkmark badge */}
      {showCheck && (
        <g transform="translate(142, 124)">
          <circle cx="20" cy="20" r="20" fill="#ffffff" />
          <circle cx="20" cy="20" r="16.5" fill={checkColor} />
          <path
            d="m13 20.5 4.8 4.8L27.5 15"
            stroke="#fff"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  );
}

// Soft lavender leaf accents for empty-state cards
export function EmptyLeavesLeft() {
  return (
    <svg width="78" height="86" viewBox="0 0 78 86" fill="none" className="empty-leaf empty-leaf-left" aria-hidden="true">
      <path d="M28 82C10 66 4 38 14 14C32 32 38 58 28 82Z" fill="#e5e1fa" />
      <path d="M36 82C30 58 38 30 60 12C66 38 56 64 36 82Z" fill="#ece9fb" />
    </svg>
  );
}

export function EmptyLeavesRight() {
  return (
    <svg width="78" height="86" viewBox="0 0 78 86" fill="none" className="empty-leaf empty-leaf-right" aria-hidden="true">
      <path d="M50 82C68 66 74 38 64 14C46 32 40 58 50 82Z" fill="#e5e1fa" />
      <path d="M42 82C48 58 40 30 18 12C12 38 22 64 42 82Z" fill="#ece9fb" />
    </svg>
  );
}
