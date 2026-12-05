import { Button } from '@mui/material'
import { useLockFn } from 'ahooks'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'

import {
  DialogRef,
  Switch,
  TooltipIcon,
  switchChangeValue,
} from '@/components/base'
import { useServiceUninstaller } from '@/hooks/use-service-uninstaller'
import { useSystemState } from '@/hooks/use-system-state'
import { useVerge } from '@/hooks/use-verge'
import { showNotice } from '@/services/notice-service'

import { AppProxyViewer } from './mods/app-proxy-viewer'
import { GuardState } from './mods/guard-state'
import { SettingList, SettingItem } from './mods/setting-comp'
import { SysproxyViewer } from './mods/sysproxy-viewer'
import { TunViewer } from './mods/tun-viewer'

interface Props {
  onError?: (err: Error) => void
}

const SettingSystem = ({ onError }: Props) => {
  const { t } = useTranslation()

  const { verge, mutateVerge, patchVerge } = useVerge()
  const { uninstallServiceAndStartSidecar } = useServiceUninstaller()
  const { runState } = useSystemState()
  const appProxyRef = useRef<DialogRef>(null)
  const sysproxyRef = useRef<DialogRef>(null)
  const tunRef = useRef<DialogRef>(null)

  const { enable_auto_launch, enable_silent_start } = verge ?? {}

  // Offer to uninstall only a service that is actually there and working.
  const isServiceInstallReady = runState.serviceUsable

  const onChangeData = (patch: Partial<IVergeConfig>) => {
    mutateVerge((prev) => ({ ...prev, ...patch }))
  }

  const onUninstallService = useLockFn(async () => {
    try {
      await uninstallServiceAndStartSidecar()
    } catch (err) {
      showNotice.error(err)
    }
  })

  return (
    <SettingList title={t('settings.sections.system.title')}>
      {/* Toggles live in the top bar only; settings keeps the detailed dialogs. */}
      <SettingItem
        data-setting-target="settings.sections.system.toggles.systemProxy"
        label={t('settings.sections.system.toggles.systemProxy')}
        extra={
          <TooltipIcon
            title={t('settings.sections.proxyControl.tooltips.systemProxy')}
            sx={{ opacity: 0.7 }}
          />
        }
      >
        <Button
          size="small"
          variant="outlined"
          onClick={() => sysproxyRef.current?.open()}
        >
          {t('home.components.systemInfo.actions.settings')}
        </Button>
      </SettingItem>

      <SettingItem
        data-setting-target="settings.sections.system.toggles.tunMode"
        label={t('settings.sections.system.toggles.tunMode')}
        extra={
          <TooltipIcon
            title={t('settings.sections.proxyControl.tooltips.tunMode')}
            sx={{ opacity: 0.7 }}
          />
        }
      >
        <Button
          size="small"
          variant="outlined"
          onClick={() => tunRef.current?.open()}
        >
          {t('home.components.systemInfo.actions.settings')}
        </Button>
      </SettingItem>

      {isServiceInstallReady && (
        <SettingItem
          data-setting-target="service-uninstall"
          label={t('settings.sections.proxyControl.actions.uninstallService')}
        >
          <Button
            size="small"
            variant="outlined"
            color="secondary"
            onClick={() => void onUninstallService()}
          >
            {t('settings.sections.proxyControl.actions.uninstallService')}
          </Button>
        </SettingItem>
      )}

      <SettingItem
        data-setting-target="settings.sections.system.fields.appProxy"
        label={t('settings.sections.system.fields.appProxy')}
        extra={
          <TooltipIcon
            title={t('settings.sections.system.tooltips.appProxy')}
            sx={{ opacity: 0.7 }}
          />
        }
      >
        <Button
          size="small"
          variant="outlined"
          onClick={() => appProxyRef.current?.open()}
        >
          {t('settings.modals.appProxy.actions.manage')}
        </Button>
      </SettingItem>

      <SettingItem
        data-setting-target="settings.sections.system.fields.autoLaunch"
        label={t('settings.sections.system.fields.autoLaunch')}
      >
        <GuardState
          value={enable_auto_launch ?? false}
          valueProps="checked"
          onCatch={onError}
          onFormat={switchChangeValue}
          onChange={(e) => onChangeData({ enable_auto_launch: e })}
          onGuard={async (e) => {
            try {
              await patchVerge({ enable_auto_launch: e })
              return Promise.resolve()
            } catch (error) {
              // 如果出错，恢复原始状态
              onChangeData({ enable_auto_launch: !e })
              return Promise.reject(error)
            }
          }}
        >
          <Switch edge="end" />
        </GuardState>
      </SettingItem>

      <SettingItem
        data-setting-target="settings.sections.system.fields.silentStart"
        label={t('settings.sections.system.fields.silentStart')}
        extra={
          <TooltipIcon
            title={t('settings.sections.system.tooltips.silentStart')}
            sx={{ opacity: '0.7' }}
          />
        }
      >
        <GuardState
          value={enable_silent_start ?? false}
          valueProps="checked"
          onCatch={onError}
          onFormat={switchChangeValue}
          onChange={(e) => onChangeData({ enable_silent_start: e })}
          onGuard={(e) => patchVerge({ enable_silent_start: e })}
        >
          <Switch edge="end" />
        </GuardState>
      </SettingItem>

      <SysproxyViewer ref={sysproxyRef} />
      <TunViewer ref={tunRef} />
      <AppProxyViewer ref={appProxyRef} />
    </SettingList>
  )
}

export default SettingSystem
