import { describe, expect, test } from "bun:test"
import { hotRows, pathFrom, random, ridgeLines } from "./ridge"

describe("random", () => {
  test("repeats for the same seed and differs between seeds", () => {
    const a = random(7)
    const b = random(7)
    const c = random(8)
    const first = [a(), a(), a()]
    expect([b(), b(), b()]).toEqual(first)
    expect(c()).not.toBe(first[0])
  })

  test("stays in [0, 1)", () => {
    const r = random(1)
    for (let i = 0; i < 1000; i++) {
      const v = r()
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(1)
    }
  })
})

describe("pathFrom", () => {
  test("starts with a move and rounds to one decimal", () => {
    expect(pathFrom([[0, 1.234], [10, 2.25]])).toBe("M0 1.2 L10 2.3")
  })
})

describe("ridgeLines", () => {
  const options = { seed: 3, width: 1000, height: 400, rows: 10, hot: 6, hotX: 0.5 }

  test("draws one line per row and lights the hot row and two others", () => {
    const lines = ridgeLines(options)
    expect(lines).toHaveLength(10)
    expect(lines.flatMap((line, i) => (line.hot ? [i] : []))).toEqual([3, 6, 9])
    expect(lines.flatMap((line, i) => (line.first ? [i] : []))).toEqual([6])
  })

  test("colours rows through all eight series", () => {
    const lines = ridgeLines({ ...options, rows: 16, hot: 2 })
    expect(new Set(lines.map((line) => line.series))).toEqual(new Set([1, 2, 3, 4, 5, 6, 7, 8]))
    expect(lines[0].series).toBe(4)
  })

  test("closes each fill down to the bottom edge", () => {
    for (const line of ridgeLines(options)) {
      expect(line.fill.startsWith(line.d)).toBe(true)
      expect(line.fill.endsWith("L1000 400 L0 400 Z")).toBe(true)
    }
  })

  test("the hot row peaks near hotX", () => {
    const hot = ridgeLines(options)[6]
    const ys = hot.d.split(" L").map((p) => Number(p.replace("M", "").split(" ")[1]))
    const top = ys.indexOf(Math.min(...ys))
    expect(Math.abs(top / (ys.length - 1) - 0.5)).toBeLessThan(0.03)
  })

  test("is deterministic", () => {
    expect(ridgeLines(options)).toEqual(ridgeLines(options))
  })

  test("rejects a hot row outside the rows", () => {
    expect(() => ridgeLines({ ...options, hot: 10 })).toThrow("ridge: hot row 10 outside 0..9")
  })
})

describe("hotRows", () => {
  test("keeps the main row at full height when rows wrap onto it", () => {
    expect(hotRows(7, 0, 0.5).get(0)).toEqual({ x: 0.5, scale: 1 })
  })
})
