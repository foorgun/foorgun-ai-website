import { Fragment } from "react"

export type HeroCardApp = { icon: string; name: string }
/** Eine Use-Case-Karte im Hero: Tool-Icons plus kurzes Ergebnis-Label. */
export type HeroCard = { apps: HeroCardApp[]; label: string }

/**
 * Verstreute Use-Case-Karten rund um die Hero-Headline (Desktop) bzw. als
 * kompaktes Raster direkt unter der Headline (mobil). Jede Karte zeigt
 * bekannte Tool-Logos und ein Ergebnis ("Anfrage landet im CRM") mit grünem
 * Haken: erledigt, ohne dass jemand tippt. Reines CSS, kein Client-JS.
 */
export default function HeroCards({ cards }: { cards: HeroCard[] }) {
  return (
    <ul className="hc-cards">
      {cards.map((c) => (
        <li key={c.label} className="hc-card">
          <span className="hc-icons">
            {c.apps.map((a, j) => (
              <Fragment key={a.icon}>
                {j > 0 && (
                  <svg className="hc-arrow" viewBox="0 0 14 10" width="12" height="9" aria-hidden="true">
                    <path d="M0 5h11M8 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
                <span className="hc-app" title={a.name}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={a.icon} alt={a.name} width="18" height="18" />
                </span>
              </Fragment>
            ))}
          </span>
          <span className="hc-label">{c.label}</span>
          <span className="hc-check" aria-hidden="true">
            <svg viewBox="0 0 12 12" width="10" height="10">
              <path d="M2 6.2l2.7 2.6L10 3.4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </li>
      ))}
    </ul>
  )
}
