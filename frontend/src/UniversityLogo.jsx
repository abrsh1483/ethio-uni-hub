export default function UniversityLogo({ size = 76 }) {
  const uid = `iu_logo_${size}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 400 400"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Injibara University Logo"
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        border: "2px solid #facc15",
        boxShadow: "0 0 18px rgba(250, 204, 21, 0.5)",
        background: "#d32f2f",
        display: "block",
        flexShrink: 0,
      }}
    >
      <defs>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4dd0e1" />
          <stop offset="68%" stopColor="#80deea" />
          <stop offset="69%" stopColor="#37474f" />
          <stop offset="82%" stopColor="#cfd8dc" />
          <stop offset="100%" stopColor="#eceff1" />
        </linearGradient>
        <path id={`${uid}_topArc`} d="M 52,200 A 148,148 0 1,1 348,200" fill="none" />
        <path id={`${uid}_botArc`} d="M 352,200 A 152,152 0 1,1 48,200" fill="none" />
      </defs>

      <circle cx="200" cy="200" r="196" fill="#d32f2f" stroke="#111111" strokeWidth="6" />
      <circle cx="200" cy="200" r="154" fill={`url(#${uid}_sky)`} stroke="#111111" strokeWidth="5" />

      <text
        fill="#ffffff"
        fontSize="30"
        fontWeight="bold"
        letterSpacing="2"
        fontFamily="Noto Sans Ethiopic, Nyala, Arial, sans-serif"
      >
        <textPath href={`#${uid}_topArc`} startOffset="50%" textAnchor="middle">
          እንጅባራ ዩንቨርስቲ
        </textPath>
      </text>

      <text
        fill="#ffffff"
        fontSize="28"
        fontWeight="bold"
        letterSpacing="3"
        fontFamily="Arial, sans-serif"
      >
        <textPath href={`#${uid}_botArc`} startOffset="50%" textAnchor="middle">
          INJIBARA UNIVERSITY
        </textPath>
      </text>

      <path
        d="M 102,135 Q 200,82 298,135 Q 200,152 102,135 Z"
        fill="#e6c27a"
        stroke="#111111"
        strokeWidth="3.5"
      />
      <path d="M 185,105 Q 200,72 218,96" fill="#c89d54" stroke="#111111" strokeWidth="3" />
      <line x1="200" y1="143" x2="200" y2="255" stroke="#5d4037" strokeWidth="5" />

      <g transform="translate(200,185)" stroke="#b71c1c" strokeWidth="4.5" fill="none">
        <ellipse cx="0" cy="0" rx="44" ry="15" transform="rotate(-35)" />
        <ellipse cx="0" cy="0" rx="44" ry="15" transform="rotate(35)" />
        <ellipse cx="0" cy="0" rx="44" ry="15" transform="rotate(90)" />
        <circle cx="0" cy="0" r="6" fill="#b71c1c" />
      </g>

      <path
        d="M 188,236 Q 200,225 212,236 L 214,282 Q 200,290 186,282 Z"
        fill="#ffffff"
        stroke="#90a4ae"
        strokeWidth="2.5"
      />

      <g transform="translate(136,274)">
        <rect x="0" y="0" width="128" height="44" rx="4" fill="#fff9c4" stroke="#111111" strokeWidth="3.5" />
        <line x1="64" y1="0" x2="64" y2="44" stroke="#111111" strokeWidth="3.5" />
        <rect x="14" y="8" width="36" height="28" fill="#ffffff" stroke="#111111" strokeWidth="2.5" />
        <rect x="78" y="8" width="36" height="28" fill="#ffffff" stroke="#111111" strokeWidth="2.5" />
        <text x="32" y="29" textAnchor="middle" fill="#c62828" fontSize="22" fontWeight="bold" fontFamily="Georgia, serif">
          I
        </text>
        <text x="96" y="29" textAnchor="middle" fill="#1565c0" fontSize="22" fontWeight="bold" fontFamily="Georgia, serif">
          U
        </text>
      </g>
    </svg>
  );
}