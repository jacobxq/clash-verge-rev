import { useSyncExternalStore } from 'react'

export type UiShellMode = 'console' | 'legacy'

export const UI_SHELL_MODE_KEY = 'cv-ui-shell-mode'

const listeners = new Set<() => void>()

const emitChange = () => {
  for (const listener of listeners) {
    listener()
  }
}

export const getUiShellMode = (): UiShellMode => {
  try {
    return localStorage.getItem(UI_SHELL_MODE_KEY) === 'legacy'
      ? 'legacy'
      : 'console'
  } catch {
    return 'console'
  }
}

export const setUiShellMode = (mode: UiShellMode): void => {
  try {
    localStorage.setItem(UI_SHELL_MODE_KEY, mode)
  } catch {
    // Ignore storage write errors in restricted webviews.
  }
  emitChange()
}

export const toggleUiShellMode = (): UiShellMode => {
  const next: UiShellMode =
    getUiShellMode() === 'console' ? 'legacy' : 'console'
  setUiShellMode(next)
  return next
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === UI_SHELL_MODE_KEY) {
      listener()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

/**
 * Reactive store hook for toggling between Aero Console and Legacy Workbench shells.
 */
export const useUiShellMode = (): UiShellMode =>
  useSyncExternalStore(subscribe, getUiShellMode, () => 'console')
