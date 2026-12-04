import React from 'react';

export const TitleLockupSvg: React.FC = () => (
  <svg
    viewBox="0 0 560 175"
    className="w-[min(86vw,520px)] h-auto drop-shadow-[0_6px_24px_rgba(16,32,38,0.45)]"
    role="img"
    aria-label="Komorebi Paws"
  >
    <defs>
      <linearGradient id="titleCream" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fffdf7" />
        <stop offset="100%" stopColor="#fde68a" />
      </linearGradient>
      <linearGradient id="scarfCoral" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fb7185" />
        <stop offset="100%" stopColor="#e11d48" />
      </linearGradient>
      <linearGradient id="leafJade" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#86efac" />
        <stop offset="100%" stopColor="#10b981" />
      </linearGradient>
    </defs>

    {/* Decorative floating ginkgo/forest leaf behind emblem */}
    <path
      d="M72 44 C50 20, 22 30, 30 58 C36 78, 66 78, 72 44 Z"
      fill="url(#leafJade)"
      stroke="#14332a"
      strokeWidth="2.5"
    />
    <path
      d="M66 50 L44 46"
      stroke="#14332a"
      strokeWidth="2"
      strokeLinecap="round"
    />

    {/* Cute stylized anime cat silhouette perched on the K */}
    <g transform="translate(88, 22)">
      {/* Ears */}
      <path
        d="M8 22 L4 4 L20 14 Z"
        fill="#fff8ee"
        stroke="#1f1924"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M28 14 L44 4 L40 22 Z"
        fill="#f59e6c"
        stroke="#1f1924"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Head */}
      <ellipse
        cx="24"
        cy="26"
        rx="18"
        ry="15"
        fill="#fff8ee"
        stroke="#1f1924"
        strokeWidth="2.5"
      />
      {/* Happy anime eyes */}
      <path
        d="M14 25 Q17 21 20 25"
        fill="none"
        stroke="#1f1924"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M28 25 Q31 21 34 25"
        fill="none"
        stroke="#1f1924"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      {/* Blush */}
      <ellipse cx="12" cy="29" rx="3" ry="1.8" fill="#fda4af" />
      <ellipse cx="36" cy="29" rx="3" ry="1.8" fill="#fda4af" />
      {/* Scarf ribbon */}
      <path
        d="M11 38 Q24 43 37 38 L48 44 Q35 49 20 45 Z"
        fill="url(#scarfCoral)"
        stroke="#1f1924"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </g>

    {/* Bespoke Wordmark */}
    <text
      x="34"
      y="112"
      fontFamily="Outfit, system-ui, sans-serif"
      fontWeight="800"
      fontSize="58"
      letterSpacing="-1.5"
      fill="#162329"
      stroke="#162329"
      strokeWidth="9"
      strokeLinejoin="round"
    >
      Komorebi Paws
    </text>
    <text
      x="34"
      y="112"
      fontFamily="Outfit, system-ui, sans-serif"
      fontWeight="800"
      fontSize="58"
      letterSpacing="-1.5"
      fill="url(#titleCream)"
    >
      Komorebi Paws
    </text>

    {/* Subtle warm divider & subtitle */}
    <path
      d="M36 130 L210 130"
      stroke="#fde68a"
      strokeOpacity="0.65"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <text
      x="36"
      y="154"
      fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
      fontWeight="600"
      fontSize="17"
      letterSpacing="0.4"
      fill="#fef9ec"
    >
      A sky-bound cat journey through the floating canopy
    </text>
  </svg>
);

export const PawHeartIcon: React.FC<{ filled: boolean }> = ({ filled }) => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
    <path
      d="M12 20.5 C12 20.5 4 15.2 4 9.6 C4 6.8 6.2 4.8 8.7 4.8 C10.3 4.8 11.4 5.6 12 6.7 C12.6 5.6 13.7 4.8 15.3 4.8 C17.8 4.8 20 6.8 20 9.6 C20 15.2 12 20.5 12 20.5 Z"
      fill={filled ? '#fb7185' : 'rgba(255,255,255,0.16)'}
      stroke={filled ? '#1e1b24' : 'rgba(255,255,255,0.42)'}
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
  </svg>
);

export const DewIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
    <path
      d="M12 3 C12 3 18.5 10.6 18.5 14.8 C18.5 18.4 15.6 21 12 21 C8.4 21 5.5 18.4 5.5 14.8 C5.5 10.6 12 3 12 3 Z"
      fill="#bae6fd"
      stroke="#0c4a6e"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <circle cx="9.8" cy="14.5" r="1.6" fill="#ffffff" />
  </svg>
);

export const GoldenFishIcon: React.FC<{ active?: boolean }> = ({ active = true }) => (
  <svg viewBox="0 0 28 20" className="w-6 h-4 shrink-0" aria-hidden="true">
    <path
      d="M7 10 L1.5 5.5 L3 10 L1.5 14.5 Z"
      fill={active ? '#f59e0b' : 'rgba(255,255,255,0.2)'}
      stroke={active ? '#451a03' : 'rgba(255,255,255,0.4)'}
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <ellipse
      cx="15.5"
      cy="10"
      rx="9"
      ry="6.2"
      fill={active ? '#fde047' : 'rgba(255,255,255,0.15)'}
      stroke={active ? '#451a03' : 'rgba(255,255,255,0.4)'}
      strokeWidth="1.6"
    />
    {active && <circle cx="19.8" cy="8.8" r="1.3" fill="#451a03" />}
  </svg>
);

export const LeafDashIcon: React.FC<{ ready: boolean }> = ({ ready }) => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
    <path
      d="M19 5 C11 5 6 10 5 19 C14 18 19 13 19 5 Z"
      fill={ready ? '#86efac' : 'rgba(255,255,255,0.22)'}
      stroke={ready ? '#14532d' : 'rgba(255,255,255,0.45)'}
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
  </svg>
);
