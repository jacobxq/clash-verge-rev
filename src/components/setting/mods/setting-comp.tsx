import { ChevronRightRounded } from '@mui/icons-material'
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListSubheader,
} from '@mui/material'
import CircularProgress from '@mui/material/CircularProgress'
import React, { ReactNode, useState } from 'react'

import isAsyncFunction from '@/utils/is-async-function'

interface ItemProps {
  'data-setting-target'?: string
  label: ReactNode
  extra?: ReactNode
  children?: ReactNode
  secondary?: ReactNode
  onClick?: () => void | Promise<any>
}

export const SettingItem: React.FC<ItemProps> = ({
  'data-setting-target': searchTarget,
  label,
  extra,
  children,
  secondary,
  onClick,
}) => {
  const clickable = !!onClick

  const primary = (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        fontSize: '0.875rem',
        fontWeight: 500,
      }}
    >
      <span>{label}</span>
      {extra ? extra : null}
    </Box>
  )

  const [isLoading, setIsLoading] = useState(false)
  const handleClick = () => {
    if (onClick) {
      if (isAsyncFunction(onClick)) {
        setIsLoading(true)
        onClick()!.finally(() => setIsLoading(false))
      } else {
        onClick()
      }
    }
  }

  return clickable ? (
    <ListItem
      data-setting-target={searchTarget}
      disablePadding
      sx={{
        borderTop: '1px solid var(--cs-border-subtle)',
      }}
    >
      <ListItemButton
        onClick={handleClick}
        disabled={isLoading}
        sx={{
          px: 2.25,
          py: 1,
          transition: 'background-color 120ms cubic-bezier(0.2, 0, 0, 1)',
        }}
      >
        <ListItemText primary={primary} secondary={secondary} />
        {isLoading ? (
          <CircularProgress color="inherit" size={18} />
        ) : (
          <ChevronRightRounded sx={{ color: 'text.secondary', fontSize: 20 }} />
        )}
      </ListItemButton>
    </ListItem>
  ) : (
    <ListItem
      data-setting-target={searchTarget}
      sx={{
        px: 2.25,
        py: 1,
        borderTop: '1px solid var(--cs-border-subtle)',
        transition: 'background-color 120ms cubic-bezier(0.2, 0, 0, 1)',
        '&:hover': { bgcolor: 'var(--cs-hover)' },
      }}
    >
      <ListItemText primary={primary} secondary={secondary} />
      {children}
    </ListItem>
  )
}

export const SettingList: React.FC<{
  title: string
  children: ReactNode
}> = ({ title, children }) => (
  <List sx={{ py: 0 }}>
    <ListSubheader
      sx={{
        background: 'transparent',
        fontSize: '0.925rem',
        fontWeight: 700,
        letterSpacing: '-0.01em',
        lineHeight: 1.4,
        px: 2.25,
        py: 1.5,
        color: 'text.primary',
      }}
      disableSticky
    >
      {title}
    </ListSubheader>

    {children}
  </List>
)
