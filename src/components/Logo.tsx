interface Props { size?: number; className?: string }

export function Logo({ size = 34, className }: Props) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="gfl-heart" x1="10" y1="13" x2="90" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ff6a9c" />
          <stop offset="1" stopColor="#ff2e63" />
        </linearGradient>
      </defs>
      <path
        d="M50 86 C50 86 10 60 10 36 C10 22 20 13 33 13 C41 13 47 17 50 23 C53 17 59 13 67 13 C80 13 90 22 90 36 C90 60 50 86 50 86 Z"
        fill="url(#gfl-heart)"
      />
      <g fill="#180a14">
        <rect x="31" y="42" width="6" height="18" rx="2" />
        <rect x="27" y="46" width="14" height="6" rx="2" />
      </g>
      <circle cx="60" cy="45" r="4.5" fill="#180a14" />
      <circle cx="71" cy="45" r="4.5" fill="#180a14" />
      <rect x="36" y="66" width="5" height="9" rx="2.5" fill="#180a14" />
      <rect x="58" y="66" width="5" height="9" rx="2.5" fill="#180a14" />
    </svg>
  )
}
