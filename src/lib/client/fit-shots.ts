import { shotZoom } from "../shot-zoom"

export function fitShots(): void {
  const shots = document.querySelectorAll<HTMLElement>(".shot")
  if (shots.length === 0 || !("ResizeObserver" in window)) return
  const fit = (shot: HTMLElement) => {
    const inner = shot.firstElementChild as HTMLElement | null
    if (!inner) return
    const design = Number(getComputedStyle(inner).getPropertyValue("--w"))
    inner.style.setProperty("--z", String(shotZoom(shot.clientWidth, design)))
  }
  const observer = new ResizeObserver((entries) => entries.forEach((entry) => fit(entry.target as HTMLElement)))
  shots.forEach((shot) => observer.observe(shot))
}
