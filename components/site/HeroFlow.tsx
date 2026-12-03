"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"

/**
 * Hero-Visual der Startseite: dein Betrieb als Schaltbild, mit und ohne foorgun.
 *
 * Links drei Eingänge (Anfragen, Kundendaten, Rechnungen), in der Mitte das
 * foorgun-Zeichen, rechts was hinten rauskommt. Das Bild wechselt weich
 * zwischen zwei Zuständen:
 *   ohne foorgun.ai – gestrichelte, lose Verbindungen, leicht verrutschte
 *     Karten, Logo ausgegraut, rechts Copy-Paste, verlorene Anfragen,
 *     Überstunden.
 *   mit foorgun.ai – die Karten richten sich aus, die Linien schließen sich,
 *     Energie-Segmente fließen durch (orange rein, grün raus), rechts stehen
 *     die Gegenstücke.
 * Ein kleiner, selbstschaltender Kippschalter über dem Bild benennt den
 * Zustand – das ist der einzige Text neben den sechs Karten.
 *
 * Reines CSS für Übergänge und Fluss (stroke-dashoffset auf normalisierten
 * Pfaden), React schaltet nur den Zustand, pausiert außerhalb des Viewports
 * und zeigt bei prefers-reduced-motion den ruhigen "mit"-Zustand.
 * Das Visual ist aria-hidden; ein sr-only-Satz erzählt beide Zustände.
 */

export type HeroFlowCopy = {
  /** Beschriftung des Schalters in beiden Zuständen. */
  stateOff: string
  stateOn: string
  /** Was der Schalter tut – für Screenreader und als Tooltip. */
  toggle: string
  /** Drei Eingänge links. */
  inputs: readonly [string, string, string]
  /** Rechte Karten im "ohne"- und im "mit"-Zustand, zeilenweise gepaart. */
  offOut: readonly [string, string, string]
  onOut: readonly [string, string, string]
  a11y: string
}

/** Haltedauer je Zustand in ms. */
const OFF_MS = 3400
const ON_MS = 7200

/** Verdrahtung im 380×300-Raster: Eingänge → Mitte → Ergebnisse.
 *  Start- und Endpunkte sitzen an den Kartenkanten (33 % / 67 % der Breite)
 *  und kurz vor dem Logo – dazwischen bleibt sichtbar Strecke. */
const WIRES_IN = [
  "M126 50 C176 50 166 150 157 150",
  "M126 150 C137 150 147 150 157 150",
  "M126 250 C176 250 166 150 157 150",
]
const WIRES_OUT = [
  "M223 150 C214 150 204 50 254 50",
  "M223 150 C233 150 244 150 254 150",
  "M223 150 C214 150 204 250 254 250",
]
/** Zeilenmitten als Anteil der Board-Höhe (50/150/250 im 300er-Raster). */
const ROWS = ["16.667%", "50%", "83.333%"]

function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
      <path
        d="M12 3.6c-4.6 0-8.3 3.2-8.3 7.2 0 2 1 3.9 2.6 5.2l-.7 3.9 4.2-1.3c.7.2 1.4.2 2.2.2 4.6 0 8.3-3.2 8.3-7.2S16.6 3.6 12 3.6Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CardIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="8.6" cy="11" r="1.9" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M13.5 9.6h4M13.5 13h4M5.8 16.2c.6-1.1 1.6-1.7 2.8-1.7s2.2.6 2.8 1.7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function DocIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
      <path d="M6.5 3h7.2l4.3 4.3V21H6.5z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M9.5 12h5M9.5 15.5h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function LinkIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
      <path
        d="M9.5 14.5 14.5 9.5M8 11l-2.2 2.2a3.9 3.9 0 0 0 5.5 5.5L13.5 16M16 13l2.2-2.2a3.9 3.9 0 0 0-5.5-5.5L10.5 8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

function TrendIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
      <path d="M4 17l5.5-5.5 3.5 3.5L20 8m0 0h-4.5M20 8v4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
      <circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 7.6V12l3 2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const IN_ICONS = [ChatIcon, CardIcon, DocIcon]
const OUT_ICONS = [LinkIcon, TrendIcon, ClockIcon]

export default function HeroFlow({ t }: { t: HeroFlowCopy }) {
  const ref = useRef<HTMLDivElement>(null)
  /** Startbild ist "mit foorgun.ai" – der gute Zustand zuerst. */
  const [on, setOn] = useState(true)
  /** Sobald jemand selbst schaltet, hört der automatische Wechsel auf. */
  const [manual, setManual] = useState(false)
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
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.15 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const running = visible && !reduced

  useEffect(() => {
    if (!running || manual) return
    const id = setTimeout(() => setOn((v) => !v), on ? ON_MS : OFF_MS)
    return () => clearTimeout(id)
  }, [running, manual, on])

  /** Ohne Zutun bei reduzierter Bewegung der ruhige "mit"-Zustand. */
  const state = manual ? on : reduced || on

  function toggle() {
    setManual(true)
    setOn(!state)
  }

  return (
    <div className={`hf${reduced ? " hf-static" : ""}`} ref={ref} data-on={state} data-run={running}>
      <button type="button" className="hf-sw" onClick={toggle} aria-pressed={state} aria-label={t.toggle} title={t.toggle}>
        <span className="hf-sw-pill">
          <i />
        </span>
        <span className="hf-sw-text">
          <span className="hf-sw-off">{t.stateOff}</span>
          <span className="hf-sw-on">{t.stateOn}</span>
        </span>
      </button>

      <div className="hf-board" aria-hidden="true">
        <svg className="hf-wires" viewBox="0 0 380 300" preserveAspectRatio="none">
          {[...WIRES_IN, ...WIRES_OUT].map((d) => (
            <path key={d} className="hf-wire" d={d} pathLength={100} />
          ))}
          <g className="hf-pulses">
            {WIRES_IN.map((d, i) => (
              <path key={d} className="hf-pulse is-in" d={d} pathLength={100} style={{ "--i": i } as React.CSSProperties} />
            ))}
            {WIRES_OUT.map((d, i) => (
              <path key={d} className="hf-pulse is-out" d={d} pathLength={100} style={{ "--i": i } as React.CSSProperties} />
            ))}
          </g>
        </svg>

        {t.inputs.map((label, i) => {
          const Icon = IN_ICONS[i]
          return (
            <span key={label} className="hf-chip is-in" style={{ "--y": ROWS[i], "--r": `${[-2.4, 1.6, -1.8][i]}deg`, "--i": i } as React.CSSProperties}>
              <Icon />
              {label}
            </span>
          )
        })}

        {t.offOut.map((off, i) => {
          const Icon = OUT_ICONS[i]
          return (
            <span key={off} className="hf-chip is-out" style={{ "--y": ROWS[i], "--r": `${[2.2, -1.7, 2.6][i]}deg`, "--i": i } as React.CSSProperties}>
              <Icon />
              <span className="hf-swap">
                <span className="hf-swap-off">{off}</span>
                <span className="hf-swap-on">{t.onOut[i]}</span>
              </span>
            </span>
          )
        })}

        <span className="hf-hub">
          <Image src="/logos/favicon-512.png" alt="" width={60} height={60} sizes="60px" />
        </span>
      </div>

      <p className="sr-only">{t.a11y}</p>
    </div>
  )
}
