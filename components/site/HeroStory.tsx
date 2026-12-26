"use client"

import { useEffect, useRef, useState } from "react"
import { mountHeroStory, type HeroStoryHandle } from "./heroStoryCanvas"
import type { Lang } from "./i18n"

const COPY = {
  de: {
    a11y: "Animation: Offene Anfragen, Rechnungen und verpasste Anrufe stapeln sich. Dann kommt die KI dazu und erledigt alles der Reihe nach. Das Ergebnis: mehr Umsatz, mehr Kunden, mehr Zeit.",
    pause: "Animation anhalten",
    play: "Animation abspielen",
  },
  en: {
    a11y: "Animation: Open inquiries, invoices and missed calls pile up. Then AI steps in and takes care of them one by one. The result: more revenue, more customers, more time.",
    pause: "Pause animation",
    play: "Play animation",
  },
}

/** Hero-Animation der Startseite: Chaos → KI → Ordnung. */
export default function HeroStory({ lang }: { lang: Lang }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const handle = useRef<HeroStoryHandle | null>(null)
  const pausedRef = useRef(false)
  const [paused, setPaused] = useState(false)
  const t = COPY[lang]

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    // Gleiche Grenze wie das Seitenverhältnis von .hf-canvas in site.css
    const wide = window.matchMedia("(min-width: 1024px)")
    const style = getComputedStyle(canvas)
    const start = () => {
      handle.current?.destroy()
      handle.current = mountHeroStory(canvas, {
        variant: wide.matches ? "hero" : "compact",
        lang,
        figures: false,
        fontDisplay: style.getPropertyValue("--display"),
        fontBody: style.getPropertyValue("--body"),
      })
      handle.current.setPaused(pausedRef.current)
    }
    start()
    wide.addEventListener("change", start)
    return () => {
      wide.removeEventListener("change", start)
      handle.current?.destroy()
      handle.current = null
    }
  }, [lang])

  function toggle() {
    pausedRef.current = !paused
    setPaused(!paused)
    handle.current?.setPaused(!paused)
  }

  return (
    <div className="hf">
      <canvas ref={ref} className="hf-canvas" role="img" aria-label={t.a11y} />
      <button type="button" className="hf-pause" onClick={toggle} aria-label={paused ? t.play : t.pause} title={paused ? t.play : t.pause}>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
          {paused ? <path d="M8 5.5v13l11-6.5z" /> : <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />}
        </svg>
      </button>
    </div>
  )
}
