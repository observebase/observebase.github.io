export function shotZoom(available: number, designWidth: number): number {
  if (available <= 0 || designWidth <= 0) return 1
  return Math.round((available / designWidth) * 10000) / 10000
}
