import { Box, Typography } from '@mui/material'
import { useId } from 'react'

interface BrandMarkProps {
  isDark?: boolean
  size?: number
}

export const BrandMark = ({ isDark = false, size = 30 }: BrandMarkProps) => {
  const rawId = useId()
  const cleanId = rawId.replace(/:/g, '')
  const bgId = `vs-mark-bg-${cleanId}`
  const leftId = `vs-mark-left-${cleanId}`
  const rightId = `vs-mark-right-${cleanId}`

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
          <stop offset="0%" stopColor={isDark ? '#0B1224' : '#0F172A'} />
          <stop offset="60%" stopColor={isDark ? '#1E40AF' : '#1E3A8A'} />
          <stop offset="100%" stopColor={isDark ? '#2563EB' : '#1D4ED8'} />
        </linearGradient>
        <linearGradient
          id={leftId}
          x1="8"
          y1="10"
          x2="18"
          y2="28"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#BFDBFE" />
        </linearGradient>
        <linearGradient
          id={rightId}
          x1="28"
          y1="10"
          x2="18"
          y2="28"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="32" height="32" rx="9" fill={`url(#${bgId})`} />
      <rect
        x="2.5"
        y="2.5"
        width="31"
        height="31"
        rx="8.5"
        stroke="#60A5FA"
        strokeOpacity="0.3"
        strokeWidth="1"
      />
      <path
        d="M8.5 10.5H13.8L18 20.5L15.4 27L8.5 10.5Z"
        fill={`url(#${leftId})`}
      />
      <path
        d="M27.5 10.5H22.2L18 20.5L15.4 27H18.2L27.5 10.5Z"
        fill={`url(#${rightId})`}
      />
      <path
        d="M18 10.5L20.8 14.8L18 20.5L15.2 14.8L18 10.5Z"
        fill="#E0F2FE"
        fillOpacity="0.92"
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
      gap: 0.5,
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
      Proxy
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
      Deck
    </Typography>
  </Box>
)
