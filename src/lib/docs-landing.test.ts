import { describe, expect, test } from "bun:test"
import { ALSO_GROUP, DOCS_CARDS, resolveCards, resolveGroups } from "./docs-landing"

const pinnedDocs = new Set(
  [
    "concepts/agent",
    "concepts/datasources-and-variables",
    "concepts/observespec",
    "concepts/versions",
    "connect/clickhouse",
    "connect/llm-providers",
    "connect/oidc",
    "connect/prometheus",
    "get-started/first-dashboard",
    "get-started/install",
    "get-started/known-limitations",
    "get-started/quick-start",
    "get-started/what-is-slashobserve",
    "operate/logging",
    "operate/outbound-access",
    "operate/production",
    "operate/security-model",
    "operate/service-account-keys",
    "operate/upgrades-and-backups",
    "reference/configuration",
    "reference/datasources-file",
    "reference/api",
    "reference/observespec",
    "teams/folders",
    "teams/roles",
    "teams/saved-prompts",
    "use/chat",
    "use/cli",
    "use/edit-panel",
    "use/import-grafana",
    "use/mcp",
    "use/review",
  ].map((id) => `docs/${id}`),
)

function group(title: string, links: { label: string; candidates: string[] }[]) {
  return { title, links }
}

describe("resolveGroups", () => {
  test("passes an external candidate through unchanged", () => {
    const groups = resolveGroups(
      [group("Reference", [{ label: "Release notes", candidates: ["https://github.com/slashobserve/slashobserve/releases"] }])],
      new Set(),
    )
    expect(groups).toEqual([
      { title: "Reference", links: [{ label: "Release notes", href: "https://github.com/slashobserve/slashobserve/releases" }] },
    ])
  })

  test("takes the first candidate that resolves", () => {
    const groups = resolveGroups(
      [group("Signals", [{ label: "Loki", candidates: ["docs/connect/loki", "docs/use/logs-and-traces"] }])],
      new Set(["docs/use/logs-and-traces"]),
    )
    expect(groups[0].links).toEqual([{ label: "Loki", href: "/docs/use/logs-and-traces/" }])
  })

  test("drops a link with no resolving candidate and keeps its neighbours", () => {
    const groups = resolveGroups(
      [
        group("Signals", [
          { label: "Prometheus", candidates: ["docs/connect/prometheus"] },
          { label: "Annotations", candidates: ["docs/use/annotations"] },
        ]),
      ],
      new Set(["docs/connect/prometheus"]),
    )
    expect(groups[0].links.map((link) => link.label)).toEqual(["Prometheus"])
  })

  test("drops a group whose links all miss", () => {
    const groups = resolveGroups(
      [
        group("Empty", [{ label: "Gone", candidates: ["docs/gone"] }]),
        group("Kept", [{ label: "Here", candidates: ["docs/here"] }]),
      ],
      new Set(["docs/here"]),
    )
    expect(groups.map((found) => found.title)).toEqual(["Kept"])
  })
})

describe("the docs landing at the pinned docs", () => {
  test("shows the three cards, each on its first page that exists", () => {
    expect(resolveCards(DOCS_CARDS, pinnedDocs).map((card) => [card.title, card.href])).toEqual([
      ["Quick start", "/docs/get-started/quick-start/"],
      ["Connect your stores", "/docs/connect/prometheus/"],
      ["Reference", "/docs/reference/api/"],
    ])
  })

  test("drops a card with no page", () => {
    expect(resolveCards(DOCS_CARDS, new Set(["docs/get-started/install"])).map((card) => card.title)).toEqual(["Quick start"])
  })

  test("the also line keeps only topics that have a page", () => {
    const [also] = resolveGroups([ALSO_GROUP], pinnedDocs)
    expect(also.links).toEqual([
      { label: "Chats and threads", href: "/docs/use/chat/" },
      { label: "Dashboards", href: "/docs/get-started/first-dashboard/" },
      { label: "Migrate from Grafana", href: "/docs/use/import-grafana/" },
      { label: "Run in production", href: "/docs/operate/production/" },
    ])
  })
})
