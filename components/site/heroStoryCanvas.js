/**
 * Hero-Animation der Startseite: Chaos → KI (oranges Quadrat aus dem Logo) → Ordnung.
 * Canvas ohne Abhängigkeiten; jedes Bild ist eine reine Funktion der Zeit.
 * Eingebunden über HeroStory.tsx.
 *
 * variant: "hero" (1:1, Desktop) | "compact" (flacher, größere Schrift, Handy)
 *          | "film" (16:9 mit Werbetext und Logo, für den Videoexport)
 * figures: false zeigt Aussagen statt Beispielzahlen
 */

var AI = '#E8622C', INK = '#F5F3EE';
var ink = function (a) { return 'rgba(245,243,238,' + a + ')'; };
var ai = function (a) { return 'rgba(232,98,44,' + a + ')'; };

// ---------- Texte und Beispielwerte (hier anpassen) ----------
var COPY = {
  de: {
    locale: 'de-DE', cur: function (n) { return n + ' €'; },
    cards: [
      ['mail', 'Neue Anfrage', 'Seit 6 Tagen offen'],
      ['doc', 'Rechnung 1042', 'Überfällig'],
      ['phone', 'Verpasster Anruf', 'Neukunde, 3-mal'],
      ['sheet', 'Kunden_final_v7', '#BEZUG!'],
      ['cal', 'Doppelt gebucht', 'Dienstag, 10:00'],
      ['chat', 'Wo ist das Angebot?', 'Gerade eben'],
      ['doc', 'Angebot Müller', 'Nie verschickt'],
      ['mail', '147 ungelesen', 'Posteingang']
    ],
    done: ['Beantwortet', 'Bezahlt', 'Zurückgerufen', 'Synchron', 'Umgebucht', 'Verschickt', 'Nachgefasst', 'Sortiert'],
    loss: 'Verlust diesen Monat', lossWord: ['Am Monatsende', 'Im Minus'], chaos1: 'Alle Hände voll zu tun.', chaos2: 'Und trotzdem im Minus.',
    revenue: 'Umsatz', customers: 'Kunden', time: 'Freie Zeit pro Woche', hours: ' Std.',
    win: ['Mehr Umsatz.', 'Mehr Kunden.', 'Mehr Zeit.'], days: ['Mo', 'Di', 'Mi', 'Do', 'Fr']
  },
  en: {
    locale: 'en-US', cur: function (n) { return n[0] === '−' ? '−€' + n.slice(1) : '€' + n; },
    cards: [
      ['mail', 'New inquiry', 'Open for 6 days'],
      ['doc', 'Invoice 1042', 'Overdue'],
      ['phone', 'Missed call', 'New client, 3 times'],
      ['sheet', 'Clients_final_v7', '#REF!'],
      ['cal', 'Double-booked', 'Tuesday, 10:00'],
      ['chat', 'Where’s my quote?', 'Just now'],
      ['doc', 'Quote for Miller', 'Never sent'],
      ['mail', '147 unread', 'Inbox']
    ],
    done: ['Answered', 'Paid', 'Called back', 'In sync', 'Rebooked', 'Sent', 'Followed up', 'Sorted'],
    loss: 'Loss this month', lossWord: ['End of the month', 'In the red'], chaos1: 'Busy all day.', chaos2: 'Still losing money.',
    revenue: 'Revenue', customers: 'Customers', time: 'Free time per week', hours: ' hrs',
    win: ['More revenue.', 'More customers.', 'More time.'], days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
  }
};
var VALUES = { loss: 8400, revenueFrom: 18200, revenueTo: 46800, customersFrom: 23, customersTo: 60, hoursTo: 11 };

// ---------- Mathe ----------
var clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
var lerp = function (a, b, p) { return a + (b - a) * p; };
var seg = function (t, a, b) { return clamp((t - a) / (b - a)); };
var inOut = function (p) { return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
var out = function (p) { return 1 - Math.pow(1 - p, 4); };
var inn = function (p) { return p * p * p; };
// Gedämpfte Feder; z = Dämpfung, w = Tempo
var spring = function (t, w, z) {
  if (t <= 0) return 0;
  if (t > 4) return 1;
  var d = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + z * w / d * Math.sin(d * t));
};
var fmt = function (n, l) { return Math.round(n).toLocaleString(l).replace('-', '−'); };

// ---------- Layouts ----------
// Karten im Chaos: x, y (relativ zur Mitte), Drehung in Grad, Startzeit, Skalierung
var LAYOUT = {
  hero: {
    w: 1000, h: 1000, dur: 16, n: 6, exit: 14.9,
    chaos: [[-235, -350, -9, .15, 1], [215, -290, 7, .8, 1], [-265, 235, 8, 1.35, 1], [235, 345, -7, 1.8, 1], [262, 190, 11, 2.2, .98], [-205, 385, -5, 2.55, 1.02]],
    col: 272, row: 158, cardW: 396, cardH: 122, core: 92, gs: 1,
    block: [0, 0, 1], loss: [0, -28, 1], jit: 1,
    tiles: { rev: [-440, -440, 880, 524, 60], cus: [-440, 108, 428, 332, 42], tim: [12, 108, 428, 332, 42] }
  },
  compact: {
    w: 800, h: 610, dur: 16, n: 4, exit: 14.9,
    chaos: [[-190, -188, -8, .15, 1], [186, -170, 6, .8, 1], [-186, 188, 7, 1.35, 1], [190, 176, -8, 1.9, 1]],
    col: 218, row: 156, cardW: 350, cardH: 122, core: 66, gs: 1,
    block: [0, 0, 1], loss: [0, 0, .74], jit: .6,
    tiles: { rev: [-366, -280, 732, 318, 54], cus: [-366, 50, 360, 230, 38], tim: [6, 50, 360, 230, 38] }
  },
  film: {
    w: 1920, h: 1080, dur: 16, n: 8, exit: 12.7,
    chaos: [[-640, -350, -8, .15, 1.05], [590, -375, 6, .7, 1], [-660, 285, 9, 1.15, 1.02], [650, 270, -8, 1.55, 1.08], [-110, -420, 4, 1.9, .95], [130, 400, -5, 2.2, 1.04], [770, -62, 12, 2.5, .96], [-775, -30, -12, 2.75, .96]],
    col: 402, row: 186, cardW: 420, cardH: 122, core: 124, gs: 1.24,
    block: [400, 0, .93], loss: [0, 108, .92], jit: 1,
    tiles: { rev: [-440, -440, 880, 524, 60], cus: [-440, 108, 428, 332, 42], tim: [12, 108, 428, 332, 42] }
  }
};
// Drehbuch (Sekunden)
var T = { freeze: 4.15, drop: 4.35, hit: 4.95, link: 5.7, absorb: 7.15, bloom: 8.05, rise: 8.65, riseEnd: 11.1 };

export function mountHeroStory(canvas, opt) {
  opt = opt || {};
  var film = opt.variant === 'film', L = LAYOUT[opt.variant] || LAYOUT.hero;
  var figures = opt.figures !== false;
  var C = COPY[opt.lang === 'en' ? 'en' : 'de'];
  var FD = opt.fontDisplay || '"Bricolage Grotesque", system-ui, sans-serif';
  var FB = opt.fontBody || '"Instrument Sans", system-ui, sans-serif';
  var FL = opt.fontLogo || 'Montserrat, system-ui, sans-serif';
  var g = canvas.getContext('2d'), k = 1;

  // ---------- Zeichenhilfen ----------
  function rr(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2); if (w <= 0 || h <= 0) return g.beginPath();
    g.beginPath(); g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  function text(s, x, y, size, o) {
    o = o || {};
    g.font = (o.w || 500) + ' ' + size + 'px ' + (o.f || FB);
    if ('letterSpacing' in g) g.letterSpacing = (o.ls || 0) * size + 'px';
    g.textAlign = o.a || 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = o.c || INK;
    g.fillText(s, x, y);
    var m = g.measureText(s).width;
    if ('letterSpacing' in g) g.letterSpacing = '0px';
    return m;
  }
  function shadow(c, b, y) { g.shadowColor = c; g.shadowBlur = b * k; g.shadowOffsetY = y * k; }
  function noShadow() { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0; }
  function glow(x, y, r, a) {
    if (a <= 0 || r <= 0) return;
    var q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, ai(a)); q.addColorStop(.35, ai(a * .38)); q.addColorStop(.7, ai(a * .08)); q.addColorStop(1, ai(0));
    g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function surface(x, y, w, h, r, top, bottom) {
    var q = g.createLinearGradient(0, y, 0, y + h);
    q.addColorStop(0, top); q.addColorStop(1, bottom);
    rr(x, y, w, h, r); g.fillStyle = q; g.fill(); noShadow();
    q = g.createLinearGradient(0, y, 0, y + h);
    q.addColorStop(0, ink(.2)); q.addColorStop(.5, ink(.07)); q.addColorStop(1, ink(.05));
    rr(x + .75, y + .75, w - 1.5, h - 1.5, r - .75); g.strokeStyle = q; g.lineWidth = 1.5; g.stroke();
  }
  function core(x, y, s, a, rot) {
    if (s <= 0 || a <= 0) return;
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.globalAlpha *= a;
    shadow(ai(.55), s * .55, 0);
    rr(-s / 2, -s / 2, s, s, s * .2); g.fillStyle = AI; g.fill(); noShadow();
    var q = g.createLinearGradient(0, -s / 2, 0, s / 2);
    q.addColorStop(0, 'rgba(255,255,255,.22)'); q.addColorStop(.5, 'rgba(255,255,255,0)');
    g.fillStyle = q; g.fill();
    g.restore();
  }

  // Icons in einem 40er-Raster, Mittelpunkt 0/0
  function icon(n, c) {
    g.strokeStyle = c; g.lineWidth = 3; g.lineCap = g.lineJoin = 'round'; g.beginPath();
    if (n === 'mail') { g.rect(-16, -11, 32, 23); g.moveTo(-16, -10); g.lineTo(0, 3); g.lineTo(16, -10); }
    else if (n === 'doc') { g.moveTo(-11, -16); g.lineTo(4, -16); g.lineTo(12, -8); g.lineTo(12, 16); g.lineTo(-11, 16); g.closePath(); g.moveTo(-4, 0); g.lineTo(5, 0); g.moveTo(-4, 8); g.lineTo(5, 8); }
    else if (n === 'phone') { g.moveTo(-14, -13); g.lineTo(-6, -15); g.lineTo(-2, -6); g.lineTo(-7, -2); g.quadraticCurveTo(-3, 6, 4, 8); g.lineTo(8, 3); g.lineTo(16, 7); g.lineTo(14, 15); g.quadraticCurveTo(-12, 14, -14, -13); }
    else if (n === 'sheet') { g.rect(-15, -14, 30, 28); g.moveTo(-15, -4); g.lineTo(15, -4); g.moveTo(-15, 5); g.lineTo(15, 5); g.moveTo(-4, -14); g.lineTo(-4, 14); }
    else if (n === 'cal') { g.rect(-15, -12, 30, 27); g.moveTo(-15, -3); g.lineTo(15, -3); g.moveTo(-7, -17); g.lineTo(-7, -9); g.moveTo(7, -17); g.lineTo(7, -9); }
    else { g.moveTo(-16, -13); g.lineTo(16, -13); g.lineTo(16, 9); g.lineTo(-2, 9); g.lineTo(-10, 16); g.lineTo(-10, 9); g.lineTo(-16, 9); g.closePath(); }
    g.stroke();
  }

  // ---------- Szene 1–3: Karten ----------
  function cardState(i, t) {
    var c = L.chaos[i], birth = c[3], pop = spring(t - birth, 13, .62);
    var calm = 1 - inOut(seg(t, T.freeze - .3, T.freeze + .25)), stress = seg(t, birth, 4);
    // Unruhe: überlagerte Sinuskurven, wächst mit der Zeit
    var amp = L.jit * calm * (7 + 17 * stress);
    var x = c[0] + amp * (Math.sin(t * 2.3 + i * 2.1) + .55 * Math.sin(t * 5.7 + i * 4.3));
    var y = c[1] + amp * (Math.cos(t * 2.7 + i * 1.7) + .5 * Math.sin(t * 6.3 + i));
    var r = c[2] + calm * (2 + 4 * stress) * Math.sin(t * 3.4 + i * 2.7);
    // Neue Karten stoßen die vorhandenen an
    for (var j = i + 1; j < L.n; j++) {
      var dt = t - L.chaos[j][3]; if (dt <= 0 || dt > 1.5) continue;
      var kick = Math.exp(-dt * 4) * Math.sin(dt * 16) * 13;
      x += kick * Math.sign(c[0] - L.chaos[j][0] || 1); r += kick * .16;
    }
    var side = i % 2 ? 1 : -1, rows = L.n / 2, row = Math.floor(i / 2);
    var tx = side * L.col, ty = (row - (rows - 1) / 2) * L.row;
    var delay = Math.hypot(c[0], c[1]) / 2600, s = spring(t - T.hit - delay, 8.5, .74);
    // Druckwelle schiebt die Karten kurz nach außen
    var dt2 = t - T.hit - delay, push = dt2 > 0 ? Math.exp(-dt2 * 7) * Math.sin(Math.min(dt2 * 9, Math.PI)) * 60 : 0;
    var len = Math.hypot(c[0], c[1]) || 1;
    x = lerp(x, tx, s) + push * c[0] / len; y = lerp(y, ty, s) + push * c[1] / len;
    var ab = inOut(seg(t, T.absorb + i * .07, T.absorb + .62 + i * .07));
    return { x: x, y: y, tx: tx, ty: ty, side: side, r: r * (1 - s), pop: pop, order: clamp(s), sc: lerp(c[4], L.gs, s), ab: ab,
      done: spring(t - T.link - .28 - row * .1 - (i % 2) * .05, 14, .6) };
  }
  function card(i, s) {
    var W = L.cardW, H = L.cardH, d = C.cards[i], ok = clamp(s.done);
    var scale = s.sc * s.pop * (1 - .86 * s.ab);
    if (scale <= .01) return;
    g.save();
    g.globalAlpha = clamp(s.pop * 1.4) * (1 - inn(s.ab));
    g.translate(lerp(s.x, 0, s.ab), lerp(s.y, 0, s.ab)); g.rotate(s.r * Math.PI / 180); g.scale(scale, scale);
    shadow('rgba(0,0,0,.55)', 44, 20);
    surface(-W / 2, -H / 2, W, H, 30, '#2B2A29', '#201F1E');
    g.save(); g.translate(-W / 2 + 61, 0);
    rr(-35, -35, 70, 70, 20); g.fillStyle = ink(.08); g.fill();
    if (ok > 0) { g.globalAlpha *= ok; g.fillStyle = ai(.17); g.fill(); g.globalAlpha /= ok; }
    icon(d[0], ok > .5 ? AI : ink(.78)); g.restore();
    // Titel, bei Bedarf eingepasst
    var x = -W / 2 + 114, max = W - 114 - 24, size = 29;
    g.font = '600 ' + size + 'px ' + FB; var mw = g.measureText(d[1]).width; if (mw > max) size *= max / mw;
    text(d[1], x, -7, size, { w: 600 });
    var a0 = g.globalAlpha;
    g.globalAlpha = a0 * (1 - ok); text(d[2], x, 30, 25, { c: ink(.62) });
    g.globalAlpha = a0 * ok;
    g.save(); g.translate(x + 11, 21); g.scale(s.done, s.done);
    g.beginPath(); g.moveTo(-9, 1); g.lineTo(-2, 8); g.lineTo(11, -8); g.strokeStyle = AI; g.lineWidth = 4.5; g.lineCap = g.lineJoin = 'round'; g.stroke(); g.restore();
    text(C.done[i], x + 32, 30, 25, { c: INK });
    g.restore();
  }
  function tangle(t, st) {
    var a = seg(t, 1.2, 3.4) * (1 - seg(t, T.hit, T.hit + .35)); if (a <= 0) return;
    g.lineWidth = 2.5; g.strokeStyle = ink(.13 * a); g.lineCap = 'round';
    for (var i = 0; i < L.n; i++) for (var m = 2; m <= 3; m++) {
      var p = st[i], q = st[(i + m) % L.n], v = Math.min(p.pop, q.pop); if (v < .5) continue;
      var w = 150 * Math.sin(t * 1.3 + i * 1.9 + m);
      g.beginPath(); g.moveTo(p.x, p.y); g.bezierCurveTo(p.x + w, p.y * .2 - w, q.x - w, q.y * .2 + w, q.x, q.y); g.stroke();
    }
  }
  function links(t, st) {
    for (var i = 0; i < L.n; i++) {
      var s = st[i], row = Math.floor(i / 2), p = inOut(seg(t, T.link - .15 + row * .07, T.link + .4 + row * .07));
      var fade = 1 - seg(s.ab, .5, 1); if (p <= 0 || fade <= 0) continue;
      var x0 = s.side * L.core * .5, x1 = s.tx - s.side * L.cardW * L.gs / 2, y1 = s.ty, mx = (x0 + x1) / 2;
      x1 = lerp(x1, x0, s.ab); y1 = lerp(y1, 0, s.ab); mx = (x0 + x1) / 2;
      g.save(); g.lineCap = 'round'; g.lineWidth = 4; g.strokeStyle = ai(.75 * fade);
      g.setLineDash([p * 420, 900]);
      g.beginPath(); g.moveTo(x0, 0); g.bezierCurveTo(mx, 0, mx, y1, x1, y1); g.stroke(); g.setLineDash([]);
      // Datenpunkte laufen zur KI
      for (var n = 0; n < 2; n++) {
        var u = ((t * 1.15 + i * .23 + n * .5) % 1), v = 1 - u, z = p === 1 ? Math.sin(u * Math.PI) * fade : 0;
        var bx = v * v * v * x1 + 3 * v * v * u * mx + 3 * v * u * u * mx + u * u * u * x0;
        var by = v * v * v * y1 + 3 * v * v * u * y1;
        g.beginPath(); g.arc(bx, by, 6 * z, 0, 7); g.fillStyle = INK; g.fill();
      }
      g.restore();
    }
  }

  // ---------- Verlust ----------
  var lossY = function (u) { return -.42 + .8 * Math.pow(u, 1.25) + .075 * Math.sin(u * 17) * (1 - u * .4) + .035 * Math.sin(u * 41); };
  function lossLine(t) {
    var p = seg(t, .3, T.freeze), a = seg(t, .3, .8) * (1 - seg(t, T.hit, T.hit + .3)); if (a <= 0) return;
    var W = L.w, H = L.h, n = 120, q = g.createLinearGradient(-W / 2, 0, W / 2, 0);
    q.addColorStop(0, ink(0)); q.addColorStop(.25, ink(.16 * a)); q.addColorStop(1, ink(.42 * a));
    g.beginPath();
    for (var i = 0; i <= n * p; i++) { var u = i / n; g.lineTo(-W * .5 + u * W * .96, lossY(u) * H * .86); }
    g.strokeStyle = q; g.lineWidth = 5; g.lineJoin = g.lineCap = 'round'; g.stroke();
  }
  function lossNumber(t) {
    var from = film ? 2.15 : .55, a = out(seg(t, from, from + .5)) * (1 - seg(t, T.drop, T.drop + .3)); if (a <= 0) return;
    var p = Math.pow(seg(t, from, T.freeze), .8), jit = Math.sin(t * 47) * 2.2 * seg(t, 2, 4) * (1 - seg(t, T.freeze - .1, T.freeze));
    var s = L.loss[2] * (1 + .05 * p) * (1 - .1 * inn(seg(t, T.drop, T.drop + .3)));
    g.save(); g.globalAlpha = a; g.translate(L.loss[0] + jit, L.loss[1]); g.scale(s, s);
    // weicher Hintergrund, damit die Zahl lesbar bleibt
    var q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, 'rgba(18,18,18,.94)'); q.addColorStop(.6, 'rgba(18,18,18,.75)'); q.addColorStop(1, 'rgba(18,18,18,0)');
    g.save(); if (film) { g.translate(0, -30); g.scale(840, 250); } else g.scale(440, 170); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore();
    if (figures) {
      text(C.loss, 0, film ? 118 : -66, film ? 36 : 34, { a: 'center', c: ink(.66) });
      text(C.cur(fmt(-VALUES.loss * p, C.locale)), 0, 62, film ? 132 : 138, { a: 'center', f: FD, w: 700, ls: -.022 });
    } else {
      text(C.lossWord[0], 0, -58, 36, { a: 'center', c: ink(.7) });
      text(C.lossWord[1], 0, 56, 126, { a: 'center', f: FD, w: 700, ls: -.03 });
    }
    g.restore();
  }

  // ---------- Szene 4: Ergebnis ----------
  var trend = function (u) { // 0 = unten, 1 = oben
    var dip = .34 - .25 * Math.sin(clamp(u / .36) * Math.PI / 2) + .035 * Math.sin(u * 46) * (1 - clamp(u / .36));
    var up = u > .36 ? .09 + .85 * Math.pow((u - .36) / .64, 1.45) + .022 * Math.sin((u - .36) * 24) : 0;
    return u > .36 ? up : dip;
  };
  // Innenmaße des Umsatz-Diagramms in Blockkoordinaten
  var TR = L.tiles.rev, chTop = figures ? 262 : TR[4] * 1.25 + 56;
  var CH = { x: TR[0] + 48, y: TR[1] + chTop, w: TR[2] - 118, h: TR[3] - chTop - 30 };
  var pt = function (u) { return [CH.x + u * CH.w, CH.y + (1 - trend(u)) * CH.h]; };
  function tile(r, t, delay, draw, ex) {
    var x = r[0], y = r[1], w = r[2], h = r[3];
    var s = spring(t - T.bloom - delay, 8, .78), e = inOut(ex); if (s <= .001) return;
    // Kacheln wachsen aus der KI heraus und ziehen sich am Ende wieder zurück
    var ox = film ? -L.block[0] / L.block[2] : 0, z = lerp(.12, 1, s) * (1 - .9 * e), a = clamp(s * 2.2 - .2) * (1 - seg(ex, .35, .85));
    if (a <= 0) return;
    var cx = lerp(lerp(ox, x + w / 2, .55), x + w / 2, s), cy = lerp((y + h / 2) * .55, y + h / 2, s);
    g.save(); g.globalAlpha = a; g.translate(lerp(cx, 0, e), lerp(cy, 0, e)); g.scale(z, z); g.translate(-x - w / 2, -y - h / 2);
    shadow('rgba(0,0,0,.45)', 60, 26); surface(x, y, w, h, 44, '#232221', '#1A1918'); draw(); g.restore();
  }
  // Kopf einer Kachel: Beschriftung mit Zahl oder nur die Aussage
  function head(r, pad, i, label, value) {
    if (figures) {
      var big = r[4] > 50;
      text(label, r[0] + pad, r[1] + (big ? 72 : 60), big ? 34 : 30, { c: ink(.7) });
      text(value, r[0] + pad - 2, r[1] + (big ? 172 : 138), big ? 104 : 82, { f: FD, w: 700, ls: -.02 });
    } else text(C.win[i].replace('.', ''), r[0] + pad, r[1] + r[4] + 30, r[4], { f: FD, w: 700, ls: -.025 });
  }
  function result(t) {
    if (t < T.bloom - .1) return;
    var ex = seg(t, L.exit, L.exit + .75), p = inOut(seg(t, T.rise, T.riseEnd));
    g.save(); g.translate(L.block[0], L.block[1]); g.scale(L.block[2], L.block[2]);
    tile(TR, t, 0, function () {
      head(TR, 48, 0, C.revenue, C.cur(fmt(lerp(VALUES.revenueFrom, VALUES.revenueTo, p), C.locale)));
      var tip = lerp(.36, 1, p), n = 140, i, u, q;
      g.lineJoin = g.lineCap = 'round';
      // Vergangenheit grau
      g.beginPath(); for (i = 0; i <= 50; i++) { u = i / 50 * .36; q = pt(u); g.lineTo(q[0], q[1]); }
      g.strokeStyle = ink(.34); g.lineWidth = 7; g.stroke();
      // Mit KI orange
      if (tip > .361) {
        g.beginPath(); g.moveTo(pt(.36)[0], CH.y + CH.h + 34);
        for (i = 0; i <= n; i++) { q = pt(lerp(.36, tip, i / n)); g.lineTo(q[0], q[1]); }
        g.lineTo(q[0], CH.y + CH.h + 34); g.closePath();
        var f = g.createLinearGradient(0, CH.y, 0, CH.y + CH.h + 34); f.addColorStop(0, ai(.38)); f.addColorStop(1, ai(0)); g.fillStyle = f; g.fill();
        g.beginPath(); for (i = 0; i <= n; i++) { q = pt(lerp(.36, tip, i / n)); g.lineTo(q[0], q[1]); }
        g.strokeStyle = AI; g.lineWidth = 9; g.stroke();
      }
    }, ex);
    var c = L.tiles.cus, z = L.tiles.tim;
    tile(c, t, .12, function () {
      var top = figures ? 179 : c[4] + 72, dx = (c[2] - 92) / 11, rows = figures ? 5 : Math.floor((c[3] - top - 34) / dx) + 1;
      var total = rows * 12, from = figures ? VALUES.customersFrom : Math.round(total * .38), to = figures ? VALUES.customersTo : total;
      var v = lerp(from, to, inOut(seg(t, T.rise + .35, T.riseEnd + .2)));
      head(c, 36, 1, C.customers, String(Math.round(v)));
      for (var i = 0; i < total; i++) {
        var x = c[0] + 47 + (i % 12) * dx, y = c[1] + top + Math.floor(i / 12) * dx * .95, o = clamp(v - i), r = dx * .33;
        g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = ink(.09); g.fill();
        if (i < from) { g.fillStyle = ink(.5); g.fill(); }
        else if (o > 0) { g.beginPath(); g.arc(x, y, r * (1 + .5 * Math.sin(o * Math.PI)) * Math.min(1, o * 2), 0, 7); g.fillStyle = AI; g.fill(); }
      }
    }, ex);
    tile(z, t, .22, function () {
      var pz = inOut(seg(t, T.rise + .7, T.riseEnd + .4)), full = [1, .92, 1, .96, .86], rest = [.62, .5, .66, .46, .3];
      head(z, 36, 2, C.time, Math.round(VALUES.hoursTo * pz) + C.hours);
      var top = figures ? 168 : z[4] + 56, h = z[3] - top - 60, step = (z[2] - 66) / 5, w = step - 10;
      for (var i = 0; i < 5; i++) {
        var x = z[0] + 36 + i * step, y0 = z[1] + top, q = inOut(clamp(pz * 1.5 - i * .1)), work = lerp(full[i], rest[i], q) * h;
        rr(x, y0, w, h, 14); g.fillStyle = ink(.06); g.fill();
        var free = (full[i] * h - work) - 6;
        if (free > 2) { rr(x, y0 + h - full[i] * h, w, free, 12); g.fillStyle = AI; g.fill(); }
        rr(x, y0 + h - work, w, work, 14); g.fillStyle = ink(.34); g.fill();
        text(C.days[i], x + w / 2, z[1] + z[3] - 24, 24, { a: 'center', c: ink(.68) });
      }
    }, ex);
    g.restore();
  }

  // ---------- Die KI ----------
  var logoSq = [-279, 0, 46]; // Zielposition im Logo (Film)
  function coreState(t) {
    var B = L.block, d = seg(t, T.drop, T.hit), fall = d * d;
    var x = 0, y = lerp(-L.h / 2 - 140, 0, fall), s = L.core, rot = (1 - fall) * -.9;
    if (t > T.hit) { // Aufprall mit Nachfedern
      var q = t - T.hit; s *= 1 + .42 * Math.exp(-q * 5) * Math.cos(q * 15); rot = 0;
      s *= 1 + .06 * Math.sin((t - T.link) * 5.5) * seg(t, T.link, T.link + .4);
      for (var i = 0; i < L.n; i++) { var a = t - (T.absorb + .55 + i * .07); if (a > 0) s += 9 * Math.exp(-a * 5); }
    }
    // wird zum Kopf der Umsatzkurve
    var m = spring(t - T.bloom, 8.5, .8), p = inOut(seg(t, T.rise, T.riseEnd)), h = pt(lerp(.36, 1, p));
    x = lerp(x, B[0] + h[0] * B[2], m); y = lerp(y, B[1] + h[1] * B[2], m); s = lerp(s, 40 * B[2], m);
    var e = inOut(seg(t, L.exit + .05, L.exit + .8));
    if (e > 0) {
      if (film) { x = lerp(x, logoSq[0], e); y = lerp(y, logoSq[1], e); s = lerp(s, logoSq[2], e); }
      else { x = lerp(x, 0, e); y = lerp(y, 0, e); s = lerp(s, 92, e) * (1 - inOut(seg(t, 15.55, 15.95))); }
    }
    return { x: x, y: y, s: s, rot: rot, a: t < T.drop ? 0 : 1 };
  }

  // ---------- Werbetext (nur Film) ----------
  function reveal(s, x, y, size, t, a, b, o) {
    var p = out(seg(t, a, a + .6)), q = inn(seg(t, b, b + .3)); if (p <= 0 || q >= 1) return;
    g.save(); g.globalAlpha = p * (1 - q); o.f = o.f || FD; o.w = o.w || 700; o.ls = -.03;
    text(s, x, y + (1 - p) * 46 - q * 26, size, o); g.restore();
  }
  function filmText(t) {
    reveal(C.chaos1, 0, 28, 124, t, .35, 1.9, { a: 'center' });
    reveal(C.chaos2, 0, -8, 106, t, 2.15, T.drop, { a: 'center' });
    for (var i = 0; i < 3; i++) reveal(C.win[i], -822, -92 + i * 128, opt.lang === 'en' ? 98 : 112, t, T.rise + .1 + i * .55, L.exit, { c: i === 0 ? AI : INK });
    // Logo
    var a = L.exit + .55; if (t < a) return;
    var u = inOut(seg(t, a, a + .6)), sq = logoSq[0], v = sq - 58, w = 96, h = 74;
    g.strokeStyle = INK; g.lineWidth = 12; g.lineCap = 'butt'; g.lineJoin = 'miter';
    var end = sq - 23; // Linien wachsen aus dem Quadrat heraus
    g.beginPath(); g.moveTo(end, 0); g.lineTo(lerp(end, v - w, u), 0); g.stroke();
    var z = seg(u, .3, .65), z2 = seg(u, .65, 1);
    if (z > 0) {
      g.beginPath();
      for (var d = -1; d <= 1; d += 2) { g.moveTo(v, 0); g.lineTo(v, d * h * z); if (z2 > 0) g.lineTo(v - w * z2, d * h); }
      g.stroke();
    }
    var o = out(seg(t, a + .35, a + 1.1));
    if (o > 0) {
      g.save(); g.beginPath(); g.rect(sq + 60, -130, 1000, 260); g.clip(); g.globalAlpha = o;
      var x = sq + 88 - (1 - o) * 90, m = text('foorgun', x, 40, 122, { f: FL, w: 600, ls: -.02 });
      text('.ai', x + m, 40, 122, { f: FL, w: 600, ls: -.02, c: AI }); g.restore();
    }
  }

  // ---------- Ein Bild ----------
  function render(t) {
    t = ((t % L.dur) + L.dur) % L.dur;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; noShadow();
    g.clearRect(0, 0, canvas.width, canvas.height);
    k = Math.min(canvas.width / L.w, canvas.height / L.h);
    g.setTransform(k, 0, 0, k, canvas.width / 2, canvas.height / 2);
    var c = coreState(t), st = [], i;
    for (i = 0; i < L.n; i++) st.push(cardState(i, t));

    if (t < T.bloom + .2) {
      lossLine(t); tangle(t, st);
      // Druckwelle
      var w = seg(t, T.hit, T.hit + .95);
      if (w > 0 && w < 1) {
        var R = out(w) * L.w * .62;
        glow(0, 0, R * 1.1, .5 * (1 - w));
        g.beginPath(); g.arc(0, 0, R, 0, 7); g.strokeStyle = ai(.8 * (1 - w)); g.lineWidth = 7 * (1 - w) + 1; g.stroke();
      }
      links(t, st);
      lossNumber(t);
      if (film) filmText(t);
      for (i = 0; i < L.n; i++) card(i, st[i]);
    }
    // Licht der KI, das Ergebnis liegt darüber
    var reach = L.h * lerp(.3, .52, seg(t, T.hit, T.bloom));
    // Der Schein endet vor dem Canvas-Rand, sonst zeigt er auf der Seite eine eckige Kante
    if (!film && t > T.hit) reach = Math.min(reach, L.w / 2 - Math.abs(c.x), L.h / 2 - Math.abs(c.y));
    if (c.a) glow(c.x, c.y, reach, (t < T.hit ? .3 : lerp(.42, .26, seg(t, T.bloom, T.rise))) * clamp(c.s / 36));
    if (film && t >= T.bloom + .2) filmText(t);
    result(t);
    if (c.a) {
      if (t < T.hit) { // Schweif beim Eintritt
        var q = g.createLinearGradient(0, c.y - 420, 0, c.y); q.addColorStop(0, ai(0)); q.addColorStop(1, ai(.55));
        g.fillStyle = q; g.beginPath(); g.moveTo(c.x, c.y - 420); g.lineTo(c.x + c.s * .46, c.y); g.lineTo(c.x - c.s * .46, c.y); g.closePath(); g.fill();
      }
      core(c.x, c.y, c.s, 1, c.rot);
    }
    g.globalAlpha = 1;
    // Lichtschein an den Rändern ausblenden, damit auf der Seite keine Kante sichtbar ist
    if (!film) {
      g.globalCompositeOperation = 'destination-in';
      for (i = 0; i < 2; i++) {
        var m = i ? g.createLinearGradient(0, -L.h / 2, 0, L.h / 2) : g.createLinearGradient(-L.w / 2, 0, L.w / 2, 0);
        m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(.04, '#000'); m.addColorStop(.96, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = m; g.fillRect(-2000, -2000, 4000, 4000);
      }
    }
    if (opt.background) {
      g.globalCompositeOperation = 'destination-over'; g.fillStyle = opt.background; g.fillRect(-2000, -2000, 4000, 4000);
    }
    g.globalCompositeOperation = 'source-over';
  }

  // ---------- Abspielen ----------
  var raf = 0, last = 0, time = opt.startAt || 0, visible = true, dead = false, paused = false, io, ro;
  var still = !opt.manual && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function size() {
    var r = canvas.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (w && h && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; }
    render(still ? 12 : time);
  }
  function tick(now) {
    raf = 0; if (dead || paused || !visible || still) return;
    time += Math.min((now - last) / 1000, .1); last = now; render(time); raf = requestAnimationFrame(tick);
  }
  function play() { if (!raf && !dead && !paused && !still) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  if (!opt.manual) {
    ro = new ResizeObserver(size); ro.observe(canvas); size();
    io = new IntersectionObserver(function (e) { visible = e[e.length - 1].isIntersecting; if (visible) play(); }); io.observe(canvas);
    if (document.fonts) Promise.all([['700', FD], ['500', FB], ['600', FB]].map(function (f) { return document.fonts.load(f[0] + ' 40px ' + f[1]); }))
      .then(function () { if (!dead) render(still ? 12 : time); }, function () {});
    play();
  }
  return {
    duration: L.dur, width: L.w, height: L.h, render: render,
    setPaused: function (p) { paused = p; if (!p && visible) play(); },
    destroy: function () { dead = true; cancelAnimationFrame(raf); if (ro) ro.disconnect(); if (io) io.disconnect(); }
  };
}
