import { useTheme } from '@mui/material'

export const EmptyStateIllustration = () => {
  const { palette } = useTheme()
  const isDark = palette.mode === 'dark'
  const cardBg = isDark ? '#222836' : '#FFFFFF'
  const strokeMuted = isDark
    ? 'rgba(148, 163, 184, 0.28)'
    : 'rgba(100, 116, 139, 0.26)'

  return (
    <svg
      width="84"
      height="72"
      viewBox="0 0 84 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <ellipse
        cx="42"
        cy="62"
        rx="28"
        ry="5"
        fill={palette.primary.main}
        fillOpacity={isDark ? 0.16 : 0.1}
      />
      <rect
        x="16"
        y="12"
        width="52"
        height="40"
        rx="10"
        fill={cardBg}
        stroke={strokeMuted}
        strokeWidth="1.5"
      />
      <path
        d="M16 36H31C32.5 36 33.8 36.8 34.4 38.1C35.4 40.1 37.9 41.5 42 41.5C46.1 41.5 48.6 40.1 49.6 38.1C50.2 36.8 51.5 36 53 36H68"
        stroke={palette.primary.main}
        strokeOpacity="0.65"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M31 23H53M35 28.5H49"
        stroke={strokeMuted}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

export const ProxyStatusIllustration = () => {
  const { palette } = useTheme()
  const isDark = palette.mode === 'dark'
  const cardBg = isDark ? '#222836' : '#FFFFFF'

  return (
    <svg
      width="72"
      height="60"
      viewBox="0 0 72 60"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect
        x="8"
        y="8"
        width="56"
        height="42"
        rx="11"
        fill={cardBg}
        stroke={palette.warning.main}
        strokeOpacity="0.38"
        strokeWidth="1.5"
      />
      <circle
        cx="24"
        cy="29"
        r="5"
        fill={palette.warning.main}
        fillOpacity="0.22"
        stroke={palette.warning.main}
        strokeWidth="1.6"
      />
      <circle
        cx="48"
        cy="29"
        r="5"
        fill={palette.primary.main}
        fillOpacity="0.18"
        stroke={palette.primary.main}
        strokeWidth="1.6"
      />
      <path
        d="M29 29H43"
        stroke={palette.warning.main}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="3 3"
      />
    </svg>
  )
}
