export type RidgeOptions = {
  seed: number
  width: number
  height: number
  rows: number
  hot: number
  hotX: number
  amp?: number
  points?: number
}

export function random(seed: number): () => number {
  let state = seed >>> 0 || 1
  return () => {
    state ^= state << 13
    state >>>= 0
    state ^= state >>> 17
    state ^= state << 5
    state >>>= 0
    return state / 4294967296
  }
}

function round(n: number): string {
  return (Math.round(n * 10) / 10).toString()
}

export function pathFrom(points: [number, number][]): string {
  return points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${round(x)} ${round(y)}`).join(" ")
}

export const SERIES_COUNT = 8

export type RidgeLine = { d: string; fill: string; hot: boolean; first: boolean; series: number }

export function hotRows(rows: number, hot: number, hotX: number): Map<number, { x: number; scale: number }> {
  const lit = new Map<number, { x: number; scale: number }>()
  lit.set((hot + 13) % rows, { x: (hotX + 0.23) % 1, scale: 0.55 })
  lit.set((hot + 7) % rows, { x: (hotX + 0.47) % 1, scale: 0.55 })
  lit.set(hot, { x: hotX, scale: 1 })
  return lit
}

export function ridgeLines({ seed, width, height, rows, hot, hotX, amp = 1, points = 120 }: RidgeOptions): RidgeLine[] {
  if (hot < 0 || hot >= rows) throw new Error(`ridge: hot row ${hot} outside 0..${rows - 1}`)
  const rnd = random(seed)
  const gap = height / (rows + 4)
  const lit = hotRows(rows, hot, hotX)
  const lines: RidgeLine[] = []
  for (let r = 0; r < rows; r++) {
    const base = gap * (r + 3)
    const phase = rnd() * 6
    const bumpAt = 0.3 + 0.4 * rnd()
    const bumpSize = rnd() * 10
    const peak = lit.get(r)
    const pts: [number, number][] = []
    for (let i = 0; i <= points; i++) {
      const t = i / points
      let y = Math.sin(t * 9 + phase) * 3 + Math.sin(t * 23 + phase * 2) * 2 + (rnd() - 0.5) * 4
      y -= Math.exp(-((t - bumpAt) ** 2) / 0.004) * bumpSize
      if (peak) {
        const d = t - peak.x
        const k = amp * peak.scale
        y -= Math.exp(-(d ** 2) / 0.0009) * 70 * k
        if (d > 0) y -= Math.exp(-((d - 0.05) ** 2) / 0.004) * 22 * k
      }
      pts.push([width * t, base + y])
    }
    const d = pathFrom(pts)
    lines.push({ d, fill: `${d} L${width} ${height} L0 ${height} Z`, hot: peak !== undefined, first: r === hot, series: ((r + seed) % SERIES_COUNT) + 1 })
  }
  return lines
}

export type SeriesOptions = {
  seed: number
  count: number
  base: number
  noise: number
  width: number
  height: number
  max: number
  spike?: { from: number; to: number; peak: number; after: number }
}

export function seriesValues({ seed, count, base, noise, spike }: Omit<SeriesOptions, "width" | "height" | "max">): number[] {
  const rnd = random(seed)
  const values: number[] = []
  for (let i = 0; i < count; i++) {
    let v = base + (rnd() - 0.5) * noise
    if (spike) {
      const t = i / (count - 1)
      if (t >= spike.from && t <= spike.to) {
        v += spike.peak * Math.sin(((t - spike.from) / (spike.to - spike.from)) * Math.PI) ** 0.6
      } else if (t > spike.to) {
        v += spike.after
      }
    }
    values.push(v)
  }
  return values
}

export function seriesPath(options: SeriesOptions): string {
  const values = seriesValues(options)
  const { width, height, max } = options
  return pathFrom(values.map((v, i) => [(width * i) / (values.length - 1), height - (v / max) * height]))
}
