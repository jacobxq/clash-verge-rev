import { Box, Button, Typography } from '@mui/material'
import { useLockFn } from 'ahooks'
import dayjs from 'dayjs'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { closeConnection } from 'tauri-plugin-mihomo-api'

import { useProfiles } from '@/hooks/use-profiles'
import { ConsoleTabs, type ConsoleTabOption } from '@/ui/console'
import parseTraffic from '@/utils/parse-traffic'

import {
  getConnectionRuleTargets,
  type ConnectionRuleKind,
} from './connection-rule'
import {
  ConnectionRuleDialog,
  type ConnectionRuleTarget,
} from './connection-rule-dialog'

function useConnectionMetadataFields(data: IConnectionsItem) {
  const { t } = useTranslation()
  const { metadata, rulePayload } = data
  const chains = [...data.chains].reverse().join(' / ')
  const rule = rulePayload ? `${data.rule}(${rulePayload})` : data.rule
  const hostAddress =
    metadata.host || metadata.destinationIP || metadata.remoteDestination
  const host = `${hostAddress}:${metadata.destinationPort}`
  const destination = metadata.destinationIP
    ? metadata.destinationIP
    : metadata.remoteDestination

  return [
    { label: t('connections.components.fields.host'), value: host },
    {
      label: t('shared.labels.downloaded'),
      value: parseTraffic(data.download).join(' '),
    },
    {
      label: t('shared.labels.uploaded'),
      value: parseTraffic(data.upload).join(' '),
    },
    {
      label: t('connections.components.fields.dlSpeed'),
      value: parseTraffic(data.curDownload ?? -1).join(' ') + '/s',
    },
    {
      label: t('connections.components.fields.ulSpeed'),
      value: parseTraffic(data.curUpload ?? -1).join(' ') + '/s',
    },
    {
      label: t('connections.components.fields.chains'),
      value: chains,
    },
    { label: t('connections.components.fields.rule'), value: rule },
    {
      label: t('connections.components.fields.process'),
      value: `${metadata.process ?? ''}${metadata.processPath ? `(${metadata.processPath})` : ''}`,
    },
    {
      label: t('connections.components.fields.time'),
      value: dayjs(data.start).fromNow(),
    },
    {
      label: t('connections.components.fields.source'),
      value: `${metadata.sourceIP}:${metadata.sourcePort}`,
    },
    {
      label: t('connections.components.fields.destination'),
      value: destination,
    },
    {
      label: t('connections.components.fields.destinationPort'),
      value: `${metadata.destinationPort}`,
    },
    {
      label: t('connections.components.fields.type'),
      value: `${metadata.type}(${metadata.network})`,
    },
  ]
}

export interface ConnectionInspectorPanelProps {
  data: IConnectionsItem
  closed: boolean
  preferredKind: ConnectionRuleKind
  tab: 'detail' | 'rule'
  onTabChange: (tab: 'detail' | 'rule') => void
  onSavingChange: (saving: boolean) => void
  onClose: () => void
}

export function ConnectionInspectorPanel({
  data,
  closed,
  preferredKind,
  tab,
  onTabChange,
  onSavingChange,
  onClose,
}: ConnectionInspectorPanelProps) {
  const { t } = useTranslation()
  const { current } = useProfiles()
  const [saving, setSaving] = useState(false)
  const information = useConnectionMetadataFields(data)
  const { metadata } = data
  const targets = getConnectionRuleTargets(metadata)
  const canAddRule = Boolean(
    current?.uid &&
      current.option?.rules &&
      (targets.domain ||
        targets.process ||
        targets.source ||
        targets.destination),
  )

  const ruleTarget: ConnectionRuleTarget | null =
    canAddRule && current?.uid && current.option?.rules
      ? {
          metadata: { ...metadata },
          profileUid: current.uid,
          profileName: current.name || current.uid,
          rulesUid: current.option.rules,
          preferredKind,
        }
      : null

  const onDelete = useLockFn(async () => closeConnection(data.id))

  const handleSavingChange = useCallback(
    (nextSaving: boolean) => {
      setSaving(nextSaving)
      onSavingChange(nextSaving)
    },
    [onSavingChange],
  )

  const tabOptions = useMemo<ConsoleTabOption<'detail' | 'rule'>[]>(
    () => [
      {
        value: 'detail',
        label: t('shared.actions.showDetails'),
        disabled: saving,
      },
      {
        value: 'rule',
        label: t('connections.ruleDialog.entry'),
        disabled: !canAddRule,
      },
    ],
    [canAddRule, saving, t],
  )

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
        userSelect: 'text',
      }}
    >
      <ConsoleTabs
        fullWidth
        variant="underline"
        size="sm"
        value={tab === 'rule' && ruleTarget ? 'rule' : 'detail'}
        onChange={onTabChange}
        options={tabOptions}
        ariaLabel={t('shared.actions.showDetails')}
      />

      {tab === 'rule' && ruleTarget ? (
        <ConnectionRuleDialog
          key={`${data.id}:${ruleTarget.profileUid}:${ruleTarget.rulesUid}:${preferredKind}`}
          embedded
          target={ruleTarget}
          onSavingChange={handleSavingChange}
          onClose={() => onTabChange('detail')}
        />
      ) : (
        <>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 0.75,
              p: 1.25,
              borderRadius: '10px',
              border: '1px solid var(--border-subtle)',
              bgcolor: 'var(--surface-subtle)',
            }}
          >
            {information.map((each) => (
              <Box
                key={each.label}
                sx={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: 1.5,
                  py: 0.35,
                  borderBottom: '1px solid var(--divider-color)',
                  '&:last-of-type': { borderBottom: 'none', pb: 0 },
                }}
              >
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontWeight: 600, flexShrink: 0 }}
                >
                  {each.label}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.primary"
                  sx={{
                    wordBreak: 'break-all',
                    textAlign: 'right',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {each.value || '-'}
                </Typography>
              </Box>
            ))}
          </Box>

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 1,
              flexWrap: 'wrap',
            }}
          >
            <Button
              variant="outlined"
              disabled={!canAddRule}
              onClick={() => onTabChange('rule')}
            >
              {t('connections.ruleDialog.entry')}
            </Button>
            {!closed && (
              <Button
                variant="contained"
                color="error"
                title={t('connections.components.actions.closeConnection')}
                onClick={() => {
                  void onDelete()
                  onClose()
                }}
              >
                {t('connections.components.actions.closeConnection')}
              </Button>
            )}
          </Box>

          {!canAddRule && (
            <Typography variant="caption" color="text.secondary">
              {t(
                targets.domain ||
                  targets.process ||
                  targets.source ||
                  targets.destination
                  ? 'connections.ruleDialog.noProfile'
                  : 'connections.ruleDialog.noMetadata',
              )}
            </Typography>
          )}
        </>
      )}
    </Box>
  )
}
