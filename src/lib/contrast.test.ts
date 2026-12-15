import { describe, expect, test } from "bun:test"
import { contrastRatio, over, parseColor } from "./contrast"
import { readThemes } from "./tokens"

describe("contrastRatio", () => {
  test("matches the known WCAG ratios", () => {
    expect(contrastRatio(parseColor("#000000"), parseColor("#ffffff"))).toBeCloseTo(21, 5)
    expect(contrastRatio(parseColor("#2a78d6"), parseColor("#ffffff"))).toBeCloseTo(4.42, 2)
  })

  test("is the same whichever colour is first", () => {
    const a = parseColor("#195aa8")
    const b = parseColor("#f7f8f9")
    expect(contrastRatio(a, b)).toBe(contrastRatio(b, a))
  })

  test("rejects translucent colours", () => {
    expect(() => contrastRatio(parseColor("rgba(0,0,0,0.5)"), parseColor("#ffffff"))).toThrow(
      "contrastRatio needs opaque colours",
    )
  })
})

describe("parseColor", () => {
  test("reads hex and rgba with spaces", () => {
    expect(parseColor("#2a78d6")).toEqual({ r: 42, g: 120, b: 214, a: 1 })
    expect(parseColor("rgba(42, 120, 214, 0.2)")).toEqual({ r: 42, g: 120, b: 214, a: 0.2 })
  })

  test("throws on other colour syntaxes", () => {
    expect(() => parseColor("hsl(0 0% 0%)")).toThrow("unsupported colour: hsl(0 0% 0%)")
  })
})

describe("over", () => {
  test("composites a translucent colour onto an opaque one", () => {
    const result = over(parseColor("rgba(42,120,214,0.2)"), parseColor("#ffffff"))
    expect(result.r).toBeCloseTo(212.4, 5)
    expect(result.a).toBe(1)
  })
})

for (const [theme, t] of Object.entries(readThemes())) {
  describe(`${theme} palette`, () => {
    const colour = (name: string) => parseColor(t[name])
    const ratio = (text: string, surface: string) => contrastRatio(colour(text), colour(surface))
    const surfaces = ["--background", "--canvas", "--chrome", "--card", "--muted", "--popover"]

    test("text passes AA on every surface", () => {
      for (const text of ["--foreground", "--muted-foreground", "--on-primary-container"]) {
        for (const surface of surfaces) {
          expect(ratio(text, surface)).toBeGreaterThanOrEqual(4.5)
        }
      }
    })

    test("primary button text passes AA on primary and its hover", () => {
      expect(ratio("--primary-foreground", "--primary")).toBeGreaterThanOrEqual(4.5)
      expect(ratio("--primary-foreground", "--primary-hover")).toBeGreaterThanOrEqual(4.5)
    })

    test("accent container text passes AA", () => {
      expect(ratio("--on-primary-container", "--primary-container")).toBeGreaterThanOrEqual(4.5)
    })

    test("focus ring has 3:1 against every surface", () => {
      for (const surface of surfaces) {
        expect(ratio("--ring", surface)).toBeGreaterThanOrEqual(3)
      }
    })

    test("person tints pass AA for their text", () => {
      for (const n of [1, 2, 3, 4, 5, 6]) {
        expect(ratio(`--user-${n}-foreground`, `--user-${n}`)).toBeGreaterThanOrEqual(4.5)
      }
    })

    test("status text passes AA on the page and on its container", () => {
      for (const status of ["ok", "warning", "critical"]) {
        expect(ratio(`--status-${status}`, "--background")).toBeGreaterThanOrEqual(4.5)
        expect(ratio(`--status-${status}`, `--status-${status}-container`)).toBeGreaterThanOrEqual(4.5)
      }
    })
  })
}
