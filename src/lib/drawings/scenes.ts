import type { GlyphName } from "../glyphs"
import { random } from "../ridge"
import { agent, app, ask, bell, composer, ic, logo, observer, person, rail, reply, series, sidebar, topbar, type Spike } from "./ui"

const ME = person("IS", 1)

const ci = (n: number, on = false) => `<span class="ci${on ? " on" : ""}">${n}</span>`
const ev = (n: number, label: string, on = false) => `<span class="ev${on ? " on" : ""}"><b>${n}</b>${label}</span>`
const ok = (size = 14) => `<span class="okc">${ic("check", size, 2.2)}</span>`

function afoot(text: string, pager = ""): string {
  const p = pager ? `<span>${ic("left", 12)}${pager}${ic("right", 12)}</span>` : ""
  return `<div class="afoot"><span>${ic("check", 12, 2)}${text}${ic("right", 12)}</span>${p}</div>`
}

function acts(time: string): string {
  const glyphs: GlyphName[] = ["copy", "bookmark", "refresh", "smile", "comment", "link"]
  return '<div class="acts">' + glyphs.map((g) => `<span>${ic(g, 16)}</span>`).join("") + `<small>${time}</small></div>`
}

function etable(title: string, cols: string[], rows: (string | number)[][]): string {
  const cls = (i: number) => (i ? "n" : "")
  const head = cols.map((c, i) => `<th class="${cls(i)}">${c}</th>`).join("")
  const body = rows.map((r) => "<tr>" + r.map((v, i) => `<td class="${cls(i)}">${v}</td>`).join("") + "</tr>").join("")
  return `<div class="etbl"><h5>${title}</h5><table><tr>${head}</tr>${body}</table></div>`
}

function chatMain(title: string, feed: string, options: Parameters<typeof composer>[0] = {}): string {
  const right = `<span class="gb">${ic("history", 16)}History</span><span class="gb priv">${ic("lock", 11)}Private</span>${bell()}`
  return topbar(["Chats"], title, right) + `<div class="feed"><div class="col">${feed}</div>${composer(options)}</div>`
}

type Step = [icon: GlyphName, title: string, tool: string, seconds: number]

function runDock(sub: string, stats: string[], window: string, tabs: [string, number][], steps: Step[], total: number): string {
  const tb = tabs.map(([n, c], i) => `<span class="${i === 0 ? "on" : ""}">${n}<i>${c}</i></span>`).join("")
  let at = 0
  const rows = steps
    .map(([icon, title, tool, dur]) => {
      const left = Math.min((at / total) * 100, 97)
      const width = Math.max((dur / total) * 100, 3)
      at += dur
      const d = dur < 10 ? `${dur.toFixed(1)} s` : `${dur.toFixed(0)} s`
      return (
        `<div class="rs">${ic("right", 13)}${ic(icon, 16)}<span style="min-width: 0"><span class="t">${title}</span><span class="tl">${tool}</span></span>` +
        `<span class="bar"><i style="left: ${left.toFixed(1)}%; width: ${width.toFixed(1)}%"></i></span><span class="d">${d}</span></div>`
      )
    })
    .join("")
  const st = stats.map((s) => `<span>${s}</span>`).join("")
  return (
    '<aside class="dock">' +
    `<div class="rh"><span style="flex: 1; min-width: 0"><b>Run</b><small>${sub}</small></span>` +
    `<span class="gb o">${ic("refresh", 15)}Re-run</span><span class="gb ic">${ic("expand", 15)}</span><span class="gb ic">${ic("x", 16)}</span></div>` +
    `<div style="padding: 4px 16px 0"><div class="tabs">${tb}</div></div>` +
    `<div class="rstat"><b>${ic("check", 13, 2.2)}Done</b>${st}</div><div class="rwin">${window}</div>${rows}</aside>`
  )
}

export function hero(): string {
  const answer =
    `<div class="tx">load-generator has the most failed spans in the last 15 minutes, 38, followed by frontend with 18.${ci(1, true)} ` +
    `kafka has the most ERROR-level log lines in the last 15 minutes, 168.${ci(2)}</div>` +
    `<div class="evs">${ev(1, "Failed spans by service (last 15m)", true)}${ev(2, "ERROR log lines by service (last 15m)")}</div>` +
    etable("Failed spans by service (last 15m)", ["ServiceName", "errors"], [["load-generator", 38], ["frontend", 18], ["product-catalog", 16], ["frontend-proxy", 13]]) +
    afoot("Answered in 16 s · 2 queries") +
    acts("13:38")
  const feed = '<div class="day">Today</div>' + ask("Which service has the most errors in the last 15 minutes?") + reply(answer)
  const steps: Step[] = [
    ["nodes", "Ran a query on ch: 10 rows", "query_instant · 10 rows · evidence 1", 0.1],
    ["search", "Checked what already exists and found nothing like it", "find_existing", 0.3],
    ["nodes", "Ran a query on ch: 3 rows", "query_instant · 3 rows · evidence 2", 1.3],
    ["x", "The answer was sent back for a fix: it gave counts without an evidence panel", "save_answer", 0.0],
    ["file", "Saved the answer", "save_answer", 0.1],
  ]
  const dock = runDock("Ask by Observer, 13:38 to 13:38", ["16 s", "5 steps", "2.8k tokens", "$0.00", "Haiku 5.5, Medium"], "Window 13:23 to 13:38 GMT+5:30", [["Trace", 5], ["Evidence", 2]], steps, 1.9)
  return app(sidebar("Home"), chatMain("Which service has the most errors in the last 15 minutes?", feed), dock)
}

const P95_QUESTION = "Which service has the slowest p95 latency in the last 15 minutes?"
const P95_TITLE = "Which service has the slowest p95 latency in the last 15..."

export function answer(): string {
  const rows = [["load-generator", "2,638.7", "1,558"], ["payment", "1,700.4", "65"], ["email", "1,646.6", "124"], ["checkout", "1,367.6", "404"], ["ad", "499.3", "600"], ["frontend-web", "354.5", "11,600"]]
  const body =
    `<div class="tx"><p>load-generator has the slowest p95 latency in the window, at about 2,639 ms over 1,558 spans.${ci(1, true)} ` +
    "It is the synthetic traffic generator rather than a user-facing service, so the next slowest real service is the one to watch: " +
    "payment, at about 1,700 ms, though it has only 65 spans, so that figure is a small sample.</p>" +
    "<p>Window: 14:44:58 to 14:59:58 IST, from ClickHouse otel_traces, p95 of span Duration per ServiceName.</p></div>" +
    `<div class="evs">${ev(1, "p95 span duration by service (ClickHouse)", true)}</div>` +
    etable("p95 span duration by service (ClickHouse)", ["ServiceName", "p95 ms", "spans"], rows) +
    afoot("Answered in 16 s · 1 query", "2 of 2") +
    acts("14:59")
  const feed = '<div class="day">Today</div>' + ask(P95_QUESTION) + reply(body)
  return app(sidebar("Home"), chatMain(P95_TITLE, feed))
}

export function investigation(): string {
  const steps: Step[] = [
    ["search", "Checked what already exists and found nothing like it", "find_existing", 0.8],
    ["search", "Listed 8 datasources", "list_datasources", 2.3],
    ["search", "Listed 19 services and their span names on jaeger", "get_schema", 2.9],
    ["search", "Listed 18 services and their span names on tempo", "get_schema", 10],
    ["x", "The trace_stats call was sent back for a fix: trace_stats needs a service", "trace_stats", 0.1],
    ["x", "Find the slow path on jaeger: could not check, query timed out", "trace_slow_path", 16],
    ["nodes", "Read trace stats on tempo: 8779 spans, p95 1023 ms", "trace_stats", 19],
    ["nodes", "Read trace stats on tempo: 11 spans, p95 4289 ms", "trace_stats", 0.8],
    ["nodes", "Read trace stats on tempo: 204 spans, p95 459 ms", "trace_stats", 0.7],
    ["nodes", "Read trace stats on tempo: 4677 spans, p95 5838 ms", "trace_stats", 1.6],
    ["nodes", "Read trace stats on tempo: 6774 spans, p95 303 ms", "trace_stats", 1.8],
    ["x", "The answer was sent back for a fix: it gave counts without an evidence panel", "save_answer", 0.0],
    ["nodes", "Ran a query on tempo: 612 rows", "query_range · 612 rows · evidence 1", 0.2],
    ["x", "Suggestion rejected: 1 issue (schema)", "save_answer", 0.0],
    ["file", "Saved the answer", "save_answer", 1.2],
  ]
  const dock = runDock("Ask by Observer, 03:34 to 03:38", ["3 min 27 s", "15 steps", "9.8k tokens", "$0.01", "Haiku 5.5, Medium"], "Window 02:34 to 03:34 GMT+5:30", [["Trace", 15], ["Evidence", 1]], steps, 58)
  const body =
    '<div class="tx"><ul>' +
    "<li><b>v2 ResolveBoolean:</b> the slowest and the most failing, p95 5838 ms, p99 14423 ms, errors 1291 of 4677 spans.</li>" +
    "<li><b>v1 ResolveAll:</b> p95 459 ms, p99 1555 ms, no errors.</li>" +
    "<li><b>resolveBoolean (no package prefix):</b> the most spans, p95 303 ms, p99 2830 ms, no errors.</li></ul>" +
    "<p>The slow stretches for v2 ResolveBoolean were about 02:48 to 03:00 IST and 03:18 to 03:30 IST, when its per-6-minute p95 went above 8 seconds.</p>" +
    "<p>Not checked:</p><ul><li>Jaeger: the route-level slow-path read timed out, so per-route self time is not known.</li>" +
    "<li>ClickHouse and Loki: both were not read.</li></ul></div>" +
    `<div class="evs">${ev(1, "Slow flagd ResolveBoolean spans over 1s (Tempo)")}</div>` +
    afoot("Answered in 3 min 27 s · 1 query", "2 of 2")
  const feed = ask("Which flagd routes are slowest right now?") + reply(body)
  return app(sidebar("Home"), chatMain("Which flagd routes are slowest right now?", feed), dock)
}

export function observation(): string {
  const act = (av: string, who: string, verb: string, when: string, body = "") =>
    `<div class="msg">${av}<div class="b"><div class="who"><b>${who}</b><span>${verb}</span><span>${when}</span></div>${body}</div></div>`
  const lat = series(31, { base: 0.35, noise: 0.05, spike: [0.25, 0.45, 0.9, -0.1], w: 300, h: 90, top: 1.1 })
  const lat2 = series(32, { base: 0.2, noise: 0.04, w: 300, h: 90, top: 1.1 })
  const discussion =
    '<div class="day">Today</div>' +
    act(ME, "Ishan", "started this observation", "03:41", '<p class="lbl" style="margin: 4px 0 0">flagd ResolveBoolean is slow · In Demo</p>') +
    act(observer(), "Observer", "added a block", "03:41", `<p class="tx row" style="gap: 6px">${ic("traces", 13)}Panel: p95 of flagd ResolveBoolean <span class="lbl">Tempo, live</span></p>`) +
    act(ME, "Ishan", "commented", "03:52", "<p class=\"tx\">Both slow stretches line up with the load generator's busy minutes. Is flagd short of CPU?</p>") +
    act(observer(), "Observer", "replied", "03:53", `<p class="tx">Not from what I read. flagd CPU stayed under 40% in both stretches.${ci(1)}</p>` + afoot("Answered in 41 s · 2 queries"))
  const doc =
    '<aside class="dock">' +
    `<div class="rh bb" style="align-items: center"><span style="flex: 1"><b>Observation</b></span><span class="tag warn">Open</span><span class="gb o">${ic("check", 14)}Resolve</span><span class="gb ic">${ic("share", 15)}</span><span class="gb ic">${ic("x", 16)}</span></div>` +
    '<div style="padding: 18px 16px; display: flex; flex-direction: column; gap: 12px">' +
    '<b style="font-size: 20px; letter-spacing: -.02em; line-height: 1.25">flagd ResolveBoolean is slow</b>' +
    `<span class="row lbl">${person("IS", 1, 18)}Started by Ishan, 12 min ago · In Demo</span>` +
    '<div class="blk"><h4>What happened</h4><p style="font-size: 13px; line-height: 1.55; margin: 0">v2 ResolveBoolean p95 went above 8 s from 02:48 to 03:00 and from 03:18 to 03:30 IST. 1,291 of 4,677 spans failed.</p></div>' +
    '<div style="display: grid; grid-template-columns: 160px minmax(0,1fr); gap: 12px">' +
    '<div class="blk"><h4 style="font-weight: 500; font-size: 13px">p95, last hour</h4><span class="big">5.84<small>s</small></span><span class="tag warn" style="align-self: flex-start">Above 1 s</span></div>' +
    `<div class="blk"><h4 style="font-weight: 500; font-size: 13px">p95 by operation</h4><svg viewBox="0 0 300 90" preserveAspectRatio="none" style="width: 100%; height: 76px" aria-hidden="true"><path d="${lat}" fill="none" stroke="var(--series-1)" stroke-width="1.5"/><path d="${lat2}" fill="none" stroke="var(--series-5)" stroke-width="1.5"/></svg>` +
    '<div class="leg"><span><i style="background: var(--series-1)"></i>v2 ResolveBoolean</span><span><i style="background: var(--series-5)"></i>v1 ResolveAll</span></div></div></div>' +
    '<div class="blk"><h4>Next steps</h4><div class="col" style="gap: 6px; font-size: 13px">' +
    "<span>Read the Jaeger slow paths again once the read stops timing out</span><span>Compare with flagd sync stream reconnects</span></div></div>" +
    "</div></aside>"
  const comp = composer({ ph: "Write a comment", model: "", audience: "Everyone here" })
  const main = topbar(["Observations"], "flagd ResolveBoolean is slow", bell()) + `<div class="feed"><div class="col">${discussion}</div>${comp}</div>`
  return app(sidebar("Observations"), main, doc)
}

function spark(seed: number, base: number, tone: string, spike?: Spike): string {
  const p = series(seed, { n: 60, base, noise: 0.08, spike, w: 300, h: 56, top: 1 })
  return (
    '<svg viewBox="0 0 300 56" preserveAspectRatio="none" style="width: calc(100% + 24px); height: 52px; margin: auto -12px 0; display: block" aria-hidden="true">' +
    `<path d="${p} L300,56 L0,56 Z" fill="var(--${tone})" fill-opacity=".18"/><path d="${p}" fill="none" stroke="var(--${tone})" stroke-width="1.5"/></svg>`
  )
}

export function dashboard(): string {
  const stat = (title: string, ds: string, v: string, unit: string, healthy: boolean, seed: number, base: number, tone: string, spike?: Spike) => {
    const okl = healthy ? `<span class="okl">${ic("check", 12, 2.2)}OK</span>` : '<span class="okl" style="visibility: hidden">OK</span>'
    const dsx = ds ? `<small>${ds}</small>` : ""
    return (
      `<div class="pnl" style="height: 150px"><div class="ph"><span class="ell">${title}</span>${dsx}<span class="sp row" style="gap: 8px">${ic("info", 14)}${ic("more", 14)}</span></div>` +
      `<div class="v">${v}<small>${unit}</small></div>${okl}${spark(seed, base, tone, spike)}</div>`
    )
  }
  const services = ["ad", "cart", "checkout", "currency", "email", "flagd", "frontend", "frontend-proxy"]
  const tones = services.map((_, i) => `series-${i + 1}`)
  const multi = (title: string, seed: number, spikes: Record<number, Spike>) => {
    const paths = tones
      .map((t, i) => `<path d="${series(seed + i, { n: 60, base: 0.15 + 0.07 * (i % 5), noise: 0.05, spike: spikes[i], w: 300, h: 120, top: 1 })}" fill="none" stroke="var(--${t})" stroke-width="1.3"/>`)
      .join("")
    const leg = services.map((s, i) => `<span><i style="background: var(--${tones[i]})"></i>${s}</span>`).join("")
    return (
      `<div class="pnl" style="height: 300px"><div class="ph"><span class="ell">${title}</span><small>prom</small><span class="sp">${ic("more", 14)}</span></div>` +
      `<svg viewBox="0 0 300 120" preserveAspectRatio="none" style="width: 100%; height: 150px; margin-top: 10px" aria-hidden="true">${paths}</svg>` +
      `<div class="axis" style="padding-bottom: 6px"><span>18:00</span><span>18:15</span><span>18:30</span></div><div class="leg" style="padding-bottom: 12px">${leg}</div></div>`
    )
  }
  const grid =
    '<div class="g3">' +
    stat("Front-door requests per second", "", "15.08", "req/s", false, 41, 0.45, "series-1") +
    stat("Server errors", "prom", "0.00", "%", true, 42, 0.05, "status-ok", [0.3, 0.36, 0.6, 0]) +
    stat("p95 latency", "prom", "49.44", "ms", false, 43, 0.15, "series-1", [0.3, 0.4, 0.7, 0]) +
    stat("Orders placed", "prom", "1.67", "/min", false, 44, 0.4, "series-1") +
    stat("Payment errors", "", "0.00", "%", true, 45, 0.02, "status-ok") +
    stat("Services reporting", "prom", "15", "", false, 46, 0.3, "series-1") +
    "</div>" +
    `<div class="grp" style="margin-top: 14px">${ic("down", 14)}Is traffic healthy?</div>` +
    '<div class="g3">' +
    multi("Requests per second by service", 50, {}) +
    multi("Error ratio by service", 60, { 5: [0.4, 0.48, 0.95, 0] }) +
    multi("p95 latency by service", 70, { 2: [0.45, 0.55, 0.95, 0], 4: [0.5, 0.55, 0.7, 0] }) +
    "</div>"
  const head =
    '<div class="top"><span class="cr">Dashboards</span><span class="cr">/</span><span class="cr">Demo</span><span class="cr">/</span><b>Astronomy Shop overview</b>' +
    '<span class="lbl">2 views in 30 days</span><span class="row lbl" style="gap: 6px"><i class="dot"></i>Live · v1</span></div>' +
    `<div class="row" style="gap: 8px; padding: 0 24px 12px"><span class="gb o">${ic("plus", 15)}Add annotation</span><span class="gb o">${ic("clock", 15)}Last 1 hour</span><span class="gb ic">${ic("refresh", 15)}</span>` +
    `<span class="gb o" style="width: 150px; justify-content: space-between">Browser time${ic("down", 13)}</span><span class="gb o">1m${ic("down", 13)}</span>` +
    `<span class="gb">${ok(15)}Queries OK</span><span class="gb ic">${ic("more", 15)}</span><span class="gb">${ic("share", 15)}Share</span></div>`
  const proposal =
    '<div class="card" style="margin-top: 8px; padding: 12px 14px; display: flex; flex-direction: column; gap: 8px">' +
    `<span class="row lbl">${ic("branch", 13)}Proposed change</span><b style="font-size: 14px">Astronomy Shop overview, version 2</b>` +
    '<span class="m" style="font-size: 13px">Adds Payment errors by card type under Are orders flowing?</span>' +
    `<div class="row" style="gap: 8px"><span class="gb o">${ic("eye", 14)}Preview</span><span class="gb p">${ic("merge", 14)}Merge</span></div></div>`
  const feed =
    ask("Add a panel for payment errors by card type under orders.") +
    reply('<div class="tx">I drafted version 2 with one new panel. It reads payment errors by card type from prom.</div>' + proposal)
  const side =
    '<aside class="dock w4">' +
    `<div class="rh" style="align-items: center"><span style="flex: 1"><span class="tabs"><span class="on">Chat</span><span>Discussion</span><span>Activity</span></span></span><span class="gb ic">${ic("x", 16)}</span></div>` +
    `<div class="row lbl" style="padding: 0 16px 8px; justify-content: space-between"><span class="row" style="gap: 4px">${ic("lock", 11)}Only you</span><span class="row" style="gap: 4px">${ic("plus", 12)}New chat</span></div>` +
    `<div class="feed" style="padding: 0 16px"><div class="col">${feed}</div>` +
    composer({ ph: "Ask about Astronomy Shop overview, or describe a change", chip: "Dashboard: Astronomy Shop overview", focus: true, model: "" }) +
    "</div></aside>"
  return app(rail("Dashboards"), head + `<div style="padding: 0 24px; overflow: hidden; flex: 1">${grid}</div>`, side)
}

function histogram(seed: number, n: number, w: number, h: number): string {
  const r = random(seed)
  const bw = w / n
  let out = ""
  for (let i = 0; i < n; i++) {
    const a = h * (0.55 + r() * 0.4)
    const b = a * (0.45 + r() * 0.15)
    const x = (i * bw + 1).toFixed(1)
    const width = (bw - 2).toFixed(1)
    out += `<rect x="${x}" y="${(h - a).toFixed(1)}" width="${width}" height="${(a - b).toFixed(1)}" fill="var(--muted-foreground)" fill-opacity=".45"/>`
    out += `<rect x="${x}" y="${(h - b).toFixed(1)}" width="${width}" height="${b.toFixed(1)}" fill="var(--series-1)"/>`
    if (r() < 0.2) out += `<rect x="${x}" y="${(h - 2).toFixed(1)}" width="${width}" height="2" fill="var(--status-critical)"/>`
  }
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="width: 100%; height: ${h}px; display: block" aria-hidden="true">${out}</svg>`
}

export function logs(): string {
  const lines: [string, "Info" | "Other", string][] = [
    ["2026-12-15 18:39:47.039", "Info", "Currency changed to CHF"],
    ["2026-12-15 18:39:47.039", "Info", "Currency changed to CHF"],
    ["2026-12-15 18:39:46.995", "Info", "API request completed"],
    ["2026-12-15 18:39:46.994", "Info", "Product Found"],
    ["2026-12-15 18:39:46.957", "Other", '"GET /api/products/6E92ZMYYFZ HTTP/1.1" 200 - via_upstream "python-requests/2.34.2" frontend'],
    ["2026-12-15 18:39:46.955", "Info", "User browsing product: 6E92ZMYYFZ"],
    ["2026-12-15 18:39:45.264", "Info", "Consumed record with orderId: cc4c4609-f888-11f1-840a-7a601951229f"],
    ["2026-12-15 18:39:45.257", "Info", "Multi-item checkout completed for user cc47ca16-f888-11f1-b612-7e8d7bd44c4a"],
    ["2026-12-15 18:39:45.244", "Info", "API request completed"],
    ["2026-12-15 18:39:45.231", "Info", "User browsing product: L9ECAV7KIM"],
    ["2026-12-15 18:39:45.197", "Info", "Currency changed to USD"],
  ]
  const tone = { Info: "series-1", Other: "muted-foreground" }
  const cols = "grid-template-columns: 200px 80px minmax(0,1fr)"
  const rows = lines
    .map(([t, lv, m]) => `<div class="ln" style="${cols}; font-size: 12.5px; padding: 7px 14px"><span>${t}</span><span style="color: var(--${tone[lv]}); font-family: inherit">${lv}</span><span>${m}</span></div>`)
    .join("")
  const fields = ["amount_currencyCode", "amount_nanos", "amount_units_high", "amount_units_low", "cardType", "container_id", "demo_order_amount", "demo_order_id", "detected_level", "flags", "service_name"]
  const fl = fields.map((f) => `<div class="row mono" style="gap: 8px; height: 29px; font-size: 12.5px">${ic("right", 12)}${f}</div>`).join("")
  const head = topbar(
    ["Logs"],
    "Loki",
    `<span class="gb o">${ic("clock", 15)}Last 1 hour</span><span class="gb o">${ic("radio", 15)}Live tail</span>` +
      `<span class="gb o m" style="width: 180px; justify-content: space-between; font-weight: 400">Saved searches${ic("down", 13)}</span>` +
      `<span class="gb">${ic("bookmark", 15)}Save search</span><span class="gb ic">${ic("copy", 15)}</span><span class="gb">${ic("msg", 15)}Chat</span>${bell()}`,
  )
  const q =
    '<div class="xpl" style="margin: 12px 24px 0; padding: 14px 16px">' +
    `<span class="tabs"><span>${ic("filter", 13)}Builder</span><span class="on">${ic("code", 13)}LogQL</span><span>${ic("sparkle", 13)}Write a query</span></span>` +
    '<div class="row" style="gap: 10px; margin-top: 12px"><div class="code" style="flex: 1; font-size: 13px; padding: 10px 12px">{service_name=~".+"}</div><span class="gb p">Run query</span></div></div>' +
    '<div class="xpl" style="margin: 12px 24px 0; padding: 14px 16px 10px">' +
    '<div class="row" style="font-size: 13px"><span class="lbl" style="font-size: 13px">120,244 lines in the last hour</span><span class="sp row" style="gap: 14px; font-size: 13px"><b>All <span class="tag">120,244</span></b><span>Error <span class="tag">45</span></span><span>Warning <span class="tag">3</span></span><span>Info <span class="tag">60,903</span></span><span>Other <span class="tag">59,293</span></span></span></div>' +
    `<div style="margin-top: 10px">${histogram(81, 56, 1100, 48)}</div><div class="axis"><span>17:40</span><span>17:50</span><span>18:00</span><span>18:10</span><span>18:20</span><span>18:30</span></div></div>`
  const body =
    '<div class="xpl" style="margin: 12px 24px 0; display: grid; grid-template-columns: 248px minmax(0,1fr); overflow: hidden; flex: 1; min-height: 0">' +
    `<div class="br" style="padding: 14px 16px"><b style="font-size: 14px">Fields</b><div class="lbl">From the stream labels, 50 fields</div><div class="sbtn" style="margin: 10px 0">Search field names</div><div class="lbl" style="margin-bottom: 4px">Available <span class="tag">50</span></div>${fl}</div>` +
    '<div style="min-width: 0">' +
    `<div class="row" style="padding: 10px 14px; gap: 10px"><span class="tabs"><span class="on">Documents</span><span>Patterns</span></span><span class="lbl" style="font-size: 13px">50 lines in 0.2 s</span><span class="sp row" style="gap: 8px"><span class="gb o">${ic("grid", 14)}Add to dashboard</span><span class="gb o">${ic("obs", 14)}Add to observation</span></span></div>` +
    `<div class="ln hd" style="${cols}; font-family: inherit; padding: 8px 14px"><span>Time</span><span></span><span>Message</span></div>` +
    `${rows}</div></div>`
  return app(sidebar("Logs", "Loki"), head + q + body)
}

type Work = [title: string, when: string, by: string, cost: string, status: "Done" | "Failed"]

function agentPage(name: string, line: string, stats: [number, number, string, string, string], work: Work[], avatar: string): string {
  const [runs, failed, cost, costNote, wait] = stats
  const rows = work
    .map(([t, w, by, c, s]) => `<div class="work"><span><b>${t}</b><small><span>${w}</span><span>${by}</span><span>${c}</span></small></span><span${s === "Failed" ? ' class="crit"' : ""}>${s}</span></div>`)
    .join("")
  const head = topbar(["Agent Studio"], name, `<span class="gb">${ok()}On</span>${bell()}`)
  const body =
    '<div style="padding: 10px 24px 0; display: flex; flex-direction: column; gap: 22px; overflow: hidden">' +
    `<div class="row m" style="gap: 8px; font-size: 14px">${avatar}${line}</div>` +
    `<div class="stat4"><span><small>Runs</small><b>${runs}</b></span><span><small>Failed</small><b>${failed}</b></span><span><small>Cost</small><b>${cost}</b><em>${costNote}</em></span><span><small>Median wait</small><b>${wait}</b></span></div>` +
    '<span class="lbl">Last 7 days, everyone</span>' +
    `<div><b style="font-size: 15px; display: block; margin-bottom: 6px">Recent work</b>${rows}</div></div>`
  return app(sidebar("Agent Studio"), head + body)
}

export function agentRuns(): string {
  const rule = "Error rate of checkout > 2% for 5 minutes"
  const wake = (kind: string, glyph: GlyphName, on: string, note: string, title: string, tail: string) =>
    `<div class="msg">${agent(24)}<div class="b"><div class="who"><b>Checkout watcher</b><span>${kind}</span></div>` +
    `<p class="tx row" style="gap: 6px; flex-wrap: wrap">Woke on <span class="tag acc">${ic(glyph, 12)}${on}</span>${note}</p>` +
    `<div class="row" style="gap: 8px; margin-top: 8px; font-size: 13px">${ok()}<b class="ell">${title}</b><span class="lbl" style="white-space: nowrap">${tail}</span>${ic("right", 12)}</div></div></div>`
  const feed =
    '<div class="day">Today</div>' +
    wake("Event trigger", "zap", "Annotation added", '"Deploy checkout v3.2.0"', "Checkout v3.2.0 deploy check: no break", "Finding · last 3 h ago") +
    wake("Rule trigger", "gauge", rule, "", "Checkout 5xx follows payment timeouts", "Finding · 1 reply · last 2 h ago") +
    wake("Rule trigger", "gauge", rule, "", "Checkout 5xx again follows payment timeouts", "Finding · last 4 min ago")
  const entry = (when: string, title: string, again = "") =>
    `<div class="row lbl" style="justify-content: space-between">${when}<span>Open run</span></div>` +
    `<div class="card row" style="padding: 10px 12px; gap: 8px; font-size: 13px">${observer(22)}<b style="white-space: nowrap">Observer finished</b><span class="m ell" style="flex: 1">${title}</span><u style="white-space: nowrap">View the run</u></div>` +
    (again ? `<span class="row" style="gap: 6px; font-size: 12px; color: var(--on-primary-container)">${ic("refresh", 12)}${again}</span>` : "")
  const dock =
    '<aside class="dock">' +
    `<div class="rh bb" style="align-items: center">${ic("file", 15)}<span style="flex: 1; min-width: 0"><b>Checkout watcher</b></span><span class="lbl">Observation</span><span class="gb ic">${ic("ext", 15)}</span><span class="gb ic">${ic("x", 16)}</span></div>` +
    '<div style="padding: 14px 16px; display: flex; flex-direction: column; gap: 10px">' +
    entry("Today, 13:44 · Finding", "Checkout 5xx again follows payment timeouts", "3rd time this week, like Today 11:52 and Tue 10:12") +
    entry("Today, 11:52 · Finding", "Checkout 5xx follows payment timeouts", "2nd time this week, like Tue 10:12") +
    entry("Today, 10:40 · Finding, no incident", "Checkout v3.2.0 deploy check: no break") +
    "</div></aside>"
  const head =
    `<div class="top"><span class="gb ic">${ic("left", 16)}</span><b class="ell">Checkout watcher</b><i class="dot"></i>` +
    `<span class="sp row" style="gap: 8px; flex: none"><span class="gb o">${ic("filter", 14)}Setup</span><span class="gb ic o">${ic("pause", 14)}</span><span class="gb p">${ic("play", 14)}Run now</span><span class="gb ic">${ic("more", 16)}</span>${bell()}</span></div>`
  const comp = composer({ ph: "Ask Checkout watcher, or write to everyone here", model: "", to: `${agent(20)}Checkout watcher`, pick: false, audience: "Everyone here" })
  return app(sidebar("Agent Studio"), head + `<div class="feed"><div class="col">${feed}</div>${comp}</div>`, dock)
}

export function observerPage(): string {
  const work: Work[] = [
    [P95_QUESTION, "3 h ago", "by Ishan", "&lt;$0.01", "Done"],
    ["Which flagd routes are slowest right now?", "3 h ago", "by Ishan", "$0.01", "Done"],
    ["Which service has the most errors in the last 15 minutes?", "5 h ago", "by Ishan", "&lt;$0.01", "Done"],
    ["Which service has the highest error rate in the last 15 minutes?", "15 h ago", "by Ishan", "$0.01", "Done"],
    ["Which flagd routes are slowest right now?", "15 h ago", "by Ishan", "$0.01", "Failed"],
    ["Why is checkout latency high in the last 30 minutes?", "17 h ago", "by Ishan", "$0.03", "Done"],
    ["What is the p95 latency of the checkout service over the last 30 minutes?", "17 h ago", "by Ishan", "$0.01", "Done"],
    ["Which services in the shop have the highest error rate right now?", "18 h ago", "by Ishan", "&lt;$0.01", "Done"],
  ]
  return agentPage("Observer", "Runs for anyone who asks · anthropic claude-haiku-5-5", [30, 8, "at least $0.28", "3 runs without usage", "0 s"], work, observer(24))
}

function studio(dock = ""): string {
  type Row = [mark: string, name: string, kind: string, line: string, owner: string, last: string, spend: string, used: number]
  const rows: Row[] = [
    [observer(28), "Observer", "Built in", "Answers chats, comments and mentions", "Workspace", "Done<small>2 min ago</small>", "No cap", 0],
    [agent(28), "Checkout watcher", "Custom", "Error rate of checkout &gt; 2% for 5 minutes", `${person("IS", 1, 20)}Ishan`, "Done<small>4 min ago</small>", "<b>$12.40</b> of $40", 31],
    [agent(28), "Cart service health (nightly)", "Custom", "Every day", `${person("IS", 1, 20)}Ishan`, "Done<small>11 h ago</small>", "<b>$0.42</b> of $20", 2],
    [logo("claude-code", 22), "Claude Code", "MCP", "Connected through MCP", `${person("IS", 1, 20)}Ishan`, "Done<small>1 h ago</small>", "No cap", 0],
  ]
  const cols = "grid-template-columns: 40px minmax(0, 3fr) minmax(0, 1fr) 110px 120px 150px 60px"
  const tr = rows
    .map(
      ([m, name, kind, line, owner, last, spend, used]) =>
        `<div class="arow" style="${cols}"><span>${m}</span><span style="min-width: 0"><span class="row" style="gap: 8px"><b class="ell">${name}</b><span class="tag">${kind}</span></span><small class="ell">${line}</small></span>` +
        `<span class="row m" style="gap: 6px">${owner}</span><span class="row" style="gap: 6px"><i class="dot"></i>Active</span><span class="two">${last}</span>` +
        `<span class="two">${used ? `<span>${spend}</span><div class="meter"><i style="width: ${used}%"></i></div>` : `<span class="m">${spend}</span>`}</span>` +
        `<span class="row m" style="gap: 10px; justify-content: flex-end">${kind === "Custom" ? ic("play", 15) : ""}${ic("more", 16)}</span></div>`,
    )
    .join("")
  const pick = (t: string) => `<span class="gb o" style="width: 140px; justify-content: space-between">${t}${ic("down", 13)}</span>`
  const body =
    '<div style="padding: 4px 24px 0; display: flex; flex-direction: column; gap: 12px; overflow: hidden">' +
    `<div class="row" style="gap: 8px"><span class="gb o m" style="flex: 1; font-weight: 400">${ic("search", 14)}Search agents</span>${pick("Kind: all")}${pick("Owner: anyone")}${pick("State: all")}<span class="gb">${ic("pause", 14)}Pause all</span></div>` +
    `<div class="card" style="overflow: hidden"><div class="arow h" style="${cols}"><span></span><span>Agent</span><span>Owner</span><span>State</span><span>Last run</span><span>This month</span><span></span></div>${tr}</div>` +
    '<span class="lbl" style="font-weight: 500">1-4 of 4 agents</span></div>'
  const head = topbar([], "Agent Studio", `<span class="gb o">${ic("plug", 15)}Connect an agent</span><span class="gb p">${ic("plus", 15)}New agent</span>${bell()}`)
  return app(sidebar("Agent Studio"), head + body, dock)
}

export function studioList(): string {
  return studio()
}

export function newAgent(): string {
  const text = "Watch checkout errors. When the 5xx rate goes above 2% for 5 minutes, or right after a deploy, find which dependency it follows and tell the checkout team."
  const tries: [GlyphName, string][] = [
    ["gauge", "Watch checkout errors and find what they follow"],
    ["cal", "Check cart health every night at 02:00"],
    ["zap", "Look at every deploy to payment and tell me if it broke something"],
  ]
  const tr = tries.map(([g, t]) => `<div class="row" style="gap: 12px; height: 44px; font-size: 14px; font-weight: 500"><span class="m" style="display: inline-flex">${ic(g, 15)}</span>${t}</div>`).join("")
  const body =
    '<div class="feed"><div class="col" style="justify-content: flex-start; padding-top: 32px">' +
    '<b style="font-size: 28px; letter-spacing: -.02em">What should it watch?</b>' +
    `<b style="font-size: 13px; margin: 26px 0 6px">Try one</b>${tr}</div>` +
    composer({ ph: "Describe the agent you want", model: "", text, focus: true, pick: false, audience: "Only you" }) +
    "</div>"
  const unset = ["Instructions", "Reads", "Tools", "Tell", "Model", "Budget"].map((k) => `<div class="row" style="gap: 0; font-size: 13px"><span class="lbl" style="width: 96px; font-size: 13px">${k}</span><span class="m">Not set</span></div>`).join("")
  const dock =
    '<aside class="dock">' +
    '<div class="rh bb" style="align-items: center"><span style="flex: 1"><b>New agent</b></span><span class="gb p" style="opacity: .55">Save agent</span></div>' +
    `<div style="padding: 16px; display: flex; flex-direction: column; gap: 12px">${unset}` +
    '<b style="font-size: 13px; padding: 8px 0; border-bottom: 1px solid var(--border)">Wakes on</b><span class="m" style="font-size: 13px">No triggers yet</span></div></aside>'
  return app(sidebar("Agent Studio"), topbar(["Agent Studio"], "New agent", bell()) + body, dock)
}

export function modelPicker(): string {
  const models: [string, string, boolean][] = [
    ["Haiku 5.5", "", true],
    ["Fable 5.2", "No price", false],
    ["Sonnet 5.5", "", false],
    ["Opus 5.5", "", false],
    ["Fable 5.1", "No price", false],
    ["Opus 5", "No price", false],
    ["Sonnet 5", "No price", false],
    ["Opus 4.8", "No price", false],
  ]
  const items = models
    .map(([n, p, on]) => `<div class="mi${on ? " on" : ""}"><span style="flex: 1">${n}</span><span class="lbl">${p}</span>${on ? ic("check", 14, 2.2) : ""}</div>`)
    .join("")
  const menu =
    '<div class="card menu-pop">' +
    `<div class="lbl" style="padding: 6px 10px">Anthropic</div>${items}` +
    '<div style="border-top: 1px solid var(--border); margin-top: 6px; padding: 10px 10px 6px">' +
    '<div class="row lbl" style="justify-content: space-between"><span>Effort</span><span>Default · Medium</span></div>' +
    '<div class="slider"><span></span><span></span><span></span></div>' +
    '<div class="row lbl" style="justify-content: space-between"><span>Low</span><span>Max</span></div>' +
    '<div style="font-size: 12px; margin-top: 6px">Balanced speed and depth.</div></div></div>'
  const feed =
    '<div class="day">Today</div>' +
    ask(P95_QUESTION) +
    reply(
      `<div class="tx">load-generator has the slowest p95 latency in the window, at about 2,639 ms over 1,558 spans.${ci(1)} The next slowest real service is payment, at about 1,700 ms, from only 65 spans.</div>` +
        `<div class="evs">${ev(1, "p95 span duration by service (ClickHouse)")}</div>` +
        afoot("Answered in 16 s · 1 query"),
    )
  return app(sidebar("Home"), chatMain(P95_TITLE, feed) + menu)
}

export function connect(): string {
  const panel =
    '<aside class="dock">' +
    `<div class="rh" style="align-items: center"><span style="flex: 1"><b>Connect an agent</b></span><span class="gb ic">${ic("x", 16)}</span></div>` +
    '<div style="padding: 4px 16px; display: flex; flex-direction: column; gap: 14px">' +
    '<span class="tabs" style="align-self: flex-start"><span class="on">MCP client</span><span>A2A agent</span></span>' +
    `<b style="font-size: 13px" class="row">${logo("claude-code", 18)}Claude Code</b>` +
    `<div class="code" style="font-size: 12.5px; display: flex; gap: 8px"><span style="flex: 1">claude mcp add --transport http observebase<br>http://localhost:8080/mcp</span>${ic("copy", 14)}</div>` +
    `<span class="row lbl" style="gap: 6px">${ic("refresh", 13)}Waiting for Claude Code to connect</span></div></aside>`
  return studio(panel)
}

export function setup(): string {
  const hist: [string, string, string, string, string, boolean][] = [
    ["Version 3", "Current", "2 days ago", "Ishan · asked Observer", "~ Budget: $20.00 to $40.00 a month", false],
    ["Version 2", "", "4 days ago", "Ishan · edited by hand", "~ Instructions changed", true],
    ["Version 1", "", "6 days ago", "Ishan · asked Observer", "+ Created", true],
  ]
  const h = hist
    .map(
      ([v, c, w, who, d, restore]) =>
        `<div class="ver"><div class="row"><b style="font-size: 13px">${v}</b>${c ? `<span class="tag">${c}</span>` : ""}<span class="lbl sp">${w}</span></div>` +
        `<span class="row lbl">${person("IS", 1, 18)}${who}</span><span class="mono" style="font-size: 12px">${d}</span>` +
        (restore ? `<span class="gb o" style="align-self: flex-start; height: 28px">${ic("history", 13)}Restore</span>` : "") +
        "</div>",
    )
    .join("")
  const rows: [string, string][] = [
    ["Wakes on", "Rule: Error rate of checkout above 2% for 5 min · A deploy is recorded in checkout"],
    ["Instructions", "Watch checkout errors and find what they follow. Tell the checkout team."],
    ["Datasources", '<span class="tag">prom</span> <span class="tag">loki</span> <span class="tag">tempo</span>'],
    ["Model", '<span class="mono" style="font-size: 12.5px">claude-sonnet-5-5 · medium effort</span>'],
    ["Budget", '$1.00 a run · $12.40 of $40.00 this month<div class="meter"><i style="width: 31%"></i></div>'],
    ["Writes to", "Checkout watcher chat"],
  ]
  const r = rows.map(([k, v]) => `<div class="kv"><span class="lbl" style="font-size: 13px">${k}</span><span>${v}</span></div>`).join("")
  const head = topbar(["Agent Studio", "Checkout watcher"], "Setup", `<span class="gb o">${ic("pause", 14)}Pause</span><span class="gb o">Modify agent</span>${bell()}`)
  const body =
    '<div style="display: grid; grid-template-columns: minmax(0,1fr) 320px; gap: 32px; padding: 10px 24px">' +
    `<div><div class="row" style="gap: 10px"><b style="font-size: 20px">Setup of Checkout watcher</b><span class="tag ok">Active</span></div><span class="row lbl" style="margin: 6px 0 8px">${person("IS", 1, 18)}Acts as Ishan · Version 3</span>${r}</div>` +
    `<div><b style="font-size: 15px">History</b>${h}</div></div>`
  return app(sidebar("Agent Studio"), head + body)
}

export function importCard(): string {
  const rows: [string, string][] = [["Shop overview", "12 panels"], ["Checkout service health", "9 panels"], ["Kubernetes nodes", "14 panels"], ["Kafka consumer lag", "6 panels"]]
  const r = rows.map(([a, b]) => `<div class="row bt" style="padding: 10px 16px; font-size: 13px">${ok()}${a}<span class="lbl sp mono">${b}</span></div>`).join("")
  return (
    '<div class="app imp">' +
    `<div class="row" style="padding: 14px 16px; font-size: 14px">${ic("import", 15)}<b style="font-weight: 500">Import from Grafana</b><span class="tag acc sp">4 of 4</span></div>` +
    r +
    '<div class="lbl bt" style="padding: 10px 16px; background: var(--canvas)">Old dashboard URLs redirect here</div></div>'
  )
}
