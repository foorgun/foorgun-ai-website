"use client"

import { useEffect, useRef, useState } from "react"

export type DemoApp = { icon: string; name: string }
/** Eine Zeile der Hero-Karte: Daten fließen von App A zu App B. */
export type DemoRow = { from: DemoApp; to: DemoApp; label: string; minutes: number }
export type HeroDemoLabels = {
  /** Label oben links, z. B. "Läuft ab jetzt von allein" */
  title: string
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

const FIRST_MS = 800 // Pause vor der ersten Zeile
const RUN_MS = 700 // Punkt wandert von A nach B
const GAP_MS = 600 // bis zur nächsten Zeile (RUN + GAP ≈ 1,3 s)
const HOLD_MS = 3000 // Endzustand halten
const RESET_MS = 700 // weiches Zurücksetzen

export function fmtMinutes(total: number, l: Pick<HeroDemoLabels, "hour" | "hours" | "minutes">) {
  const h = Math.floor(total / 60)
  const m = total % 60
  if (h === 0) return `${m} ${l.minutes}`
  const hs = `${h} ${h === 1 ? l.hour : l.hours}`
  return m === 0 ? hs : `${hs} ${m} ${l.minutes}`
}

/**
 * Hero-Karte "Läuft ab jetzt von allein": Pro Zeile wandert ein Punkt von
 * App A zu App B, bei Ankunft wird die Zeile abgehakt und der Zähler oben
 * rollt um die gesparten Minuten hoch. Nach allen Zeilen kurz halten, dann
 * weich zurücksetzen und von vorn.
 */
export default function HeroDemo({ labels, rows }: { labels: HeroDemoLabels; rows: DemoRow[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const n = rows.length
  const total = rows.reduce((s, r) => s + r.minutes, 0)

  // step 0 = Start, 2i+1 = Zeile i läuft, 2i+2 = Zeile i fertig, 2n+1 = Zurücksetzen
  const [step, setStep] = useState(0)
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
    if (step === 0) delay = FIRST_MS
    else if (step === 2 * n + 1) delay = RESET_MS
    else if (step % 2 === 1) delay = RUN_MS
    else delay = step === 2 * n ? HOLD_MS : GAP_MS
    const id = setTimeout(() => setStep((s) => (s >= 2 * n + 1 ? 0 : s + 1)), delay)
    return () => clearTimeout(id)
  }, [running, step, n])

  const done = step > 2 * n ? 0 : Math.floor(step / 2)
  const moving = step % 2 === 1 && step < 2 * n + 1 ? (step - 1) / 2 : -1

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
      <div className={`hero-demo${running ? "" : " is-paused"}`} aria-hidden="true">
        <p className="hd-head">
          <span>{labels.title}</span>
          <span className="hd-example">{labels.example}</span>
        </p>
        <p className="hd-sum">
          <span className="hd-num">{fmtMinutes(count, labels)}</span>
          <span className="hd-sumtext">{labels.back}</span>
        </p>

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
  )
}
