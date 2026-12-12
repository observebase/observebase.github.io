import { describe, expect, test } from "bun:test"
import { AGENT_LOGOS, MARQUEE_AGENTS, STORE_LOGOS, agentLogoSvg, cleanSvg, listedName, storeLogoSvg, uniqueIds } from "./logos"

describe("cleanSvg", () => {
  test("drops the title, metadata, size and style, and hides it from assistive tech", () => {
    const svg = '<svg height="1em" style="flex:none" viewBox="0 0 24 24" width="1em"><title>X</title><path d="M0 0"/><metadata><x/></metadata></svg>'
    expect(cleanSvg(svg)).toBe('<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="M0 0"/></svg>')
  })

  test("fills with currentColor only when asked and no fill is set", () => {
    expect(cleanSvg("<svg><path/></svg>", true)).toBe('<svg aria-hidden="true" focusable="false" fill="currentColor"><path/></svg>')
    expect(cleanSvg('<svg fill="#fff"><path/></svg>', true)).toBe('<svg aria-hidden="true" focusable="false" fill="#fff"><path/></svg>')
  })
})

describe("listedName", () => {
  test("joins names with commas and a final and", () => {
    expect(listedName(["A"])).toBe("A")
    expect(listedName(["A", "B", "C"])).toBe("A, B and C")
  })
})

describe("logo files", () => {
  test("every marquee agent is listed once and its file exists", () => {
    expect(new Set(MARQUEE_AGENTS).size).toBe(MARQUEE_AGENTS.length)
    for (const id of Object.keys(AGENT_LOGOS) as (keyof typeof AGENT_LOGOS)[]) {
      expect(agentLogoSvg(id)).toStartWith("<svg")
    }
  })

  test("every store with a slug has a logo file", () => {
    for (const store of STORE_LOGOS) {
      if ("slug" in store.icon) expect(storeLogoSvg(store.icon.slug)).toContain("currentColor")
    }
  })
})

describe("uniqueIds", () => {
  test("suffixes every id and its references", () => {
    const svg = '<svg><mask id="m"/><g mask="url(#m)" filter="url(#f)"><use href="#m"/></g><filter id="f"/></svg>'
    expect(uniqueIds(svg, "u1")).toBe('<svg><mask id="m-u1"/><g mask="url(#m-u1)" filter="url(#f-u1)"><use href="#m-u1"/></g><filter id="f-u1"/></svg>')
  })

  test("gives two copies of the same logo different ids", () => {
    const ids = (svg: string) => [...svg.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])
    const first = ids(agentLogoSvg("antigravity"))
    const second = ids(agentLogoSvg("antigravity"))
    expect(first.length).toBeGreaterThan(0)
    expect(first.filter((id) => second.includes(id))).toEqual([])
  })
})
