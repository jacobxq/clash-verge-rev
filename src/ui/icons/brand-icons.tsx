import { Box, Typography } from '@mui/material'
import { useId } from 'react'

interface BrandMarkProps {
  isDark?: boolean
  size?: number
}

export const BrandMark = ({ isDark = false, size = 30 }: BrandMarkProps) => {
  const rawId = useId()
  const cleanId = rawId.replace(/:/g, '')
  const bgId = `cf-mark-bg-${cleanId}`
  const whiteId = `cf-mark-white-${cleanId}`
  const tealId = `cf-mark-teal-${cleanId}`
  const amberId = `cf-mark-amber-${cleanId}`

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ flexShrink: 0, display: 'block' }}
    >
      <defs>
        <linearGradient
          id={bgId}
          x1="3"
          y1="3"
          x2="33"
          y2="33"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={isDark ? '#080E13' : '#0B1218'} />
          <stop offset="56%" stopColor={isDark ? '#0D262B' : '#0F2D33'} />
          <stop offset="100%" stopColor={isDark ? '#0F766E' : '#0D9488'} />
        </linearGradient>
        <linearGradient
          id={whiteId}
          x1="9"
          y1="9"
          x2="23"
          y2="27"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#CCFBF1" />
        </linearGradient>
        <linearGradient
          id={tealId}
          x1="18"
          y1="18"
          x2="28"
          y2="18"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#99F6E4" />
          <stop offset="100%" stopColor="#2DD4BF" />
        </linearGradient>
        <linearGradient
          id={amberId}
          x1="13.5"
          y1="16"
          x2="17.5"
          y2="20"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="32"
        height="32"
        rx="8.5"
        fill={`url(#${bgId})`}
      />
      <rect
        x="2.5"
        y="2.5"
        width="31"
        height="31"
        rx="8"
        stroke="#5EEAD4"
        strokeOpacity="0.24"
        strokeWidth="1"
      />
      <path
        d="M 21.9 11.2 C 18.6 8.6, 10.1 9.7, 10.1 18 C 10.1 26.3, 18.6 27.4, 21.9 24.8"
        fill="none"
        stroke={`url(#${whiteId})`}
        strokeWidth="3.9"
        strokeLinecap="round"
      />
      <circle cx="15.6" cy="18" r="1.9" fill={`url(#${amberId})`} />
      <path
        d="M 20.3 18 H 24.1"
        fill="none"
        stroke={`url(#${tealId})`}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M 22.6 14.3 L 28.1 18 L 22.6 21.7 L 23.8 18 Z"
        fill={`url(#${tealId})`}
      />
    </svg>
  )
}

export const BrandWordmark = () => (
  <Box
    className="the-wordmark"
    sx={{
      display: 'flex',
      alignItems: 'baseline',
      gap: 0.35,
      minWidth: 0,
      overflow: 'hidden',
      whiteSpace: 'nowrap',
    }}
  >
    <Typography
      component="span"
      sx={{
        fontSize: 15,
        fontWeight: 700,
        letterSpacing: '-0.02em',
        color: 'text.primary',
        lineHeight: 1.1,
      }}
    >
      Clash
    </Typography>
    <Typography
      component="span"
      sx={{
        fontSize: 15,
        fontWeight: 600,
        letterSpacing: '-0.01em',
        color: 'primary.main',
        lineHeight: 1.1,
      }}
    >
      Flow
    </Typography>
  </Box>
)
