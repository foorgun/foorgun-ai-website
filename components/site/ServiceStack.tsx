"use client"

import Link from "next/link"
import { useEffect, useRef, type ReactNode } from "react"

export type StackItem = {
  href: string
  /** Kategorie im Badge, z. B. "Automation" */
  category: string
  /** kurzer Zusatz neben dem Badge, z. B. "für Agenturen und Betriebe mit Routinearbeit" */
  note: string
  title: string
  text: ReactNode
  more: string
  preview: "automation" | "software" | "coaching"
}

/** Kleine, rein dekorative Vorschau je Baustein. */
function Preview({ kind }: { kind: StackItem["preview"] }) {
  if (kind === "automation") {
    return (
      <div className="sv-prev sv-auto" aria-hidden="true">
        <span className="sv-box" /><span className="sv-wire"><i /></span><span className="sv-box" /><span className="sv-wire"><i /></span><span className="sv-box on" />
      </div>
    )
  }
  if (kind === "software") {
    return (
      <div className="sv-prev sv-soft" aria-hidden="true">
        <span className="sv-side"><i /><i /><i /></span>
        <span className="sv-main"><b /><b /><b /><em /><em /><em /></span>
      </div>
    )
  }
  return (
    <div className="sv-prev sv-coach" aria-hidden="true">
      <span className="sv-msg" /><span className="sv-msg me" /><span className="sv-msg short" />
    </div>
  )
}

/**
 * Leistungen als gestapelte Karten: Jede Karte bleibt beim Scrollen oben
 * stehen, die nächste schiebt sich darüber. Die überdeckte Karte wird dabei
 * leicht kleiner und dunkler (--p von 0 bis 1, per Scroll gesetzt).
 */
export default function ServiceStack({ items }: { items: StackItem[] }) {
  const ref = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const ol = ref.current
    if (!ol) return
    const cards = Array.from(ol.children) as HTMLElement[]
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    let raf = 0
    const update = () => {
      raf = 0
      const sticky = getComputedStyle(cards[0]).position === "sticky"
      cards.forEach((li, i) => {
        const next = cards[i + 1]
        let p = 0
        if (next && sticky && !mq.matches) {
          const top = li.getBoundingClientRect().top
          const h = li.offsetHeight
          p = Math.max(0, Math.min(1, 1 - (next.getBoundingClientRect().top - top) / h))
        }
        li.style.setProperty("--p", p.toFixed(3))
      })
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <ol className="svc-stack" ref={ref}>
      {items.map((it, i) => (
        <li key={it.href} className={`svc svc-${i + 1}`} style={{ zIndex: i + 1, ["--i" as string]: i }}>
          <article className="svc-card">
            <div className="svc-grid">
              <span className="svc-num" aria-hidden="true">{i + 1}</span>
              <p className="svc-meta">
                <span className="svc-badge"><i />{it.category}</span>
                <span className="svc-note">{it.note}</span>
              </p>
              <div className="svc-body">
                <h3>{it.title}</h3>
                <Preview kind={it.preview} />
                <p className="svc-text">{it.text}</p>
                <Link className="svc-more" href={it.href}>{it.more} →</Link>
              </div>
            </div>
            <span className="svc-dim" aria-hidden="true" />
          </article>
        </li>
      ))}
    </ol>
  )
}
