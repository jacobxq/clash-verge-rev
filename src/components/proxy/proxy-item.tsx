import { CheckCircleOutlineRounded } from '@mui/icons-material'
import {
  alpha,
  Box,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  styled,
  type SxProps,
  type Theme,
} from '@mui/material'
import { useTranslation } from 'react-i18next'

import { BaseLoading } from '@/components/base'
import { useProxyDelayState } from '@/hooks/use-proxy-delay-state'
import delayManager from '@/services/delay'
import {
  memberDetails,
  type ProxyGroupView,
  type ResolvedProxyMember,
} from '@/types/proxy-view'

interface Props {
  group: ProxyGroupView
  member: ResolvedProxyMember
  selected: boolean
  showType?: boolean
  sx?: SxProps<Theme>
  onClick?: (member: ResolvedProxyMember) => void
}

const Widget = styled(Box)(() => ({
  padding: '2px 7px',
  fontSize: 12.5,
  fontWeight: 600,
  fontVariantNumeric: 'tabular-nums',
  borderRadius: '6px',
  transition: 'background-color 140ms cubic-bezier(0.2, 0, 0, 1)',
}))

const TypeBox = styled('span')(({ theme }) => ({
  display: 'inline-block',
  border: `1px solid ${alpha(theme.palette.text.secondary, 0.24)}`,
  backgroundColor: alpha(theme.palette.text.secondary, 0.06),
  color: theme.palette.text.secondary,
  borderRadius: 5,
  fontSize: 10,
  fontWeight: 500,
  marginRight: '4px',
  padding: '0 5px',
  lineHeight: 1.45,
}))

export const ProxyItem = (props: Props) => {
  const { t } = useTranslation()
  const { group, member, selected, showType = true, sx, onClick } = props
  const details = memberDetails(member)
  const unresolved = member.kind === 'unresolved'
  const name = member.ref.name
  const type = unresolved ? member.ref.reason : (details?.type ?? '')
  const now = member.kind === 'group' ? member.group.now : undefined

  const { delayValue, isPreset, timeout, onDelay } = useProxyDelayState(
    member,
    group.name,
  )

  return (
    <ListItem sx={sx}>
      <ListItemButton
        dense
        disabled={unresolved}
        selected={!unresolved && selected}
        onClick={unresolved ? undefined : () => onClick?.(member)}
        sx={[
          {
            borderRadius: '10px',
            border: '1px solid var(--border-subtle)',
            marginBottom: '8px',
            height: '44px',
            px: 1.5,
            transition:
              'background-color 140ms cubic-bezier(0.2, 0, 0, 1), border-color 140ms cubic-bezier(0.2, 0, 0, 1)',
          },
          ({ palette: { mode, primary, background } }) => {
            const selectColor = mode === 'light' ? primary.main : primary.light
            const showDelay = delayValue >= 0

            return {
              backgroundColor: background.paper,
              '&:hover': {
                borderColor: 'var(--border-default)',
                backgroundColor:
                  mode === 'light' ? '#F8FAFC' : 'rgba(255, 255, 255, 0.04)',
              },
              '&:hover .the-check': { display: !showDelay ? 'block' : 'none' },
              '&:hover .the-delay': { display: showDelay ? 'block' : 'none' },
              '&:hover .the-icon': { display: 'none' },
              '&.Mui-selected': {
                boxShadow: `inset 3px 0 0 ${selectColor}`,
                borderColor: alpha(
                  primary.main,
                  mode === 'light' ? 0.28 : 0.36,
                ),
                bgcolor:
                  mode === 'light'
                    ? alpha(primary.main, 0.09)
                    : alpha(primary.main, 0.2),
              },
              '&.Mui-selected:hover': {
                bgcolor:
                  mode === 'light'
                    ? alpha(primary.main, 0.13)
                    : alpha(primary.main, 0.26),
              },
            }
          },
        ]}
      >
        <ListItemText
          title={name}
          secondary={
            <>
              <Box
                sx={{
                  display: 'inline-block',
                  marginRight: '8px',
                  fontSize: '13.5px',
                  fontWeight: selected ? 600 : 500,
                  color: 'text.primary',
                }}
              >
                {name}
                {showType && now && ` - ${now}`}
              </Box>
              {showType && <TypeBox>{type}</TypeBox>}
              {!unresolved && showType && details?.udp && (
                <TypeBox>UDP</TypeBox>
              )}
              {!unresolved && showType && details?.xudp && (
                <TypeBox>XUDP</TypeBox>
              )}
              {!unresolved && showType && details?.tfo && (
                <TypeBox>TFO</TypeBox>
              )}
              {!unresolved && showType && details?.mptcp && (
                <TypeBox>MPTCP</TypeBox>
              )}
              {!unresolved && showType && details?.smux && (
                <TypeBox>SMUX</TypeBox>
              )}
            </>
          }
        />

        <ListItemIcon
          sx={{
            justifyContent: 'flex-end',
            color: 'primary.main',
            display: isPreset ? 'none' : '',
          }}
        >
          {!unresolved && delayValue === -2 && (
            <Widget>
              <BaseLoading />
            </Widget>
          )}

          {!unresolved && delayValue !== -2 && (
            <Widget
              className="the-check"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                void onDelay()
              }}
              sx={({ palette }) => ({
                display: 'none',
                ':hover': { bgcolor: alpha(palette.primary.main, 0.14) },
              })}
            >
              {t('shared.actions.check')}
            </Widget>
          )}

          {!unresolved && delayValue >= 0 && (
            <Widget
              className="the-delay"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                void onDelay()
              }}
              sx={({ palette }) => ({
                color: delayManager.formatDelayColor(delayValue, timeout),
                ':hover': { bgcolor: alpha(palette.primary.main, 0.14) },
              })}
            >
              {delayManager.formatDelay(delayValue, timeout)}
            </Widget>
          )}

          {!unresolved &&
            type !== 'Direct' &&
            delayValue !== -2 &&
            delayValue < 0 &&
            selected && (
              <CheckCircleOutlineRounded
                className="the-icon"
                sx={{ fontSize: 17 }}
              />
            )}

          {!unresolved && group.fixed && group.fixed === name && (
            <Box
              component="span"
              title={
                group.type === 'URLTest'
                  ? t('proxies.page.labels.delayCheckReset')
                  : ''
              }
              sx={{
                ml: 0.75,
                fontSize: 12,
                lineHeight: 1,
                filter: name === group.now ? 'none' : 'grayscale(1)',
                opacity: name === group.now ? 1 : 0.65,
              }}
            >
              📌
            </Box>
          )}
        </ListItemIcon>
      </ListItemButton>
    </ListItem>
  )
}
