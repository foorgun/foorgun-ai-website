"use client"

import { useEffect } from "react"
import { track } from "@/lib/analytics"
import { CALL } from "./config"

// Ein zentraler Klick-Listener für alle Link-Events.
// Gesendet werden nur Ort, Kanal und Pfade – keine personenbezogenen Daten.
// Die Seite (und damit die Sprache über /de) hängt Umami an jedes Event selbst an.

const PLACES: [string, string][] = [
  [".booking", "booking"],
  [".hero", "hero"],
  [".post-cta", "blog_cta"],
  [".post", "blog"],
  [".cta", "closing"],
  [".courses", "packages"],
  [".about", "about"],
  [".check", "check"],
  [".legal", "legal"],
  [".top", "header"],
  ["footer", "footer"],
]
const placeOf = (el: Element) => PLACES.find(([sel]) => el.closest(sel))?.[1] ?? "other"

const CHANNELS: [(h: string) => boolean, string][] = [
  [(h) => h.startsWith("mailto:"), "email"],
  [(h) => h.startsWith("tel:"), "phone"],
  [(h) => /^https:\/\/(wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com)\//.test(h), "whatsapp"],
  [(h) => /^https:\/\/([a-z]+\.)?linkedin\.com\//.test(h), "linkedin"],
  [(h) => /^https:\/\/(www\.)?instagram\.com\//.test(h), "instagram"],
]

const ARTICLE = /^(\/de)?\/blog\/[^/]+\/?$/
const SERVICE = /^(\/de)?\/(automation|software|ki-coaching|websites|power-automate|power-platform-schulung|prozessmanagement|forward-deployed-engineering)\/?$/

export default function ClickTracking() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.("a")
      if (!a) return
      const raw = a.getAttribute("href") ?? ""
      const href = a.href

      // Buchungs-Buttons
      if (href.startsWith(CALL)) {
        track("cta_click", { place: placeOf(a) })
        return
      }

      // Kontaktkanäle
      const channel = CHANNELS.find(([test]) => test(raw) || test(href))?.[1]
      if (channel) {
        track("contact_click", { channel, place: placeOf(a) })
        return
      }

      // Sprachwechsel im Header
      if (a.classList.contains("lang")) {
        track("language_switch", { to: a.hreflang || "?" })
        return
      }

      // Blogartikel -> Leistungsseite
      if (a.origin === location.origin && ARTICLE.test(location.pathname) && SERVICE.test(a.pathname)) {
        track("blog_to_service", { from: location.pathname, to: a.pathname })
      }
    }
    // capture: läuft vor dem BookingModal, das Cal-Klicks abfängt
    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  }, [])
  return null
}
