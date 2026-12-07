import type { ComponentType, ReactNode } from 'react'

import {
  NavAppProxyColor,
  NavAppProxyMono,
  NavConnectionsColor,
  NavConnectionsMono,
  NavHomeColor,
  NavHomeMono,
  NavLogsColor,
  NavLogsMono,
  NavProfilesColor,
  NavProfilesMono,
  NavProxiesColor,
  NavProxiesMono,
  NavRulesColor,
  NavRulesMono,
  NavSettingsColor,
  NavSettingsMono,
} from '@/ui/icons/nav-icons'

import { navigationItems } from './_navigation-meta'
import AppProxyPage from './app-proxy'
import ConnectionsPage from './connections'
import HomePage from './home'
import LogsPage from './logs'
import ProfilePage from './profiles'
import ProxyPage from './proxies'
import RulesPage from './rules'
import SettingPage from './settings'

type NavigationItem = {
  label: (typeof navigationItems)[keyof typeof navigationItems]['label']
  path: string
  icon: ReactNode[]
  Component: ComponentType
}

export const navItems: NavigationItem[] = [
  {
    ...navigationItems.home,
    icon: [<NavHomeMono key="mono" />, <NavHomeColor key="color" />],
    Component: HomePage,
  },
  {
    ...navigationItems.proxies,
    icon: [<NavProxiesMono key="mono" />, <NavProxiesColor key="color" />],
    Component: ProxyPage,
  },
  {
    ...navigationItems.profiles,
    icon: [<NavProfilesMono key="mono" />, <NavProfilesColor key="color" />],
    Component: ProfilePage,
  },
  {
    ...navigationItems.appProxy,
    icon: [<NavAppProxyMono key="mono" />, <NavAppProxyColor key="color" />],
    Component: AppProxyPage,
  },
  {
    ...navigationItems.connections,
    icon: [
      <NavConnectionsMono key="mono" />,
      <NavConnectionsColor key="color" />,
    ],
    Component: ConnectionsPage,
  },
  {
    ...navigationItems.rules,
    icon: [<NavRulesMono key="mono" />, <NavRulesColor key="color" />],
    Component: RulesPage,
  },
  {
    ...navigationItems.logs,
    icon: [<NavLogsMono key="mono" />, <NavLogsColor key="color" />],
    Component: LogsPage,
  },
  {
    ...navigationItems.settings,
    icon: [<NavSettingsMono key="mono" />, <NavSettingsColor key="color" />],
    Component: SettingPage,
  },
]
