export const STARS_API_URL = "https://api.github.com/repos/slashobserve/slashobserve"

export function starsFrom(body: unknown): number | null {
  if (typeof body !== "object" || body === null) return null
  const count = (body as { stargazers_count?: unknown }).stargazers_count
  return typeof count === "number" && Number.isInteger(count) && count >= 0 ? count : null
}

export function formatStars(count: number): string {
  if (count < 1000) return String(count)
  const thousands = Math.floor(count / 100) / 10
  return `${thousands.toFixed(thousands < 10 ? 1 : 0).replace(/\.0$/, "")}k`
}

export async function readStars(fetcher: typeof fetch = fetch): Promise<number | null> {
  try {
    const headers: Record<string, string> = { accept: "application/vnd.github+json", "user-agent": "site-prebuild" }
    const token = process.env.GITHUB_TOKEN
    if (token) headers.authorization = `Bearer ${token}`
    const response = await fetcher(STARS_API_URL, { headers, signal: AbortSignal.timeout(5000) })
    if (!response.ok) return null
    return starsFrom(await response.json())
  } catch {
    return null
  }
}
