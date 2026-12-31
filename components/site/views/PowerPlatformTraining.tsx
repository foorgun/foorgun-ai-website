import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"
import Shell from "../Shell"
import CertCard from "../CertCard"
import ClusterArticles from "../ClusterArticles"
import JsonLd, { serviceSchema } from "../JsonLd"
import { CALL } from "../config"
import { UI, type Lang } from "../i18n"
import { Actions, Cta, Facts, Faq, Hl, Proof, Section, Steps } from "../blocks"

export const PPT_PATH = "/power-platform-schulung"

export const PPT_META = {
  de: { title: "Power Automate Schulung für Teams & Unternehmen – foorgun.ai", description: "Power Automate Schulung vor Ort oder online: Dein Team baut in 2 Tagen den ersten eigenen Ablauf. Auch Power Apps und Copilot Studio. Festpreis pro Gruppe." },
  en: { title: "Power Automate training for teams & businesses – foorgun.ai", description: "Power Automate training on site or online: your team builds its first own process in 2 days. Also Power Apps and Copilot Studio. Fixed price per group." },
}

const ARTICLES = ["power-automate-cloud-vs-desktop", "ki-im-team-einfuehren", "prozesse-dokumentieren"]

type Course = { name: string; eur: number; duration: string; price: string; text: string; cta: string; modules: string[]; result: string; extra?: [string, string]; badge?: string }

const T = {
  de: {
    title: <>Power-Automate-Schulung für Teams, <em className="hl">die ihre eigenen Abläufe bauen wollen.</em></>,
    lead: <>Ihr bezahlt Microsoft 365, aber kaum jemand weiß, was darin steckt. Ich zeige deinem Team <Hl>Power Automate, Power Apps und Copilot</Hl> an den Aufgaben, die bei euch jede Woche anfallen.</>,
    a1: "Schulung anfragen", a2: "Pakete ansehen",
    painTitle: "Kommt dir das bekannt vor?",
    pains: [
      ["Lizenzen ohne Nutzen", "Microsoft 365 ist bezahlt, genutzt werden Outlook, Teams und Excel. Was sonst noch enthalten ist, weiß niemand so genau."],
      ["Alles hängt an einer Person", "Jemand hat ein paar Flows gebaut. Wenn diese Person im Urlaub ist, kann niemand nachsehen, warum etwas steht."],
      ["Kurs besucht, nichts gebaut", "Die Beispiele waren gut, passten aber nicht zum eigenen Alltag. Ein paar Wochen später ist das meiste vergessen."],
    ] as [string, string][],
    coursesTitle: "Drei Pakete, einzeln oder nacheinander",
    coursesLead: "Der Check ist der Einstieg. Danach weißt du, welche Schulung sich für dein Team lohnt.",
    resultLabel: "Danach habt ihr", priceNote: "für die ganze Gruppe, bis 8 Personen",
    formatNote: "Der Workshop findet bei euch vor Ort statt, auf Wunsch auch online. Die Reisekosten stehen als fester Betrag im Angebot.",
    courses: [
      { name: "Lizenz- und Use-Case-Check", eur: 690, duration: "Halber Tag · online", price: "690 €", text: "Herausfinden, was in euren Lizenzen steckt und was sich lohnt.", cta: "Check anfragen", modules: ["Was eure Lizenzen abdecken", "Abläufe nach Nutzen sortieren", "Vorgaben mit der IT klären"], result: "Eine priorisierte Liste und eine klare Empfehlung." },
      { name: "Praxis-Workshop Power Automate", eur: 2900, duration: "2 Tage · vor Ort", price: "2.900 €", text: "Dein Team baut den ersten eigenen Ablauf und lernt, ihn zu pflegen.", cta: "Workshop anfragen", badge: "Bei euch", modules: ["Tag 1: Flows, Bedingungen, Genehmigungen", "Tag 2: euer eigener Ablauf", "Fehlerbehandlung und Dokumentation"], result: "Euren ersten eigenen Ablauf, selbst gebaut.", extra: ["Power Apps als dritter Tag", "+ 1.490 €"] },
      { name: "Copilot und Copilot Studio", eur: 1490, duration: "1 Tag · online", price: "1.490 €", text: "KI in der Microsoft-Umgebung sinnvoll nutzen.", cta: "Copilot-Tag anfragen", modules: ["Copilot im Arbeitsalltag", "Eigene Agenten bauen", "Welche Daten ein Agent sehen darf"], result: "Einen ersten Agenten für eine eurer Aufgaben." },
    ] as Course[],
    photoAlt: "Furkan Çetin erklärt einen Power-Automate-Flow vor einer Leinwand", photoCaption: "Workshop zu Power Automate",
    whyTitle: "Du lernst von jemandem, der es selbst baut",
    why: [
      ["Praxis", "Fast zwei Jahre habe ich als Intelligent Automation Engineer in der Beratung Lösungen auf der Microsoft Power Platform entworfen und entwickelt: Power Automate, Power Apps und Copilot Studio."],
      ["Eure Abläufe", "Ihr übt an dem, was bei euch täglich anfällt. So bleibt nach der Schulung etwas, das ihr benutzt."],
      ["Erst der Prozess", "Bevor wir etwas bauen, schreiben wir auf, wie der Ablauf heute läuft. Sonst automatisiert ihr nur das Durcheinander."],
      ["Ehrliche Auswahl", <>Wenn ein anderes Werkzeug besser passt, sage ich das. Wann Power Automate sinnvoll ist, steht auf der Seite <Link href="/de/power-automate">Power Automate</Link>.</>],
    ] as [string, ReactNode][],
    stepsTitle: "So läuft die Schulung ab",
    steps: [["Gespräch", "15 Minuten: Wer soll was können, und welche Abläufe kosten euch am meisten Zeit?"], ["Vorbereitung", "Wir klären Lizenzen, Zugänge und IT-Freigaben und wählen die Abläufe aus, an denen ihr übt."], ["Schulung", "Der Workshop bei euch vor Ort, Check und Copilot-Tag online. Jeder baut selbst mit, in eurer eigenen Microsoft-Umgebung."], ["Danach", "Ihr macht allein weiter, oder ich begleite euch bei den nächsten Abläufen."]] as [string, string][],
    articlesTitle: "Zum Einlesen",
    faq: [
      ["Was kostet eine Power-Automate-Schulung?", "Der zweitägige Praxis-Workshop Power Automate kostet 2.900 € für die ganze Gruppe mit bis zu 8 Personen, zuzüglich Reisekosten bei Terminen vor Ort. Ein dritter Tag zu Power Apps kostet 1.490 €. Der Lizenz- und Use-Case-Check vorab kostet 690 €."],
      ["Was lernt man in der Schulung?", "Dein Team lernt, Cloud-Flows mit Auslösern, Bedingungen und Genehmigungen zu bauen, Fehler abzufangen und Abläufe zu dokumentieren. Am zweiten Tag entsteht daraus der erste eigene Ablauf in eurer Microsoft-Umgebung."],
      ["Brauchen wir Vorwissen?", "Nein. Wer sicher mit Outlook, Teams und Excel arbeitet, kommt mit. Programmieren muss niemand können."],
      ["Welche Lizenzen brauchen wir?", "Für den Einstieg in Power Automate reichen oft die Standard-Konnektoren, die in vielen Microsoft-365-Lizenzen enthalten sind. Premium-Konnektoren, Dataverse, Copilot und Copilot Studio kosten meist extra. Das klären wir vor der Schulung, damit am ersten Tag alles funktioniert."],
      ["Online oder vor Ort?", "Der Praxis-Workshop findet bei euch vor Ort statt, auf Wunsch auch online. Check und Copilot-Tag laufen online über Teams. Wenn ihr den Copilot-Tag mit dem Workshop verbindet, geht auch er vor Ort. Termine stimmen wir mit etwas Vorlauf ab."],
      ["Was kommt an Reisekosten dazu?", "Das hängt vom Ort ab. Der Betrag steht fest im Angebot, bevor du buchst. Nachträglich kommt nichts dazu. Bei Online-Terminen fallen keine Reisekosten an."],
      ["Wie groß darf die Gruppe sein?", "Bis zu 8 Personen, damit jeder selbst baut und Fragen stellen kann. Bei größeren Teams teilen wir in mehrere Gruppen auf."],
      ["Was, wenn unsere IT etwas gesperrt hat?", "Das kommt oft vor und ist lösbar. Deshalb gehört die IT schon in die Vorbereitung, nicht erst in die Schulung."],
      ["Kannst du den Ablauf auch für uns bauen?", <>Ja. Wenn ihr lieber ein fertiges Ergebnis wollt, baue ich den Ablauf für euch, siehe <Link href="/de/power-automate">Power Automate: Beratung und Entwicklung</Link>.</>],
    ] as [string, ReactNode][],
    ctaTitle: "Was soll dein Team nach der Schulung selbst können?",
    ctaText: "Erzähl es mir in 15 Minuten. Du bekommst eine ehrliche Einschätzung, welches Paket passt.",
    legal: "Microsoft, Microsoft 365, Power Automate, Power Apps, Power Platform und Copilot sind Marken der Microsoft-Unternehmensgruppe. Die Schulungen sind ein unabhängiges Angebot von foorgun.ai.",
  },
  en: {
    title: <>Power Automate training for teams <em className="hl">that want to build their own processes.</em></>,
    lead: <>You pay for Microsoft 365, but hardly anyone knows what&apos;s in it. I show your team <Hl>Power Automate, Power Apps and Copilot</Hl> using the tasks you deal with every week.</>,
    a1: "Request training", a2: "See packages",
    painTitle: "Does this sound familiar?",
    pains: [
      ["Licences without the benefit", "Microsoft 365 is paid for, but people use Outlook, Teams and Excel. Nobody is quite sure what else is included."],
      ["It all depends on one person", "Someone built a few flows. When that person is on holiday, nobody can check why something has stopped."],
      ["Course taken, nothing built", "The examples were good but didn't match daily work. A few weeks later, most of it is forgotten."],
    ] as [string, string][],
    coursesTitle: "Three packages, on their own or in sequence",
    coursesLead: "The check is the starting point. After that you know which training is worth it for your team.",
    resultLabel: "What you end up with", priceNote: "for the whole group, up to 8 people",
    formatNote: "The workshop takes place at your office, or online if you prefer. Travel costs are listed as a fixed amount in the quote.",
    courses: [
      { name: "Licence and use case check", eur: 690, duration: "Half a day · online", price: "€690", text: "Find out what's in your licences and what is worth doing.", cta: "Request the check", modules: ["What your licences cover", "Ranking processes by benefit", "Clarifying policies with IT"], result: "A prioritised list and a clear recommendation." },
      { name: "Hands-on Power Automate workshop", eur: 2900, duration: "2 days · on site", price: "€2,900", text: "Your team builds its first own process and learns to maintain it.", cta: "Request the workshop", badge: "At your office", modules: ["Day 1: flows, conditions, approvals", "Day 2: your own process", "Error handling and documentation"], result: "Your first own process, built by your team.", extra: ["Power Apps as a third day", "+ €1,490"] },
      { name: "Copilot and Copilot Studio", eur: 1490, duration: "1 day · online", price: "€1,490", text: "Use AI sensibly within the Microsoft environment.", cta: "Request the Copilot day", modules: ["Copilot in everyday work", "Building your own agents", "Which data an agent may see"], result: "A first agent for one of your tasks." },
    ] as Course[],
    photoAlt: "Furkan Çetin explaining a Power Automate flow in front of a screen", photoCaption: "Power Automate workshop",
    whyTitle: "Learn from someone who builds this for a living",
    why: [
      ["Practice", "For almost two years I designed and developed solutions on the Microsoft Power Platform as an Intelligent Automation Engineer in consulting: Power Automate, Power Apps and Copilot Studio."],
      ["Your processes", "You practise on what comes up in your daily work. That way the training leaves you with something you use."],
      ["Process first", "Before we build anything, we write down how the process works today. Otherwise you only automate the mess."],
      ["Honest choice", <>If another tool fits better, I&apos;ll say so. You can read when Power Automate makes sense on the <Link href="/power-automate">Power Automate</Link> page.</>],
    ] as [string, ReactNode][],
    stepsTitle: "How the training works",
    steps: [["Call", "15 minutes: who should be able to do what, and which processes cost you the most time?"], ["Preparation", "We clarify licences, access and IT approvals and choose the processes you'll practise on."], ["Training", "The workshop at your office, the check and Copilot day online. Everyone builds, in your own Microsoft environment."], ["Afterwards", "You carry on by yourselves, or I support you with the next processes."]] as [string, string][],
    articlesTitle: "Further reading",
    faq: [
      ["How much does Power Automate training cost?", "The two-day hands-on Power Automate workshop costs €2,900 for the whole group of up to 8 people, plus travel costs for on-site sessions. A third day on Power Apps costs €1,490. The licence and use case check beforehand costs €690."],
      ["What do you learn in the training?", "Your team learns to build cloud flows with triggers, conditions and approvals, to handle errors and to document processes. On day two, this becomes your first own process in your Microsoft environment."],
      ["Do we need prior knowledge?", "No. Anyone comfortable with Outlook, Teams and Excel can follow. Nobody needs to know how to code."],
      ["Which licences do we need?", "To get started with Power Automate, the standard connectors included in many Microsoft 365 licences are often enough. Premium connectors, Dataverse, Copilot and Copilot Studio usually cost extra. We clarify this before the training so everything works on day one."],
      ["Online or on site?", "The hands-on workshop takes place at your office, or online if you prefer. The check and the Copilot day run online via Teams. If you combine the Copilot day with the workshop, it can be on site too. We agree on dates with some lead time."],
      ["What are the travel costs?", "That depends on the location. The amount is fixed in the quote before you book, and nothing is added later. Online sessions have no travel costs."],
      ["How big can the group be?", "Up to 8 people, so everyone builds and can ask questions. Larger teams are split into several groups."],
      ["What if our IT has blocked something?", "That happens often and can be solved. It's why IT is part of the preparation, not just the training."],
      ["Can you build the process for us instead?", <>Yes. If you&apos;d rather have a finished result, I&apos;ll build it for you, see <Link href="/power-automate">Power Automate: consulting and development</Link>.</>],
    ] as [string, ReactNode][],
    ctaTitle: "What should your team be able to do after the training?",
    ctaText: "Tell me in 15 minutes. You'll get an honest assessment of which package fits.",
    legal: "Microsoft, Microsoft 365, Power Automate, Power Apps, Power Platform and Copilot are trademarks of the Microsoft group of companies. The training is an independent offering by foorgun.ai.",
  },
}

export default function PowerPlatformTraining({ lang }: { lang: Lang }) {
  const t = T[lang]
  return (
    <Shell lang={lang}>
      <JsonLd data={serviceSchema(lang, PPT_PATH, PPT_META[lang].title.replace(" – foorgun.ai", ""), PPT_META[lang].description, t.courses.map((c) => ({ name: c.name, description: c.text, price: c.eur })))} />
      <section className="hero hero-cert">
        <div className="wrap">
          <div>
            <h1>{t.title}</h1>
            <p className="lead">{t.lead}</p>
            <Actions items={[{ href: CALL, label: t.a1 }, { href: "#pakete", label: t.a2 }]} />
          </div>
          <CertCard lang={lang} large />
        </div>
      </section>
      <Section><h2>{t.painTitle}</h2><Proof items={t.pains} /></Section>
      <Section id="pakete">
        <h2>{t.coursesTitle}</h2>
        <p className="courses-lead">{t.coursesLead}</p>
        <div className="courses">
          {t.courses.map((c) => (
            <article key={c.name} className={c.badge ? "featured" : undefined}>
              <div className="course-meta">
                <span>{c.duration}</span>
                {c.badge && <span className="course-badge">{c.badge}</span>}
              </div>
              <div>
                <h3>{c.name}</h3>
                <p>{c.text}</p>
              </div>
              <p className="course-price"><strong>{c.price}</strong><span>{t.priceNote}</span></p>
              <a className="btn" href={CALL}>{c.cta}</a>
              <div className="course-body">
                <ul>{c.modules.map((m) => <li key={m}>{m}</li>)}</ul>
                {c.extra && <p className="course-extra"><span>{c.extra[0]}</span><strong>{c.extra[1]}</strong></p>}
              </div>
              <p className="course-result"><span>{t.resultLabel}</span>{c.result}</p>
            </article>
          ))}
        </div>
        <p className="courses-note">{t.formatNote}</p>
      </Section>
      <section className="rule">
        <div className="wrap split">
          <div>
            <h2>{t.whyTitle}</h2>
            <figure className="training-photo">
              <Image src="/about/workshop-power-automate.jpg" alt={t.photoAlt} width={896} height={464} sizes="(max-width: 960px) 100vw, 480px" />
              <figcaption>{t.photoCaption}</figcaption>
            </figure>
          </div>
          <Facts rows={t.why} />
        </div>
      </section>
      <Section><h2>{t.stepsTitle}</h2><Steps items={t.steps} /></Section>
      <ClusterArticles lang={lang} ids={ARTICLES} title={t.articlesTitle} />
      <Section><h2>{UI[lang].faq}</h2><Faq items={t.faq} /><p className="trademark">{t.legal}</p></Section>
      <Cta lang={lang} title={t.ctaTitle} text={t.ctaText} />
    </Shell>
  )
}
