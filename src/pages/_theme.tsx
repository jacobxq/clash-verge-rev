// Default theme palettes (Aero Console: Warm Alabaster / Obsidian Graphite + Teal & Amber)
export const defaultTheme = {
  primary_color: '#0D9488',
  secondary_color: '#D97706',
  primary_text: '#14181F',
  secondary_text: '#4B5563',
  info_color: '#0284C7',
  error_color: '#DC2626',
  warning_color: '#D97706',
  success_color: '#16A34A',
  background_color: '#F6F6F3',
  font_family:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei UI", "Hiragino Sans GB", Roboto, "Helvetica Neue", Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji"',
}

// Dark mode palette
export const defaultDarkTheme = {
  ...defaultTheme,
  primary_color: '#14B8A6',
  secondary_color: '#F59E0B',
  primary_text: '#F1F5F9',
  secondary_text: '#94A3B8',
  background_color: '#0E1014',
  info_color: '#38BDF8',
  error_color: '#EF4444',
  warning_color: '#F59E0B',
  success_color: '#22C55E',
}
