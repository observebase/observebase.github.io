import { describe, expect, test } from "bun:test"
import { readThemes } from "../tokens"
import { cardColors } from "./colors"

describe("cardColors", () => {
  test("maps the site tokens", () => {
    const colors = cardColors(readThemes().dark)
    expect(colors.bg).toBe("#0b0c0e")
    expect(colors.canvas).toBe("#0f1012")
    expect(colors.brand).toBe("#5fd6d0")
    expect(colors.fg).toBe("#ececf1")
    expect(Object.keys(colors).sort()).toEqual(["bg", "border", "brand", "canvas", "fg", "markBase", "markMiddle", "markUpper", "mfg"])
  })

  test("names the missing token", () => {
    expect(() => cardColors({})).toThrow("tokens.css: --chrome missing for the social card")
  })

  test("throws when only one token is absent", () => {
    const { dark } = readThemes()
    delete dark["--on-primary-container"]
    expect(() => cardColors(dark)).toThrow("tokens.css: --on-primary-container missing for the social card")
  })
})
