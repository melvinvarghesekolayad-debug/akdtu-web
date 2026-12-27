interface AkdtuLogoProps {
  size?: number;
  variant?: 'default' | 'light';
}

export function AkdtuLogo({ size = 36, variant = 'default' }: AkdtuLogoProps) {
  const bg = variant === 'light' ? '#FFFFFF' : '#0B4F4A';
  const strokeMain = variant === 'light' ? '#0B4F4A' : '#FFFFFF';
  const accent = '#F59E0B';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="40" height="40" rx="10" fill={bg} />
      {/* Parabolic dish curve */}
      <path
        d="M11 23C11 16.9249 15.9249 12 22 12C22 18.0751 17.0751 23 11 23Z"
        fill={strokeMain}
        fillOpacity="0.18"
      />
      <path
        d="M11.5 22.5C15.5 26.5 21.5 26.5 25.5 22.5"
        stroke={strokeMain}
        strokeWidth="2.4"
        strokeLinecap="round"
        transform="rotate(-45 18.5 24.5)"
      />
      {/* Dish stand */}
      <path
        d="M14 29.5H24M19 24.5V29.5"
        stroke={strokeMain}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* LNB arm */}
      <path
        d="M17.5 18.5L23.5 14"
        stroke={strokeMain}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="24" cy="13.5" r="1.8" fill={accent} />
      {/* Signal waves */}
      <path
        d="M27 10.5C28.8 12.1 29.8 14.3 29.8 16.8"
        stroke={accent}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M30.2 8.2C32.8 10.5 34.2 13.7 34.2 17.2"
        stroke={accent}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />
    </svg>
  );
}
