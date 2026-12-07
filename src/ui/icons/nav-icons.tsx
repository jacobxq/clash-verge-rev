import { useId } from 'react'

interface ColorfulBadgeProps {
  from: string
  to: string
  children: React.ReactNode
}

const ColorfulBadge = ({ from, to, children }: ColorfulBadgeProps) => {
  const gradId = `cv-nav-${useId().replace(/:/g, '')}`
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ display: 'block', flexShrink: 0 }}
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="2"
          y1="2"
          x2="22"
          y2="22"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={from} />
          <stop offset="100%" stopColor={to} />
        </linearGradient>
      </defs>
      <rect
        x="1.5"
        y="1.5"
        width="21"
        height="21"
        rx="6.5"
        fill={`url(#${gradId})`}
      />
      {children}
    </svg>
  )
}

const MonoFrame = ({ children }: { children: React.ReactNode }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    style={{ display: 'block', flexShrink: 0 }}
  >
    {children}
  </svg>
)

export const NavHomeMono = () => (
  <MonoFrame>
    <path
      d="M4 10.5L12 4L20 10.5V19C20 19.8284 19.3284 20.5 18.5 20.5H5.5C4.67157 20.5 4 19.8284 4 19V10.5Z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9.5 20.5V14.5C9.5 13.9477 9.94772 13.5 10.5 13.5H13.5C14.0523 13.5 14.5 13.9477 14.5 14.5V20.5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </MonoFrame>
)

export const NavHomeColor = () => (
  <ColorfulBadge from="#3B82F6" to="#2563EB">
    <path
      d="M6.5 11.4L12 6.8L17.5 11.4V16.8C17.5 17.3523 17.0523 17.8 16.5 17.8H13.8V14C13.8 13.5582 13.4418 13.2 13 13.2H11C10.5582 13.2 10.2 13.5582 10.2 14V17.8H7.5C6.94772 17.8 6.5 17.3523 6.5 16.8V11.4Z"
      fill="#FFFFFF"
    />
  </ColorfulBadge>
)

export const NavProxiesMono = () => (
  <MonoFrame>
    <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.8" />
    <path
      d="M3.8 12H20.2M12 3.5C14.2 5.9 15.4 8.85 15.4 12C15.4 15.15 14.2 18.1 12 20.5C9.8 18.1 8.6 15.15 8.6 12C8.6 8.85 9.8 5.9 12 3.5Z"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </MonoFrame>
)

export const NavProxiesColor = () => (
  <ColorfulBadge from="#0EA5E9" to="#0284C7">
    <circle cx="12" cy="12" r="5.6" stroke="#FFFFFF" strokeWidth="1.6" />
    <path
      d="M6.6 12H17.4M12 6.4C13.5 8.1 14.3 10 14.3 12C14.3 14 13.5 15.9 12 17.6C10.5 15.9 9.7 14 9.7 12C9.7 10 10.5 8.1 12 6.4Z"
      stroke="#FFFFFF"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
  </ColorfulBadge>
)

export const NavProfilesMono = () => (
  <MonoFrame>
    <rect
      x="4.5"
      y="4.5"
      width="15"
      height="6"
      rx="2"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <rect
      x="4.5"
      y="13.5"
      width="15"
      height="6"
      rx="2"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <circle cx="8" cy="7.5" r="1" fill="currentColor" />
    <circle cx="8" cy="16.5" r="1" fill="currentColor" />
    <path
      d="M11.5 7.5H16.5M11.5 16.5H16.5"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </MonoFrame>
)

export const NavProfilesColor = () => (
  <ColorfulBadge from="#10B981" to="#059669">
    <rect x="6.2" y="6.5" width="11.6" height="4.4" rx="1.6" fill="#FFFFFF" />
    <rect
      x="6.2"
      y="13.1"
      width="11.6"
      height="4.4"
      rx="1.6"
      fill="#FFFFFF"
      fillOpacity="0.88"
    />
    <circle cx="8.6" cy="8.7" r="0.9" fill="#059669" />
    <circle cx="8.6" cy="15.3" r="0.9" fill="#059669" />
  </ColorfulBadge>
)

export const NavConnectionsMono = () => (
  <MonoFrame>
    <path
      d="M7 7H17M17 7L14 4M17 7L14 10"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M17 17H7M7 17L10 14M7 17L10 20"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </MonoFrame>
)

export const NavConnectionsColor = () => (
  <ColorfulBadge from="#6366F1" to="#4F46E5">
    <path
      d="M7.5 9H16.5M16.5 9L14 6.6M16.5 9L14 11.4"
      stroke="#FFFFFF"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16.5 15H7.5M7.5 15L10 12.6M7.5 15L10 17.4"
      stroke="#FFFFFF"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </ColorfulBadge>
)

export const NavRulesMono = () => (
  <MonoFrame>
    <circle cx="6.5" cy="6.5" r="2.2" stroke="currentColor" strokeWidth="1.8" />
    <circle
      cx="17.5"
      cy="6.5"
      r="2.2"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <circle cx="12" cy="17.5" r="2.2" stroke="currentColor" strokeWidth="1.8" />
    <path
      d="M8.7 6.5H15.3M12 15.3V11.2C12 9.6 10.8 8.6 9.3 8.1M12 11.2C12 9.6 13.2 8.6 14.7 8.1"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </MonoFrame>
)

export const NavRulesColor = () => (
  <ColorfulBadge from="#F59E0B" to="#D97706">
    <circle cx="7.5" cy="8" r="1.8" fill="#FFFFFF" />
    <circle cx="16.5" cy="8" r="1.8" fill="#FFFFFF" />
    <circle cx="12" cy="16.6" r="1.8" fill="#FFFFFF" />
    <path
      d="M12 14.8V11.4C12 9.8 10.4 8.6 9.2 8.3M12 11.4C12 9.8 13.6 8.6 14.8 8.3"
      stroke="#FFFFFF"
      strokeWidth="1.65"
      strokeLinecap="round"
    />
  </ColorfulBadge>
)

export const NavLogsMono = () => (
  <MonoFrame>
    <rect
      x="4.5"
      y="4.5"
      width="15"
      height="15"
      rx="3"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <path
      d="M8.5 9.5L10.8 11.8L8.5 14.1M12.5 14.5H15.8"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </MonoFrame>
)

export const NavLogsColor = () => (
  <ColorfulBadge from="#14B8A6" to="#0D9488">
    <path
      d="M8 9.2L10.8 12L8 14.8M12.5 15H16.2"
      stroke="#FFFFFF"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </ColorfulBadge>
)

export const NavSettingsMono = () => (
  <MonoFrame>
    <path
      d="M5 7.5H19M5 12H19M5 16.5H19"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <circle
      cx="9"
      cy="7.5"
      r="2"
      fill="var(--surface-sidebar, #fff)"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <circle
      cx="15"
      cy="12"
      r="2"
      fill="var(--surface-sidebar, #fff)"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <circle
      cx="10.5"
      cy="16.5"
      r="2"
      fill="var(--surface-sidebar, #fff)"
      stroke="currentColor"
      strokeWidth="1.8"
    />
  </MonoFrame>
)

export const NavSettingsColor = () => (
  <ColorfulBadge from="#64748B" to="#475569">
    <path
      d="M6.8 8.2H17.2M6.8 12H17.2M6.8 15.8H17.2"
      stroke="#FFFFFF"
      strokeOpacity="0.65"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <circle cx="9.6" cy="8.2" r="1.8" fill="#FFFFFF" />
    <circle cx="14.4" cy="12" r="1.8" fill="#FFFFFF" />
    <circle cx="10.4" cy="15.8" r="1.8" fill="#FFFFFF" />
  </ColorfulBadge>
)

export const NavAppProxyMono = () => (
  <MonoFrame>
    <rect
      x="4"
      y="4"
      width="6.5"
      height="6.5"
      rx="1.6"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <rect
      x="13.5"
      y="4"
      width="6.5"
      height="6.5"
      rx="1.6"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <rect
      x="4"
      y="13.5"
      width="6.5"
      height="6.5"
      rx="1.6"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <path
      d="M14.2 16.75H19.8M17.4 14.3L20 16.75L17.4 19.2"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </MonoFrame>
)

export const NavAppProxyColor = () => (
  <ColorfulBadge from="#14B8A6" to="#0D9488">
    <rect x="5.8" y="5.8" width="5.2" height="5.2" rx="1.4" fill="#FFFFFF" />
    <rect
      x="13"
      y="5.8"
      width="5.2"
      height="5.2"
      rx="1.4"
      fill="#FFFFFF"
      fillOpacity="0.82"
    />
    <rect
      x="5.8"
      y="13"
      width="5.2"
      height="5.2"
      rx="1.4"
      fill="#FFFFFF"
      fillOpacity="0.82"
    />
    <path
      d="M13.2 15.6H18.2M16.2 13.5L18.4 15.6L16.2 17.7"
      stroke="#FFFFFF"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </ColorfulBadge>
)
