import { describe, expect, test } from "bun:test"
import { parseTokens, readTokensCss } from "../tokens"
import { cardColors } from "./colors"

describe("cardColors", () => {
  test("maps the site tokens", () => {
    const colors = cardColors(parseTokens(readTokensCss()))
    expect(colors.bg).toBe("#0b0c0e")
    expect(colors.canvas).toBe("#0f1012")
    expect(colors.brand).toBe("#5fd6d0")
    expect(Object.keys(colors).sort()).toEqual(["bg", "border", "brand", "canvas", "fg", "markBase", "markMiddle", "markUpper", "mfg"])
  })

  test("names the missing token", () => {
    expect(() => cardColors({})).toThrow("tokens.css: --bg missing for the social card")
  })

  test("throws when only one token is absent", () => {
    const light = parseTokens(readTokensCss())
    delete light["--brand"]
    expect(() => cardColors(light)).toThrow("tokens.css: --brand missing for the social card")
  })
})
