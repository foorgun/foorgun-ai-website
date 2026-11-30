import type { Lang } from "./i18n"

// Einfaches BPMN-Beispiel: Anfrage → Angebot.
// Orange = läuft automatisch, schwarz = bleibt beim Team.

const T = {
  de: {
    caption: "Beispiel: von der Anfrage zum Angebot",
    start: ["Anfrage", "per Mail"],
    a: ["Anfrage auslesen,", "ins CRM eintragen"],
    gate: "Alles da?",
    yes: "ja",
    no: "nein",
    b: ["Angebot prüfen", "und freigeben"],
    c: ["Angebot als PDF", "verschicken"],
    d: ["Nach 3 Tagen", "erinnern"],
    e: ["Fehlende Infos", "nachfragen"],
    loop: "Antwort kommt",
    end: ["Angebot", "ist raus"],
    auto: "auto",
    legendAuto: "läuft automatisch",
    legendManual: "bleibt bei dir",
  },
  en: {
    caption: "Example: from enquiry to quote",
    start: ["Enquiry", "by email"],
    a: ["Read enquiry,", "add to CRM"],
    gate: "Complete?",
    yes: "yes",
    no: "no",
    b: ["Review and", "approve quote"],
    c: ["Send quote", "as PDF"],
    d: ["Follow up", "after 3 days"],
    e: ["Ask for", "missing info"],
    loop: "Reply arrives",
    end: ["Quote", "sent"],
    auto: "auto",
    legendAuto: "runs automatically",
    legendManual: "stays with your team",
  },
}

const W = 156
const H = 72
const Y = 84 // Oberkante der Aufgaben in der Hauptzeile

function Task({ x, y = Y, w = W, lines, auto, autoLabel }: { x: number; y?: number; w?: number; lines: string[]; auto?: boolean; autoLabel: string }) {
  return (
    <g className={auto ? "task auto" : "task"}>
      <rect x={x} y={y} width={w} height={H} rx={12} />
      <text x={x + w / 2} y={y + H / 2 - 4} textAnchor="middle">
        <tspan x={x + w / 2}>{lines[0]}</tspan>
        <tspan x={x + w / 2} dy={18}>{lines[1]}</tspan>
      </text>
      {auto && (
        <g className="badge">
          <rect x={x + 10} y={y - 10} width={44} height={20} rx={10} />
          <text x={x + 32} y={y + 4} textAnchor="middle">{autoLabel}</text>
        </g>
      )}
    </g>
  )
}

export default function Bpmn({ lang }: { lang: Lang }) {
  const t = T[lang]
  const my = Y + H / 2 // Mittellinie = 120
  return (
    <figure className="bpmn">
      <figcaption>{t.caption}</figcaption>
      <div className="bpmn-scroll">
        <svg className="bpmn-wide" viewBox="0 0 1050 330" role="img" aria-label={t.caption}>
          <defs>
            <marker id="bpmn-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" />
            </marker>
          </defs>

          {/* Start */}
          <circle className="event" cx={40} cy={my} r={18} />
          <text className="lbl" x={40} y={my + 42} textAnchor="middle">
            <tspan x={40}>{t.start[0]}</tspan>
            <tspan x={40} dy={16}>{t.start[1]}</tspan>
          </text>

          {/* Flüsse Hauptzeile */}
          <g className="flow-line">
            <path d={`M58 ${my}H88`} />
            <path d={`M246 ${my}H286`} />
            <path d={`M344 ${my}H382`} />
            <path d={`M540 ${my}H578`} />
            <path d={`M736 ${my}H774`} />
            <path d={`M932 ${my}H978`} />
            {/* nein-Zweig */}
            <path d={`M316 ${my + 28}V250H382`} />
            {/* Schleife zurück */}
            <path d={`M462 286V308H168V${Y + H + 2}`} />
          </g>

          <Task x={90} lines={t.a} auto autoLabel={t.auto} />

          {/* Gateway */}
          <g className="gateway">
            <path d={`M316 ${my - 28}L344 ${my}L316 ${my + 28}L288 ${my}z`} />
            <path className="x" d={`M308 ${my - 8}L324 ${my + 8}M324 ${my - 8}L308 ${my + 8}`} />
          </g>
          <text className="lbl strong" x={316} y={my - 40} textAnchor="middle">{t.gate}</text>
          <text className="lbl" x={352} y={my - 8}>{t.yes}</text>
          <text className="lbl" x={324} y={210}>{t.no}</text>

          <Task x={384} lines={t.b} autoLabel={t.auto} />
          <Task x={580} lines={t.c} auto autoLabel={t.auto} />
          <Task x={776} lines={t.d} auto autoLabel={t.auto} />
          <Task x={384} y={214} lines={t.e} auto autoLabel={t.auto} />
          <text className="lbl" x={176} y={300}>{t.loop}</text>

          {/* Ende */}
          <circle className="event end" cx={1000} cy={my} r={20} />
          <text className="lbl" x={1000} y={my + 44} textAnchor="middle">
            <tspan x={1000}>{t.end[0]}</tspan>
            <tspan x={1000} dy={16}>{t.end[1]}</tspan>
          </text>
        </svg>

        {/* Mobil: derselbe Ablauf senkrecht, damit nichts seitlich gescrollt werden muss */}
        <svg className="bpmn-tall" viewBox="-22 0 362 624" role="img" aria-label={t.caption}>
          <defs>
            <marker id="bpmn-arrow-v" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" />
            </marker>
          </defs>

          <circle className="event" cx={100} cy={24} r={16} />
          <text className="lbl" x={126} y={28}>{t.start.join(" ")}</text>

          <g className="flow-line v">
            <path d="M100 40V62" />
            <path d="M100 136V166" />
            <path d="M100 224V256" />
            <path d="M100 330V360" />
            <path d="M100 434V464" />
            <path d="M100 538V566" />
            {/* nein-Zweig und Schleife zurück */}
            <path d="M128 196H194" />
            <path d="M263 160V100H180" />
          </g>

          <Task x={22} y={64} lines={t.a} auto autoLabel={t.auto} />

          <g className="gateway">
            <path d="M100 168L128 196L100 224L72 196z" />
            <path className="x" d="M92 188L108 204M108 188L92 204" />
          </g>
          <text className="lbl strong" x={64} y={200} textAnchor="end">{t.gate}</text>
          <text className="lbl" x={110} y={244}>{t.yes}</text>
          <text className="lbl" x={146} y={188}>{t.no}</text>
          <text className="lbl" x={224} y={92} textAnchor="middle">{t.loop}</text>

          <Task x={196} y={160} w={136} lines={t.e} auto autoLabel={t.auto} />
          <Task x={22} y={258} lines={t.b} autoLabel={t.auto} />
          <Task x={22} y={362} lines={t.c} auto autoLabel={t.auto} />
          <Task x={22} y={466} lines={t.d} auto autoLabel={t.auto} />

          <circle className="event end" cx={100} cy={588} r={18} />
          <text className="lbl" x={130} y={592}>{t.end.join(" ")}</text>
        </svg>
      </div>
      <div className="bpmn-legend">
        <span><i className="auto" />{t.legendAuto}</span>
        <span><i />{t.legendManual}</span>
      </div>
    </figure>
  )
}
