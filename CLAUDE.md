# foorgun.ai – Projektkontext für Claude Code

## Wer / was
Furkan Çetin, Wirtschaftsinformatiker, selbstständig als **foorgun.ai** (AI & Automation). Remote, Sprachen: DE, EN, TR.
Ziel der Seite: qualifizierte Buchungen des kostenlosen 15-Min-Gesprächs (Cal: https://cal.eu/foorgun/15min), alternativ WhatsApp/E-Mail (hello@foorgun.com). Erfolgskennzahl: gebuchte Erstgespräche, nicht Seitenaufrufe.

## Positionierung (aktuell, Stand 29.11.2026)
- Hero Startseite (seit 26.12.2026): Headline als Frage **"Du willst KI in deinem Business nutzen, / weißt aber nicht, wo du anfangen sollst?"** (zweiter Teil orange), darunter Subline **"Ich bin Furkan, dein technischer Partner für KI. Erst verstehe ich, wie du arbeitest. Dann baue ich das, was dir wirklich Zeit spart."** (EN entsprechend). Vorher (03.12.–26.12.2026): "Weniger Bürokratie. / Mehr Umsatz. / Mehr Wachstum." CTA "Lass uns dein Potenzial entdecken", daneben als Textlink "Entdecke, was sich verändern lässt" (Sprung zu #beispiele), darunter Microcopy zum 15-Minuten-Gespräch und die Zeile mit Portrait. Rechts ein Schaubild (components/site/HeroFlow.tsx, Texte als `flow` in Home.tsx): links Anfragen/Kundendaten/Rechnungen, in der Mitte das foorgun-Zeichen, rechts die Folgen. Es wechselt automatisch zwischen "ohne foorgun.ai" (gestrichelte Drähte, Copy-Paste/Geht verloren/Überstunden) und "mit foorgun.ai" (geschlossene Kurven mit fließenden Impulsen, Alles verbunden/Mehr Aufträge/Mehr Freiraum). Startzustand beim Öffnen ist "mit foorgun.ai"; der Schalter darüber ist anklickbar und stoppt dann den automatischen Wechsel. Im Hero wird geduzt.
- Hero mobil (≤760px): andere Reihenfolge als am Desktop – Headline → Subline → Schaubild → CTA → Microcopy → Portrait. Grund: Besucher aus Instagram landen im In-App-Browser mit rund 660px nutzbarer Höhe und sollen Anspruch, Schaubild und Button ohne Scrollen sehen. Umgesetzt über `display: contents` auf `.hf-intro` plus `order` im Flex-`.wrap` (app/site.css, Block `@media (max-width: 760px)`).
- Marken-Satz **"Bau ein Unternehmen, das für dich arbeitet. Nicht umgekehrt."** steht jetzt als Überschrift im Abschluss-CTA der Startseite.
- Differenzierung: Prozess zuerst, nicht Tool.
- Leitidee: nicht Automatisierung/KI/Software verkaufen, sondern die Arbeit, die Kunden künftig nicht mehr von Hand machen müssen. Technik als Vertrauensbeweis, nicht als erste Botschaft.
- Rolle: AI / Intelligent Automation Engineer. Drei Sparten, die aufeinander aufbauen: Automation → Software & Plattformen (interne Software, CRM, Kundenportale, Websites mit Online-Buchung) → KI-Coaching. Websites nicht in der Hauptnavigation, aber /websites bleibt (verlinkt von /software und Footer).
- Ablauf: Zuerst verstehen → Klein anfangen → Dann ausbauen.
- **Zielgruppe: Agentur-first, Rest sichtbar** (entschieden 26.11.2026). Hauptzielgruppe sind kleine Agenturen und digitale Dienstleister (Onboarding, Reporting, Datenverarbeitung, Projektverwaltung). Nachgeordnet sichtbar: Architektur- und Ingenieurbüros, Handwerk, Beauty/Barber. In Texten Agenturen zuerst nennen, die anderen Segmente nicht streichen. /websites bleibt bewusst lokal (Beauty/Barber), /ki-coaching branchenneutral.
- Preise (bestätigt 12.11.2026): Software ab 3.000 €, Automation ab 1.500 €, KI-Coaching 490 €, Websites 990 € + 29 €/Monat.

## Belege (nur diese verwenden, nichts erfinden)
- Fallstudie Internationale Influencer-Agentur, umgesetzt: `content/blog/fallstudie-influencer-agentur` (öffentlich anonymisiert, ohne Kundennamen).
- Architekturbüro: Status "In Umsetzung" (Projektdaten aus Werkverträgen per KI übernehmen). Nach Abschluss als Fallstudie aufbereiten.
- Barbershop: "Umgesetzt" (eigene Website mit Online-Buchung statt Buchungsplattform).
- Testimonials freigegeben: daniela (Daniela Dávila, COO BAZZAAL), sandra, patrick (components/site/blocks.tsx).
- Projekte/Use Cases auf der Startseite: components/site/views/Home.tsx (DE und EN im selben File).

## Ton
Direkt, ehrlich, konkret, kein Buzzword-Bingo, keine Rechtsberatung-Formulierungen, keine unbelegten Einsparungszahlen. Kundenfokus und Prozessfokus vor Tool-Fokus. Anrede: **immer duzen** (du/dich/dein), auf allen Seiten und in Blog-Artikeln. Ausnahme: Rechtstexte (Impressum/Datenschutz) bleiben beim "Sie". FAQ-Fragen aus Kundensicht dürfen "wir" verwenden ("Brauchen wir Vorwissen?").
Keine Meta-Bemerkungen im Text ("Den Namen lasse ich weg", "Die Zahlen stammen aus …"): still anonymisieren, Fakten direkt nennen.
Kein Roboyo / UiPath / Arbeitgebernamen in der Außendarstellung (bewusst entfernt). BAZZAAL darf genannt werden (Logo in "Trusted by teams", Testimonial Daniela Dávila), aber keine Details zur Arbeit dort (kein "n8n-Stack, 25+ Workflows, 15 Kunden" o. Ä.). Retainer beendet Okt 2026. "Wer dahinter steckt" = persönliche About-Section ohne Lebenslauf-Aufzählung.

## Codebasis
Next.js 14 (App Router), Vercel, DNS Cloudflare, Repo ~/foorgun.ai, Default-Branch `main`.
- Routen: app/(en) = Englisch ohne Präfix (Standardsprache), app/(de)/de = Deutsch unter /de, app/(legacy)/check = Lead-Magnet-Quiz. Alte /en-URLs leiten per 301 auf / um (next.config.mjs).
- Seiten: Home, /automation, /software, /ki-coaching, /websites, /prozessmanagement, /forward-deployed-engineering, /power-automate, /blog, /impressum, /datenschutz.
- Inhalte und Texte: components/site/views/*.tsx, gemeinsame Bausteine in components/site/blocks.tsx, Konfiguration (Cal, WhatsApp https://wa.me/4917622920442, E-Mail) in components/site/config.ts.
- SEO: Meta/Canonical/hreflang über components/site/i18n.ts, OG-Images app/og-image/[lang], Structured Data components/site/JsonLd.tsx, app/sitemap.ts, app/robots.ts. Search Console eingerichtet, Sitemap eingereicht.
- Analytics: Umami selbst gehostet unter stats.foorgun.ai (cookielos), Skript-URL und Website-ID fest in lib/analytics.ts. Neue Events im Typ EventName ergänzen. Vorhanden: cta_click, calendar_load, booking_completed, contact_click, check_start, check_complete, blog_to_service, language_switch.
- Cookie-Banner nur auf /check (für Cal.com).
- Bilder liegen lokal in public/ (about, logos, testimonials, icons). Stockfotos der Use-Case-Karten in public/usecases (CC0, Quellen in CREDITS.txt).
- Startseite: Reihenfolge Hero → Testimonials → typische Situationen → drei Bausteine als gestapelte Karten (components/site/ServiceStack.tsx) → Ablauf-Diagramm (Bpmn.tsx, mobil senkrecht) → echte Projekte.
- Der statische Entwurf (foorgun-site-v3.zip) ist in die Next.js-Seite übernommen und nur noch Archiv. Umzug auf Coolify: irgendwann, geringe Priorität.
- Strategie-Briefing vom 16.11.2026 (Zielgruppen, Use Cases, Blogplan): foorgun-website-strategie-briefing.md im Repo-Root (nicht eingecheckt). Hintergrund, keine Vorlage zum ungeprüften Übernehmen.

## Nächste Schritte
- [ ] Einstiegsangebot für Agenturen definieren (Paket + Festpreis, z. B. Onboarding- oder Reporting-Automation). Entscheidung liegt bei Furkan, nicht ausdenken.
- [ ] Danach Landingpage /agenturen (DE + EN): Paket, Fallstudie, Agentur-Artikel, CTA Erstgespräch. Ziel für LinkedIn/Outreach.
- [ ] Zweite Fallstudie: Architekturbüro nach Abschluss, Barbershop als kurze Fallstudie.
- [ ] Blog weiter nach Briefing, Agentur-/KMU-Themen zuerst: "E-Mails automatisch in Aufgaben", "KI-Agent oder klassische Automatisierung". Später: Rechnungen aus E-Mails, Projektverwaltung Architekturbüros, Angebote im Handwerk, Online-Terminbuchung.
- [ ] Ab Mitte Januar 2027: Umami + Search Console auswerten, Artikel und Seiten nach echten Gesprächen priorisieren.
- [ ] Offene Frage: EN als Standardsprache vs. Hauptzielgruppe DACH-Agenturen. Klären, ob DE Standard werden soll.
- [ ] Portrait/About mit eigenem Foto verfeinern (Fotos liegen in public/about, prüfen, ob erledigt).

## Regeln für die Arbeit
- Weniger planen, mehr machen: erst umsetzen, dann kurz melden.
- Vor Änderungen an der Live-Seite: Branch, Preview prüfen, dann mergen (PR auf `main`).
- Zahlen/Referenzen nicht erfinden; im Zweifel markieren und nachfragen.
- Material, das "zum Kontext" geteilt wird (Pitches, Angebote), nicht veröffentlichen. In Fallstudien nur gelieferte Arbeit und gemessene Ergebnisse.
- Neue Inhalte immer in DE und EN.

## Blog & SEO
- Artikel: `content/blog/<id>/de.md` und `en.md` (immer beide Sprachen). Frontmatter: title, description, slug, date (YYYY-MM-DD), cluster, optional updated.
- Cluster = Pillar-Seite: automation → /automation, ki-coaching → /ki-coaching, prozessmanagement → /prozessmanagement, fde → /forward-deployed-engineering (siehe components/site/clusters.ts). Artikel erscheinen automatisch auf der Pillar-Seite, im Blog, in der Sitemap, mit eigenem Vorschaubild.
- Interne Links im Text setzen: auf die Pillar-Seite und passende andere Artikel (EN ohne Präfix, DE mit /de). Pfad zum Gespräch: Artikel → passender Use Case/Fallstudie → Erstgespräch.
- Content-Mix: etwa 50 % konkrete Geschäftsprobleme, 25 % Branchen/Fallstudien, 25 % Technik/KI-Erklärungen.
- Keine reinen News; KI-News nur mit eigener Einordnung für Unternehmen. Keine erfundenen Zahlen/Kundenbeispiele. Artikel nicht ohne Search-Console-/Analytics-Prüfung löschen.
- Grafiken in Artikeln: eigene Zeile `[[figure:name]]` im Markdown. Verfügbare Namen und neue Grafiken in components/site/figures.tsx (Tabellen: bpmn-legend, epk-legend; Diagramme: bpmn-lanes, bpmn-example, epk-example; Einzelbilder: bpmn-events, bpmn-tasks, bpmn-gateways, bpmn-flows, epk-elements).
