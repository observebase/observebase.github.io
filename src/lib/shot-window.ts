export const DRAWING_WIDTH = 1440
export const WIDE_WINDOW_LIMIT = 760

export type Edge = "t" | "r" | "b" | "l"

export interface Region {
  x: number
  y: number
  w: number
  h: number
  fade?: Edge[]
}

export interface WideRegion extends Region {
  zoom: number
}

export interface ShotWindow {
  phone: Region
  wide?: WideRegion
}

export function windowStyle(win: ShotWindow): string {
  const { phone, wide } = win
  const vars = [`--p-x: ${phone.x}`, `--p-y: ${phone.y}`, `--p-w: ${phone.w}`, `--p-h: ${phone.h}`]
  if (wide) vars.push(`--d-x: ${wide.x}`, `--d-y: ${wide.y}`, `--d-w: ${wide.w}`, `--d-h: ${wide.h}`, `--d-z: ${wide.zoom}`)
  return vars.join("; ")
}

export function fadeEdges(region: Region | undefined): string | undefined {
  return region?.fade?.length ? region.fade.join(" ") : undefined
}

export function fitsDrawing(region: Region, height: number): boolean {
  return region.x >= 0 && region.y >= 0 && region.x + region.w <= DRAWING_WIDTH && region.y + region.h <= height
}
