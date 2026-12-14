import { resolveCandidate } from "./doc-links"

export type LandingLink = { label: string; href: string }
export type LandingGroup = { title: string; links: LandingLink[] }
type GroupSpec = { title: string; links: readonly { label: string; candidates: readonly string[] }[] }

export type DocsCard = { title: string; body: string; candidates: readonly string[]; more: string }

export const DOCS_CARDS: readonly DocsCard[] = [
  {
    title: "Quick start",
    body: "Run the demo on your laptop and ask Observer your first question.",
    candidates: ["docs/get-started/quick-start", "docs/get-started/install"],
    more: "",
  },
  {
    title: "Connect your stores",
    body: "Prometheus, ClickHouse, Loki, Tempo, Jaeger, Elasticsearch, OpenSearch and your model.",
    candidates: ["docs/connect/datasources-in-the-app", "docs/connect/prometheus"],
    more: "All connections",
  },
  {
    title: "Reference",
    body: "The observebase CLI, HTTP API, MCP tools, ObserveSpec and every setting.",
    candidates: ["docs/reference/api", "docs/reference/configuration"],
    more: "Open reference",
  },
]

export const ALSO_GROUP: GroupSpec = {
  title: "Also",
  links: [
    { label: "Chats and threads", candidates: ["docs/use/chat"] },
    { label: "Observations", candidates: ["docs/use/observations"] },
    { label: "Dashboards", candidates: ["docs/get-started/first-dashboard", "docs/use/edit-panel"] },
    { label: "Agents", candidates: ["docs/use/agents"] },
    { label: "Migrate from Grafana", candidates: ["docs/use/switch-from-grafana", "docs/use/import-grafana"] },
    { label: "Run in production", candidates: ["docs/operate/production"] },
  ],
}

export function resolveCards(cards: readonly DocsCard[], existingIds: ReadonlySet<string>): (DocsCard & { href: string })[] {
  return cards.flatMap((card) => {
    const href = card.candidates.map((candidate) => resolveLink(candidate, existingIds)).find((found) => found !== null)
    return href ? [{ ...card, href }] : []
  })
}

function resolveLink(candidate: string, existingIds: ReadonlySet<string>): string | null {
  return candidate.startsWith("https://") ? candidate : resolveCandidate(candidate, existingIds)
}

export function resolveGroups(groups: readonly GroupSpec[], existingIds: ReadonlySet<string>): LandingGroup[] {
  return groups
    .map((group) => ({
      title: group.title,
      links: group.links.flatMap(({ label, candidates }) => {
        const href = candidates.map((candidate) => resolveLink(candidate, existingIds)).find((found) => found !== null)
        return href ? [{ label, href }] : []
      }),
    }))
    .filter((group) => group.links.length > 0)
}
