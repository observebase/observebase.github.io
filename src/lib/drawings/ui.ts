import { GLYPHS, type GlyphName } from "../glyphs"
import { agentLogoSvg, type AgentLogoId } from "../logos"
import { random } from "../ridge"

export function ic(name: GlyphName, size = 16, stroke = 1.8): string {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GLYPHS[name]}</svg>`
}

export function mark(size = 22): string {
  const h = Math.round(((size * 41) / 48) * 100) / 100
  return (
    `<svg width="${size}" height="${h}" viewBox="8 12 48 41" aria-hidden="true">` +
    '<rect x="8" y="12" width="20" height="9" rx="4.5" fill="var(--mark-upper)"/>' +
    '<rect x="32" y="12" width="11" height="9" rx="4.5" fill="var(--mark-upper)"/>' +
    '<circle cx="51.5" cy="16.5" r="4.5" fill="var(--mark-base)"/>' +
    '<rect x="8" y="27" width="30" height="9" rx="4.5" fill="var(--mark-middle)"/>' +
    '<rect x="42" y="27" width="14" height="9" rx="4.5" fill="var(--mark-middle)"/>' +
    '<rect x="8" y="42" width="48" height="11" rx="5.5" fill="var(--mark-base)"/></svg>'
  )
}

export function observer(size = 24): string {
  return (
    `<span class="av" style="width: ${size}px; height: ${size}px"><svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">` +
    '<circle cx="32" cy="32" r="32" fill="var(--observer-avatar)"/>' +
    '<g transform="translate(32 32.5) scale(0.64) translate(-32 -32.5)" fill="var(--observer-avatar-ink)">' +
    '<rect x="8" y="12" width="20" height="9" rx="4.5" fill-opacity="0.45"/><rect x="32" y="12" width="11" height="9" rx="4.5" fill-opacity="0.45"/>' +
    '<circle cx="51.5" cy="16.5" r="4.5" fill="#ffffff"/><rect x="8" y="27" width="30" height="9" rx="4.5" fill-opacity="0.7"/>' +
    '<rect x="42" y="27" width="14" height="9" rx="4.5" fill-opacity="0.7"/><rect x="8" y="42" width="48" height="11" rx="5.5"/></g></svg></span>'
  )
}

export function person(initials: string, tint = 1, size = 24): string {
  const fs = size <= 24 ? 10 : 12
  return `<span class="av u${tint}" style="width: ${size}px; height: ${size}px; font-size: ${fs}px">${initials}</span>`
}

export function agent(size = 24, glyph: GlyphName = "bot"): string {
  return `<span class="av ag" style="width: ${size}px; height: ${size}px">${ic(glyph, Math.round(size * 0.58), 2)}</span>`
}

export function logo(id: AgentLogoId, size = 18): string {
  return `<span class="lgo" style="width: ${size}px; height: ${size}px">${agentLogoSvg(id)}</span>`
}

const round1 = (v: number) => Math.round(v * 10) / 10

export type Spike = [start: number, end: number, peak: number, after: number]

export type SeriesOptions = { n?: number; base?: number; noise?: number; spike?: Spike; w?: number; h?: number; top?: number; smooth?: number }

export function seriesPoints(seed: number, options: SeriesOptions = {}): [number, number][] {
  const { n = 48, base = 0.4, noise = 0.06, spike, w = 600, h = 120, top = 1, smooth = 0.55 } = options
  const r = random(seed)
  let v = base
  const points: [number, number][] = []
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1)
    v = v * smooth + (base + (r() * 2 - 1) * noise) * (1 - smooth)
    let y = v
    if (spike) {
      const [a, b, peak, after] = spike
      if (t >= a && t <= b) y = v + (peak - base) * (1 - Math.abs((2 * (t - a)) / (b - a) - 1)) ** 0.6
      else if (t > b) y = v + after
    }
    points.push([round1(t * w), round1(h - Math.min(Math.max(y / top, 0.01), 0.99) * h)])
  }
  return points
}

export function series(seed: number, options: SeriesOptions = {}): string {
  return "M" + seriesPoints(seed, options).map(([x, y]) => `${x} ${y}`).join(" L")
}

export function sidebar(active = "Home", sub?: string): string {
  const ni = (name: string, glyph: GlyphName) => `<span class="ni${active === name && !sub ? " on" : ""}">${ic(glyph, 16)}<span>${name}</span></span>`
  const subs = (items: [string, string][]) =>
    '<div class="sub">' + items.map(([n, k]) => `<span class="ni${sub === n ? " on" : ""}"><span>${n}</span><small>${k}</small></span>`).join("") + "</div>"
  return (
    '<nav class="app-side" aria-hidden="true">' +
    `<div class="wm-row"><span class="wm">${mark(19)}Observebase</span></div>` +
    `<div class="wsr"><span class="wsm">D</span><span class="ell" style="flex: 1">Default</span>${ic("updown", 14)}</div>` +
    `<div class="sbtn">${ic("search", 14)}<span>Search or jump to</span><kbd>⌘K</kbd></div>` +
    ni("Home", "home") +
    ni("Observations", "obs") +
    ni("Dashboards", "grid") +
    ni("Logs", "logs") +
    subs([["Loki", "LogQL"], ["ClickHouse", "SQL"], ["Elasticsearch", "KQL"], ["OpenSearch", "KQL"]]) +
    ni("Traces", "traces") +
    subs([["Jaeger", "Search"], ["ClickHouse", "Search"], ["Tempo", "TraceQL"]]) +
    ni("Metrics", "metrics") +
    ni("Agent Studio", "bot") +
    '<div class="sl" style="margin-top: auto">Workspace</div>' +
    ni("Datasources", "db") +
    ni("API keys", "key") +
    ni("Users", "users") +
    ni("Audit", "audit") +
    ni("Settings", "gear") +
    `<div class="me">${person("IS", 1, 26)}<span class="tx2">Ishan<small>Signed in with Dex</small></span><span class="m">${ic("panel", 16)}</span></div>` +
    "</nav>"
  )
}

export function rail(active = "Dashboards"): string {
  const items: [GlyphName, string][] = [["search", ""], ["home", "Home"], ["obs", "Observations"], ["grid", "Dashboards"], ["logs", "Logs"], ["traces", "Traces"], ["metrics", "Metrics"], ["bot", "Agent Studio"]]
  const low: GlyphName[] = ["db", "key", "users", "audit", "gear"]
  return (
    `<nav class="rail" aria-hidden="true"><span class="fg">${mark(22)}</span>` +
    items.map(([g, n]) => `<span class="${n === active ? "on" : ""}">${ic(g, 16)}</span>`).join("") +
    '<span style="height: 12px"></span>' +
    low.map((g) => `<span>${ic(g, 16)}</span>`).join("") +
    `<span style="margin-top: auto">${ic("panel", 16)}</span>${person("IS", 1, 24)}</nav>`
  )
}

export function topbar(crumbs: string[], title: string, right = ""): string {
  const cr = crumbs.map((c) => `<span class="cr">${c}</span><span class="cr">/</span>`).join("")
  return `<div class="top">${cr}<b class="ell">${title}</b><span class="sp row" style="gap: 8px; flex: none">${right}</span></div>`
}

export function bell(): string {
  return `<span class="gb ic">${ic("bell", 16)}</span>`
}

export type ComposerOptions = { where?: string; model?: string; ph?: string; kind?: string; focus?: boolean; chip?: string; text?: string; audience?: string }

export function composer(options: ComposerOptions = {}): string {
  const {
    where = "In this chat",
    model = "Haiku 5.5 · Medium",
    ph = "Ask about your services, or describe what you need",
    kind = "Ask",
    focus = false,
    chip = "",
    text = "",
    audience = "Only you",
  } = options
  const c = chip ? `<span class="chipx">${chip}${ic("x", 11, 2)}</span>` : ""
  const body = text ? `<div class="ph fg">${text}</div>` : `<div class="ph">${ph}</div>`
  const wh = where ? `<span>·</span><span class="row" style="gap: 4px">${ic("msg", 12)}${where}</span>` : ""
  const md = model ? `<span class="mdl">${model}${ic("down", 12)}</span>` : '<span class="mdl"></span>'
  const kd = kind ? `<span class="kind">${kind}${ic("down", 12, 2)}</span>` : ""
  return (
    `<div class="comp${focus ? " focus" : ""}${model ? "" : " nc"}">${c}${body}<div class="f">` +
    `${kd}<span class="rsp">${observer(20)}Observer${ic("down", 12)}</span>` +
    `<span>·</span><span class="row" style="gap: 4px">${ic("lock", 12)}${audience}</span>${wh}` +
    `${md}<span class="send">${ic("up", 16, 2.2)}</span></div></div>`
  )
}

export function msg(avatar: string, name: string, body: string, time = ""): string {
  const t = time ? `<span>${time}</span>` : ""
  return `<div class="msg">${avatar}<div class="b"><div class="who"><b>${name}</b>${t}</div>${body}</div></div>`
}

export function ask(text: string, time: string): string {
  return `<div class="ubub"><span>${text}</span><small>${time}</small></div>`
}

export function app(side: string, main: string, dock = ""): string {
  return `<div class="app">${side}<div class="main">${main}</div>${dock}</div>`
}
