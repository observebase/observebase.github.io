import { readFileSync } from "node:fs"
import { join } from "node:path"
import type { GlyphName } from "./glyphs"

export const AGENT_LOGOS = {
  "claude-code": { name: "Claude Code", file: "claudecode-color" },
  codex: { name: "Codex", file: "codex-color" },
  cursor: { name: "Cursor", file: "cursor" },
  copilot: { name: "GitHub Copilot", file: "githubcopilot" },
  "gemini-cli": { name: "Gemini CLI", file: "geminicli-color" },
  pi: { name: "Pi", file: "pi" },
  hermes: { name: "Hermes Agent", file: "hermesagent" },
  antigravity: { name: "Antigravity", file: "antigravity-color" },
  windsurf: { name: "Windsurf", file: "windsurf" },
  amp: { name: "Amp", file: "amp-color" },
  kiro: { name: "Kiro", file: "kiro-color" },
  junie: { name: "Junie", file: "junie-color" },
  cline: { name: "Cline", file: "cline" },
  "roo-code": { name: "Roo Code", file: "roocode" },
  goose: { name: "Goose", file: "goose" },
  opencode: { name: "opencode", file: "opencode" },
} as const

export type AgentLogoId = keyof typeof AGENT_LOGOS

export const MARQUEE_AGENTS: AgentLogoId[] = [
  "claude-code",
  "codex",
  "cursor",
  "copilot",
  "gemini-cli",
  "pi",
  "hermes",
  "antigravity",
  "windsurf",
  "amp",
  "kiro",
  "junie",
  "cline",
  "roo-code",
  "goose",
  "opencode",
]

export type StoreLogo = { name: string; icon: { slug: string } | { glyph: GlyphName } }

export const STORE_LOGOS: StoreLogo[] = [
  { name: "Prometheus", icon: { slug: "prometheus" } },
  { name: "ClickHouse", icon: { slug: "clickhouse" } },
  { name: "Loki", icon: { glyph: "logs" } },
  { name: "Tempo", icon: { glyph: "trace" } },
  { name: "Jaeger", icon: { slug: "jaeger" } },
  { name: "Elasticsearch", icon: { slug: "elasticsearch" } },
  { name: "OpenSearch", icon: { slug: "opensearch" } },
]

export function cleanSvg(svg: string, fillCurrent = false): string {
  let out = svg
    .replace(/<title>[\s\S]*?<\/title>/g, "")
    .replace(/<metadata>[\s\S]*?<\/metadata>/g, "")
    .replace(/\s(height|width)="1em"/g, "")
    .replace(/\sstyle="[^"]*"/g, "")
    .replace(/\sxmlns:c2pa="[^"]*"/g, "")
  if (fillCurrent && !/<svg[^>]*\sfill=/.test(out)) out = out.replace("<svg", '<svg fill="currentColor"')
  return out.replace("<svg", '<svg aria-hidden="true" focusable="false"')
}

export function listedName(names: string[]): string {
  if (names.length < 2) return names.join("")
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`
}

export function uniqueIds(svg: string, suffix: string): string {
  const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])
  return ids.reduce(
    (out, id) => out.split(`"${id}"`).join(`"${id}-${suffix}"`).split(`#${id})`).join(`#${id}-${suffix})`).split(`"#${id}"`).join(`"#${id}-${suffix}"`),
    svg,
  )
}

let logoCount = 0

export function agentLogoSvg(id: AgentLogoId): string {
  const path = join(process.cwd(), "node_modules/@lobehub/icons-static-svg/icons", `${AGENT_LOGOS[id].file}.svg`)
  logoCount += 1
  return uniqueIds(cleanSvg(readFileSync(path, "utf8")), `u${logoCount}`)
}

export function storeLogoSvg(slug: string): string {
  const path = join(process.cwd(), "node_modules/simple-icons/icons", `${slug}.svg`)
  return cleanSvg(readFileSync(path, "utf8"), true)
}
