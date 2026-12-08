const APP_DISPLAY_NAMES: Record<string, string> = {
  network: 'Network',
  rps: 'RPS League',
  daily: 'Daily',
  labs: 'Laboratories',
  farms: 'Farms'
}

export function getAppDisplayName(slug: string): string {
  return APP_DISPLAY_NAMES[slug] ?? slug
}
