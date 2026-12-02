"use client"

import { useEffect, useRef, useState } from "react"

export type DemoApp = { icon: string; name: string }
/** Eine Zeile der Hero-Karte: Daten fließen von App A zu App B. */
export type DemoRow = { from: DemoApp; to: DemoApp; label: string; minutes: number }
export type HeroDemoLabels = {
  /** Label oben links in der Chaos-Phase, z. B. "Vorher: alles von Hand" */
  chaos: string
  /** Label oben links in der Ordnungs-Phase, z. B. "Läuft ab jetzt von allein" */
  title: string
  /** Text im KI-Badge, z. B. "KI" */
  ai: string
  /** Hinweis oben rechts, z. B. "Beispiel" */
  example: string
  /** Text unter dem Zähler, z. B. "pro Woche zurück" */
  back: string
  hour: string
  hours: string
  minutes: string
  /** Einleitung des Screenreader-Texts; Zeilen und Summe werden angehängt. */
  alt: string
}

const CHAOS_MS = 3000 // Logos schwirren durcheinander
const ZAP_MS = 1000 // KI-Badge erscheint, Chaos wird eingesammelt
const FIRST_MS = 500 // Pause vor der ersten Zeile
const RUN_MS = 700 // Punkt wandert von A nach B
const GAP_MS = 600 // bis zur nächsten Zeile (RUN + GAP ≈ 1,3 s)
const HOLD_MS = 3000 // Endzustand halten
const RESET_MS = 700 // weiches Zurücksetzen

/** Streupositionen (in %) für die Chaos-Logos, bis zu 8 Stück. */
const SPOTS = [
  { x: 14, y: 14 },
  { x: 55, y: 10 },
  { x: 86, y: 20 },
  { x: 28, y: 38 },
  { x: 70, y: 46 },
  { x: 12, y: 64 },
  { x: 46, y: 82 },
  { x: 84, y: 78 },
]

export function fmtMinutes(total: number, l: Pick<HeroDemoLabels, "hour" | "hours" | "minutes">) {
  const h = Math.floor(total / 60)
  const m = total % 60
  if (h === 0) return `${m} ${l.minutes}`
  const hs = `${h} ${h === 1 ? l.hour : l.hours}`
  return m === 0 ? hs : `${hs} ${m} ${l.minutes}`
}

/**
 * Hero-Karte in drei Phasen: Erst schwirren die Tool-Logos chaotisch
 * durcheinander (Chaos), dann erscheint das KI-Badge und sammelt alles ein
 * (Zap), danach laufen die Zeilen geordnet durch: Pro Zeile wandert ein Punkt
 * von App A zu App B, bei Ankunft wird abgehakt und der Zähler rollt hoch.
 * Kurz halten, weich zurücksetzen, von vorn.
 */
export default function HeroDemo({ labels, rows, chaosIcons }: { labels: HeroDemoLabels; rows: DemoRow[]; chaosIcons?: string[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const n = rows.length
  const total = rows.reduce((s, r) => s + r.minutes, 0)
  const floats = (chaosIcons ?? rows.flatMap((r) => [r.from.icon, r.to.icon])).slice(0, SPOTS.length)

  // step -2 = Chaos, -1 = Zap (KI räumt auf), 0 = Start,
  // 2i+1 = Zeile i läuft, 2i+2 = Zeile i fertig, 2n+1 = Zurücksetzen
  const [step, setStep] = useState(-2)
  const [shown, setShown] = useState(0)
  const shownRef = useRef(0)
  const [visible, setVisible] = useState(true)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const apply = () => setReduced(mq.matches)
    apply()
    mq.addEventListener("change", apply)
    return () => mq.removeEventListener("change", apply)
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el || !("IntersectionObserver" in window)) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const running = visible && !reduced

  // Taktgeber
  useEffect(() => {
    if (!running) return
    let delay: number
    if (step === -2) delay = CHAOS_MS
    else if (step === -1) delay = ZAP_MS
    else if (step === 0) delay = FIRST_MS
    else if (step === 2 * n + 1) delay = RESET_MS
    else if (step % 2 === 1) delay = RUN_MS
    else delay = step === 2 * n ? HOLD_MS : GAP_MS
    const id = setTimeout(() => setStep((s) => (s >= 2 * n + 1 ? -2 : s + 1)), delay)
    return () => clearTimeout(id)
  }, [running, step, n])

  const done = step < 0 || step > 2 * n ? 0 : Math.floor(step / 2)
  const moving = step % 2 === 1 && step > 0 && step < 2 * n + 1 ? (step - 1) / 2 : -1
  const phase = reduced ? "order" : step === -2 ? "chaos" : step === -1 ? "zap" : "order"

  // Zähler rollt zum neuen Zielwert (hoch bei jeder Zeile, beim Zurücksetzen runter)
  const target = rows.slice(0, done).reduce((s, r) => s + r.minutes, 0)
  useEffect(() => {
    if (reduced) return
    let raf = 0
    const from = shownRef.current
    const start = performance.now()
    const dur = target === 0 ? 450 : 600
    const frame = (now: number) => {
      const p = Math.max(0, Math.min(1, (now - start) / dur))
      const v = Math.round(from + (target - from) * (1 - Math.pow(1 - p, 3)))
      shownRef.current = v
      setShown(v)
      if (p < 1) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [target, reduced])

  const count = reduced ? total : shown
  const doneCount = reduced ? n : done
  const alt = `${labels.alt} ${rows.map((r) => r.label).join(", ")}. ${fmtMinutes(total, labels)} ${labels.back}.`

  return (
    <div ref={ref} className="hero-card-wrap">
      <p className="sr-only">{alt}</p>
      <div className={`hero-demo hd-phase-${phase}${running ? "" : " is-paused"}`} aria-hidden="true">
        <p className="hd-head">
          <span>{phase === "order" ? labels.title : labels.chaos}</span>
          <span className="hd-example">{labels.example}</span>
        </p>
        <p className="hd-sum">
          <span className="hd-num">{fmtMinutes(count, labels)}</span>
          <span className="hd-sumtext">{labels.back}</span>
        </p>

        <div className="hd-stage">
          {/* Chaos-Phase: Logos schwirren durcheinander, Linien verheddert */}
          <div className="hd-chaos">
            <svg className="hd-tangle" viewBox="0 0 100 100" preserveAspectRatio="none">
              <path d="M8 22 C 42 84, 56 2, 92 68" />
              <path d="M10 76 C 30 8, 76 96, 90 24" />
              <path d="M16 46 C 52 58, 44 18, 88 52" className="hd-tangle-hot" />
            </svg>
            {floats.map((icon, i) => (
              <span
                key={icon}
                className="hd-float"
                style={{
                  left: `${SPOTS[i].x}%`,
                  top: `${SPOTS[i].y}%`,
                  animationDuration: `${2.2 + (i % 4) * 0.5}s`,
                  animationDelay: `${-i * 0.7}s`,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={icon} alt="" width="18" height="18" />
              </span>
            ))}
            <span className="hd-ai">
              <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">
                <path d="M8 0l1.7 6.3L16 8l-6.3 1.7L8 16l-1.7-6.3L0 8l6.3-1.7z" fill="currentColor" />
              </svg>
              {labels.ai}
            </span>
          </div>

          {/* Ordnungs-Phase: Datenflüsse laufen Zeile für Zeile durch */}
          <ul className="hd-rows">
            {rows.map((r, i) => {
              const cls = i < doneCount ? "done" : i === moving ? "go" : undefined
              return (
                <li key={r.label} className={cls}>
                  <span className="hd-chain">
                    <span className="hd-app" title={r.from.name}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={r.from.icon} alt="" width="18" height="18" />
                    </span>
                    <span className="hd-line"><span className="hd-dot" /></span>
                    <span className="hd-app hd-to" title={r.to.name}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={r.to.icon} alt="" width="18" height="18" />
                    </span>
                  </span>
                  <span className="hd-label">{r.label}</span>
                  <span className="hd-ok">
                    <span className="hd-gain">+{r.minutes} {labels.minutes}</span>
                    <svg className="hd-check" viewBox="0 0 22 22" width="22" height="22">
                      <circle cx="11" cy="11" r="11" />
                      <path d="M6.5 11.3l3 2.9 6-6.2" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </div>
  )
}
