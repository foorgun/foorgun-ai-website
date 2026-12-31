import type { Lang } from "./i18n"

export const CERT_URL = "https://learn.microsoft.com/en-us/users/furkan-9794/credentials/fdc2579963da7e6a"

/**
 * Ablaufdatum laut Microsoft Learn: 28.01.2027. Eine Verlängerung gibt es nicht,
 * Microsoft hat die Zertifizierung (PL-200) am 31.08.2026 eingestellt.
 * Bis dahin zeigt die Karte „Aktiv“, danach automatisch nur noch das Erwerbsdatum.
 * Seiten mit dieser Karte brauchen `export const revalidate`, sonst friert der Build den Status ein.
 */
const EXPIRES = Date.UTC(2027, 0, 28)

const T = {
  de: {
    active: "Aktiv", activeNote: "Zertifiziert seit Januar 2025", pastNote: "Erworben im Januar 2025", verify: "Bei Microsoft prüfen",
    skillsLabel: "Von Microsoft geprüft",
    skills: ["Apps mit Power Apps erstellen", "Prozesse und Logik automatisieren", "Microsoft Dataverse konfigurieren", "Umgebungen verwalten"],
  },
  en: {
    active: "Active", activeNote: "Certified since January 2025", pastNote: "Earned in January 2025", verify: "Verify with Microsoft",
    skillsLabel: "Assessed by Microsoft",
    skills: ["Creating apps with Power Apps", "Automating processes and logic", "Configuring Microsoft Dataverse", "Managing environments"],
  },
}

export default function CertCard({ lang, large = false }: { lang: Lang; large?: boolean }) {
  const t = T[lang]
  const active = Date.now() < EXPIRES
  return (
    <a className={`cert${large ? " cert-large" : ""}`} href={CERT_URL} target="_blank" rel="noopener noreferrer">
      <span className="cert-top">
        <small>Microsoft Certified</small>
        {active && <span className="cert-status">{t.active}</span>}
      </span>
      <strong>Power Platform Functional Consultant Associate</strong>
      <span className="cert-note">{active ? t.activeNote : t.pastNote}</span>
      {large && (
        <span className="cert-skills">
          <span className="cert-skills-label">{t.skillsLabel}</span>
          {t.skills.map((s) => <span className="cert-skill" key={s}>{s}</span>)}
        </span>
      )}
      <span className="cert-verify">{t.verify} ↗</span>
    </a>
  )
}
