import { describe, expect, test } from "bun:test"
import { shotZoom } from "./shot-zoom"

describe("shotZoom", () => {
  test("scales the 1440 px drawing to the desktop column", () => {
    expect(shotZoom(1168, 1440)).toBe(0.8111)
  })

  test("scales the 1192 px phone drawing to a 390 px screen", () => {
    expect(shotZoom(358, 1192)).toBe(0.3003)
  })

  test("leaves the drawing unscaled before layout", () => {
    expect(shotZoom(0, 1440)).toBe(1)
  })
})
