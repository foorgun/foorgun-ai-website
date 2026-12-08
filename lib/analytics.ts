// Web-Analytics mit selbst gehostetem Umami unter stats.foorgun.ai (cookielos).
// Aktiv nur im Production-Build und – falls auf Vercel – nur im Production-Deployment (nicht in Previews).

export const UMAMI_WEBSITE_ID = "8ce250d3-6b0e-4be2-815a-ee44689b391c"
export const UMAMI_SCRIPT_URL = "https://stats.foorgun.ai/script.js"
// Zusätzliche Absicherung: Umami zählt nur auf diesen Hostnamen (keine *.vercel.app, kein localhost).
export const UMAMI_DOMAINS = "foorgun.ai,www.foorgun.ai"

const vercelEnv = process.env.NEXT_PUBLIC_VERCEL_ENV
export const ANALYTICS_ENABLED =
  process.env.NODE_ENV === "production" && (!vercelEnv || vercelEnv === "production")

/** Alle Events an einer Stelle, damit die Namen konsistent bleiben. */
export type EventName =
  | "cta_click" // Klick auf "Gespräch buchen" (Cal-Link)
  | "calendar_load" // Kalender auf der Seite geladen (Klick auf "Kalender laden")
  | "booking_completed" // Termin über den eingebetteten Kalender gebucht
  | "contact_click" // Klick auf E-Mail, Telefon, WhatsApp, LinkedIn, Instagram
  | "check_start" // KI-Check: erste Frage beantwortet
  | "check_complete" // KI-Check: Ergebnis angezeigt
  | "blog_to_service" // Klick aus einem Blogartikel auf eine Leistungsseite
  | "language_switch" // Wechsel DE/EN

type EventData = Record<string, string | number>

declare global {
  interface Window {
    umami?: { track: (name: string, data?: EventData) => void }
  }
}

/** Sendet ein Event an Umami. Ohne geladenes Skript (lokal, Preview) passiert nichts. */
export function track(name: EventName, data?: EventData) {
  if (typeof window === "undefined") return
  if (process.env.NODE_ENV !== "production") {
    console.debug("[analytics]", name, data ?? {})
    return
  }
  try {
    window.umami?.track(name, data)
  } catch {
    // Tracking darf die Seite nie stören
  }
}
