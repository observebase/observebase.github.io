import { describe, expect, test } from "bun:test"
import * as scenes from "./scenes"
import { seriesPoints } from "./ui"

describe("seriesPoints", () => {
  test("gives the same points for the same seed", () => {
    expect(seriesPoints(4)).toEqual(seriesPoints(4))
  })

  test("spans the width and stays inside the height", () => {
    const points = seriesPoints(9, { n: 20, w: 300, h: 90, noise: 2 })
    expect(points[0][0]).toBe(0)
    expect(points.at(-1)?.[0]).toBe(300)
    for (const [, y] of points) {
      expect(y).toBeGreaterThanOrEqual(0.9)
      expect(y).toBeLessThanOrEqual(89.1)
    }
  })

  test("a spike lifts the line inside its window", () => {
    const flat = seriesPoints(3, { n: 41, noise: 0 })
    const spiked = seriesPoints(3, { n: 41, noise: 0, spike: [0.4, 0.6, 0.9, 0] })
    expect(spiked[20][1]).toBeLessThan(flat[20][1])
    expect(spiked[5][1]).toBe(flat[5][1])
  })
})

describe("scenes", () => {
  const drawings = Object.entries(scenes).map(([name, draw]) => [name, draw()] as const)

  test("every person drawn is Ishan", () => {
    for (const [, html] of drawings) {
      expect(html).not.toMatch(/Priya|Arjun|Mei\b/)
    }
    expect(drawings.some(([, html]) => html.includes("Ishan"))).toBe(true)
  })

  test("no drawing uses an em dash", () => {
    for (const [, html] of drawings) expect(html).not.toContain("—")
  })
})
