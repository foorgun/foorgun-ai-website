import Script from "next/script"
import { ANALYTICS_ENABLED, UMAMI_DOMAINS, UMAMI_SCRIPT_URL, UMAMI_WEBSITE_ID } from "@/lib/analytics"

// Umami-Tracker (~2 KB, cookielos). Seitenwechsel per Client-Navigation
// (history.pushState) zählt das Skript automatisch mit.
export default function UmamiScript() {
  if (!ANALYTICS_ENABLED) return null
  return (
    <Script
      src={UMAMI_SCRIPT_URL}
      data-website-id={UMAMI_WEBSITE_ID}
      data-domains={UMAMI_DOMAINS}
      data-do-not-track="true"
      strategy="afterInteractive"
    />
  )
}
