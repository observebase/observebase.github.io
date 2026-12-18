import { describe, expect, test } from "bun:test"
import { drawingHeights, windows } from "./drawings/windows"
import { fadeEdges, fitsDrawing, type ShotWindow, WIDE_WINDOW_LIMIT, windowStyle } from "./shot-window"

const scenes = Object.entries(windows) as [keyof typeof windows, ShotWindow][]

describe("windowStyle", () => {
  test("names the phone region alone when the drawing has no wide window", () => {
    expect(windowStyle({ phone: { x: 248, y: 330, w: 672, h: 570 } })).toBe("--p-x: 248; --p-y: 330; --p-w: 672; --p-h: 570")
  })

  test("adds the wide region and its zoom", () => {
    const style = windowStyle({ phone: { x: 0, y: 0, w: 500, h: 400 }, wide: { x: 918, y: 0, w: 522, h: 600, zoom: 1.15 } })
    expect(style).toEndWith("--d-x: 918; --d-y: 0; --d-w: 522; --d-h: 600; --d-z: 1.15")
  })
})

describe("fadeEdges", () => {
  test("joins the edges for the fade attribute", () => {
    expect(fadeEdges({ x: 0, y: 0, w: 1, h: 1, fade: ["r", "b"] })).toBe("r b")
  })

  test("leaves the attribute out when no edge fades", () => {
    expect(fadeEdges({ x: 0, y: 0, w: 1, h: 1 })).toBeUndefined()
    expect(fadeEdges(undefined)).toBeUndefined()
  })
})

describe("windows", () => {
  test.each(scenes)("%s stays inside its drawing", (scene, win) => {
    expect(fitsDrawing(win.phone, drawingHeights[scene])).toBe(true)
    if (win.wide) expect(fitsDrawing(win.wide, drawingHeights[scene])).toBe(true)
  })

  test.each(scenes)("%s leaves room for the heading beside its wide window", (_scene, win) => {
    if (win.wide) expect(win.wide.w * win.wide.zoom).toBeLessThanOrEqual(WIDE_WINDOW_LIMIT)
  })
})
