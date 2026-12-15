import { describe, expect, test } from "bun:test"
import { parseTokens, readThemes, readTokensCss } from "./tokens"

describe("parseTokens", () => {
  const fixture = `
:root {
  --a: #111111;
  --font: "Geist", sans-serif;
}
.dark { --a: #222222; }
`

  test("reads the declarations of the :root block", () => {
    expect(parseTokens(fixture)).toEqual({ "--a": "#111111", "--font": '"Geist", sans-serif' })
  })

  test("reads another block by its selector", () => {
    expect(parseTokens(fixture, ".dark")).toEqual({ "--a": "#222222" })
  })

  test("throws without the block", () => {
    expect(() => parseTokens(".x { --a: #000000; }")).toThrow("tokens.css: no :root block")
  })
})

describe("tokens.css", () => {
  const { light, dark } = readThemes()

  test("defines a light palette on :root and a dark one on .dark", () => {
    const css = readTokensCss()
    expect(css).toContain("color-scheme: light")
    expect(css).toContain("color-scheme: dark")
    expect(css).not.toContain("data-theme")
  })

  test("the dark palette overrides every colour the light one defines", () => {
    const darkOnly = parseTokens(readTokensCss(), ".dark")
    const colours = Object.keys(light).filter((name) => /^(#|rgba?\()/.test(light[name]) && !name.startsWith("--logo-"))
    for (const name of colours) expect(darkOnly).toHaveProperty(name)
    expect(Object.keys(dark).length).toBe(Object.keys(light).length)
  })

  test("the old site token names are gone", () => {
    for (const alias of ["--bg", "--fg", "--mfg", "--sfg", "--brand", "--brand-text", "--pfg", "--accent-container"]) {
      expect(light).not.toHaveProperty(alias)
    }
  })

  test("the font stacks start with the self-hosted Geist variable fonts", () => {
    expect(light["--font-sans"]).toStartWith('"Geist Variable"')
    expect(light["--font-mono"]).toStartWith('"Geist Mono Variable"')
  })
})
