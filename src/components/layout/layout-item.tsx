import {
  alpha,
  Box,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
} from '@mui/material'
import type { ReactNode } from 'react'
import { useMatch, useNavigate, useResolvedPath } from 'react-router'

import type { SortableItemRenderProps } from '@/components/base/sortable-item'
import { useVerge } from '@/hooks/use-verge'

interface Props {
  to: string
  children: string
  icon: ReactNode[]
  badge?: string | number
  sortable?: SortableItemRenderProps
}

export const LayoutItem = (props: Props) => {
  const { to, children, icon, badge, sortable } = props
  const { verge } = useVerge()
  const { menu_icon } = verge ?? {}
  const navCollapsed = verge?.collapse_navbar ?? false
  const resolved = useResolvedPath(to)
  const match = useMatch({ path: resolved.pathname, end: true })
  const navigate = useNavigate()

  const effectiveMenuIcon =
    navCollapsed && menu_icon === 'disable' ? 'monochrome' : menu_icon

  const button = (
    <ListItemButton
      ref={sortable?.handleRef}
      selected={!!match}
      aria-label={navCollapsed ? children : undefined}
      onClick={() => navigate(to)}
      sx={[
        {
          position: 'relative',
          borderRadius: '10px',
          minHeight: navCollapsed ? 44 : 38,
          height: navCollapsed ? 44 : 38,
          width: navCollapsed ? 48 : '100%',
          mx: navCollapsed ? 'auto' : 0,
          px: navCollapsed ? 0 : 1.35,
          gap: navCollapsed ? 0 : 1.15,
          justifyContent: navCollapsed ? 'center' : 'flex-start',
          cursor: 'pointer',
          transition:
            'background-color 140ms cubic-bezier(0.2, 0, 0, 1), color 140ms cubic-bezier(0.2, 0, 0, 1), transform 100ms cubic-bezier(0.2, 0, 0, 1)',
          '&:active': {
            transform: 'scale(0.985)',
          },
          '& .MuiListItemText-root': {
            display: navCollapsed ? 'none' : 'block',
            margin: 0,
            minWidth: 0,
            flex: 1,
          },
          '& .MuiListItemText-primary': {
            color: 'text.secondary',
            fontWeight: 600,
            fontSize: '0.86rem',
            lineHeight: 1.3,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            transition: 'color 140ms cubic-bezier(0.2, 0, 0, 1)',
          },
        },
        ({ palette: { mode, primary, text } }) => {
          const selectedBg =
            mode === 'light'
              ? alpha(primary.main, 0.12)
              : alpha(primary.main, 0.2)
          const selectedHoverBg =
            mode === 'light'
              ? alpha(primary.main, 0.16)
              : alpha(primary.main, 0.26)

          return {
            '&:hover': {
              bgcolor:
                mode === 'light'
                  ? 'rgba(15, 23, 42, 0.045)'
                  : 'rgba(248, 250, 252, 0.06)',
            },
            '&:hover .MuiListItemText-primary': {
              color: text.primary,
            },
            '& .MuiListItemIcon-root': {
              color: 'text.secondary',
              transition: 'color 140ms cubic-bezier(0.2, 0, 0, 1)',
            },
            '&:hover .MuiListItemIcon-root': {
              color: text.primary,
            },
            '&.Mui-selected': {
              bgcolor: selectedBg,
            },
            '&.Mui-selected:hover': {
              bgcolor: selectedHoverBg,
            },
            '&.Mui-selected .MuiListItemText-primary': {
              color: mode === 'light' ? primary.dark : '#FFFFFF',
              fontWeight: 700,
            },
            '&.Mui-selected .MuiListItemIcon-root': {
              color: primary.main,
            },
            '&.Mui-selected::before': {
              content: '""',
              position: 'absolute',
              left: 3,
              top: '50%',
              transform: 'translateY(-50%)',
              width: 3,
              height: navCollapsed ? 18 : 16,
              borderRadius: '9999px',
              backgroundColor: primary.main,
            },
          }
        },
      ]}
    >
      {(effectiveMenuIcon === 'monochrome' || !effectiveMenuIcon) && (
        <ListItemIcon
          sx={{
            minWidth: 20,
            justifyContent: 'center',
            cursor: 'inherit',
          }}
        >
          {icon[0]}
        </ListItemIcon>
      )}
      {effectiveMenuIcon === 'colorful' && (
        <ListItemIcon
          sx={{
            minWidth: 24,
            justifyContent: 'center',
            cursor: 'inherit',
          }}
        >
          {icon[1]}
        </ListItemIcon>
      )}
      <ListItemText primary={children} />
      {!navCollapsed && badge !== undefined && (
        <Box
          component="span"
          sx={(theme) => ({
            px: 0.75,
            py: 0.1,
            borderRadius: '9999px',
            fontSize: '0.68rem',
            fontWeight: 700,
            fontVariantNumeric: 'tabular-nums',
            lineHeight: 1.45,
            flexShrink: 0,
            bgcolor: match
              ? alpha(theme.palette.primary.main, 0.16)
              : 'var(--surface-hover)',
            color: match ? 'primary.main' : 'text.secondary',
          })}
        >
          {badge}
        </Box>
      )}
    </ListItemButton>
  )

  return (
    <ListItem
      ref={sortable?.ref}
      style={sortable?.style}
      disablePadding
      sx={{
        px: navCollapsed ? 0 : 1,
        py: 0.3,
      }}
    >
      {navCollapsed ? (
        <Tooltip title={children} placement="right" arrow>
          {button}
        </Tooltip>
      ) : (
        button
      )}
    </ListItem>
  )
}
