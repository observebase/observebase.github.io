import { describe, expect, test } from "bun:test"
import { formatStars, readStars, starsFrom } from "./stars"

describe("starsFrom", () => {
  test("reads a whole, non-negative stargazers_count", () => {
    expect(starsFrom({ stargazers_count: 1234 })).toBe(1234)
    expect(starsFrom({ stargazers_count: -1 })).toBeNull()
    expect(starsFrom({ stargazers_count: "12" })).toBeNull()
    expect(starsFrom(null)).toBeNull()
  })
})

describe("formatStars", () => {
  test("shows small counts in full and thousands with one decimal, rounded down", () => {
    expect(formatStars(0)).toBe("0")
    expect(formatStars(999)).toBe("999")
    expect(formatStars(1000)).toBe("1k")
    expect(formatStars(1250)).toBe("1.2k")
    expect(formatStars(9999)).toBe("9.9k")
    expect(formatStars(12345)).toBe("12k")
  })
})

describe("readStars", () => {
  test("returns null when the request fails", async () => {
    const failing = (async () => {
      throw new Error("offline")
    }) as unknown as typeof fetch
    expect(await readStars(failing)).toBeNull()
  })

  test("returns null on a non-OK response", async () => {
    const notFound = (async () => new Response("{}", { status: 404 })) as unknown as typeof fetch
    expect(await readStars(notFound)).toBeNull()
  })

  test("returns the count from the API body", async () => {
    const ok = (async () => Response.json({ stargazers_count: 42 })) as unknown as typeof fetch
    expect(await readStars(ok)).toBe(42)
  })
})
