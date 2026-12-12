export type SocialCard = { id: string; path: string; section: string; title: string }

export const SOCIAL_CARDS: readonly SocialCard[] = [
  { id: "home", path: "/", section: "Open source · self-hosted", title: "The observability workspace for humans and agents." },
  { id: "agents", path: "/agents/", section: "Agents", title: "Agents you can inspect and control." },
  { id: "migrate", path: "/migrate/", section: "Migrate", title: "Coming from Grafana, Kibana or OpenSearch Dashboards?" },
  { id: "vision", path: "/vision/", section: "Vision", title: "Incidents are handled by teams. Agents are now part of the team." },
  { id: "docs", path: "/docs/", section: "Docs", title: "Quick start, connections and reference." },
]

export const CARD_WIDTH = 1200
export const CARD_HEIGHT = 630

export function cardFor(pathname: string): SocialCard | null {
  const path = pathname.endsWith("/") ? pathname : `${pathname}/`
  return SOCIAL_CARDS.find((card) => card.path === path) ?? null
}

export function cardImagePath(card: SocialCard): string {
  return `/og/${card.id}.png`
}
