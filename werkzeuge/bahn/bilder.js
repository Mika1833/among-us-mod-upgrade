// Zeichnet die Bahn-Bilder nach tor-bugfix/bugfix/quellcode/bahn. Aufruf: node werkzeuge/bahn/bilder.js [Übersicht.png]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const Z = path.join(__dirname, '../../tor-bugfix/bugfix/quellcode/bahn/');
const ROT = '#e2001a', DUNKEL = '#1d2229', S = `stroke="${DUNKEL}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"`;
const T = (x, y, g, t, f = DUNKEL, r = '') => `<text x="${x}" y="${y}" font-size="${g}" fill="${f}" text-anchor="middle" font-family="Liberation Sans,Arial,sans-serif" font-weight="bold" ${r}>${t}</text>`;
const reihe = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
// Dampflok mit Schaffner im Führerstand, vier Bilder: Räder drehen, Stange geht mit, Dampf zieht nach hinten
const rad = (x, y, r, w) => `<g transform="rotate(${w} ${x} ${y})"><circle cx="${x}" cy="${y}" r="${r}" fill="${ROT}" ${S}/>${reihe(4, i => `<path d="M${x - r + 5} ${y}H${x + r - 5}" stroke="${DUNKEL}" stroke-width="4" transform="rotate(${i * 45} ${x} ${y})"/>`)}<circle cx="${x}" cy="${y}" r="6" fill="${DUNKEL}"/></g>`;
const wolke = (x, y, r, o) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity="${o}" stroke="#9aa7b4" stroke-opacity="${o}" stroke-width="4"/>`;
const lok = b => {
  const w = b * 90, bg = w * Math.PI / 180, sx = Math.cos(bg) * 17, sy = Math.sin(bg) * 17, v = b * 12, hub = b % 2 ? -4 : 0;
  return `${wolke(318 - v, 44 - v / 3, 14 + b, 1)}${wolke(270 - v, 28 - v / 4, 19 + b, .85)}${wolke(212 - v, 22, 22 + b, .6 - b * .08)}
<rect x="22" y="196" width="350" height="16" rx="5" fill="#3b4550" ${S}/>
<rect x="150" y="112" width="212" height="78" rx="20" fill="#2b3f36" ${S}/><path d="M200 114V188M262 114V188" stroke="#e8b93c" stroke-width="7"/>
<path d="M306 112V74H298V60H346V74H338V112Z" fill="${DUNKEL}" ${S}/><path d="M218 112Q218 88 238 88T258 112Z" fill="#e8b93c" ${S}/><circle cx="366" cy="134" r="12" fill="#fff3b0" ${S}/>
<rect x="34" y="78" width="122" height="118" rx="6" fill="${ROT}" ${S}/><rect x="54" y="94" width="80" height="58" rx="6" fill="#bfe3f5" ${S}/>
<g transform="translate(0 ${hub})"><path d="M66 152V122Q66 98 92 98T118 122V152Z" fill="#2f5fd0" ${S} stroke-width="6"/><rect x="88" y="112" width="36" height="20" rx="10" fill="#cfeefa" ${S} stroke-width="5"/><path d="M62 104Q64 82 92 82T122 104Z" fill="#1b2a52" ${S} stroke-width="6"/><path d="M62 104H132" stroke="${ROT}" stroke-width="7" stroke-linecap="round"/></g>
<path d="M54 152H134" ${S}/><path d="M24 80Q26 62 46 62H146Q166 62 168 80Z" fill="${DUNKEL}" ${S}/><path d="M368 212L392 236H352V212Z" fill="#e8b93c" ${S}/>
${rad(84, 216, 30, w)}${rad(180, 216, 30, w)}${rad(262, 216, 30, w)}${rad(326, 226, 20, w * 1.5)}
<path d="M${84 + sx} ${216 + sy}H${262 + sx}" stroke="#cfd6dd" stroke-width="10" stroke-linecap="round"/><circle cx="${84 + sx}" cy="${216 + sy}" r="6" fill="${DUNKEL}"/><circle cx="${180 + sx}" cy="${216 + sy}" r="6" fill="${DUNKEL}"/><circle cx="${262 + sx}" cy="${216 + sy}" r="6" fill="${DUNKEL}"/>`;
};
const plakette = (f, t) => `<circle cx="100" cy="100" r="92" fill="${f}" ${S}/>${reihe(12, i => T(100, 38, 20, i || 12, DUNKEL, `transform="rotate(${i * 30} 100 100)"`))}<circle cx="100" cy="100" r="56" fill="#fff" ${S} stroke-width="5"/>${T(100, 105, 38, 'HU')}${T(100, 128, 17, t)}`;
const bilder = {
  // Das Gitter bleibt zu sehen, damit jeder den Schacht als Schacht erkennt.
  lueftung_defekt: [330, 220, `<rect x="10" y="14" width="310" height="192" rx="26" fill="#8d99a6" ${S}/><rect x="34" y="36" width="262" height="148" rx="12" fill="#2a313a" ${S}/>${reihe(5, i => `<rect x="42" y="${45 + i * 28}" width="246" height="15" rx="6" fill="#66727f"/>`)}${[[24, 28], [306, 28], [24, 192], [306, 192]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${DUNKEL}"/>`).join('')}<g transform="rotate(-6 165 110)"><rect x="62" y="66" width="206" height="88" rx="8" fill="#ffd21f" ${S}/>${T(165, 104, 36, 'LÜFTUNG')}${T(165, 142, 38, 'DEFEKT', ROT)}<rect x="40" y="58" width="50" height="19" fill="#eef1dcdd" transform="rotate(-32 65 67)"/><rect x="240" y="58" width="50" height="19" fill="#eef1dcdd" transform="rotate(32 265 67)"/></g>`],
  notbremse: [300, 300, `<rect x="12" y="12" width="276" height="276" rx="34" fill="${ROT}" ${S}/><rect x="36" y="76" width="228" height="188" rx="16" fill="#fff" ${S}/>${T(150, 58, 36, 'NOTBREMSE', '#fff')}<path d="M150 88V136" ${S} stroke-width="16"/><path d="M84 142H216L196 206H104Z" fill="${ROT}" ${S}/><path d="M118 166H182L176 186H124Z" fill="#fff" ${S}/>${T(150, 245, 24, 'nur bei Gefahr')}`],
  ice_fenster: [420, 230, `<rect x="8" y="8" width="404" height="214" rx="46" fill="#dfe4e9" ${S}/><clipPath id="c"><rect x="32" y="30" width="356" height="154" rx="30"/></clipPath><g clip-path="url(#c)"><rect width="420" height="230" fill="#8fd0f2"/><circle cx="322" cy="66" r="19" fill="#fff3b0"/><path d="M0 130Q90 78 180 122T420 104V230H0Z" fill="#6fb36b"/><path d="M0 158Q130 126 260 152T420 144V230H0Z" fill="#4c9152"/><path d="M96 184V88M66 102H126" stroke="#54606c" stroke-width="6"/><path d="M0 100Q200 116 420 96" stroke="#54606c" stroke-width="3" fill="none"/><path d="M70 20L10 190H60L120 20ZM150 20L90 190H108L168 20Z" fill="#ffffff55"/></g><rect x="32" y="30" width="356" height="154" rx="30" fill="none" ${S}/><path d="M34 204H386" stroke="${ROT}" stroke-width="10" stroke-linecap="round"/>`],
  wifionice_bg: [800, 600, `<rect x="8" y="8" width="784" height="584" rx="30" fill="#eef2f6" ${S}/><path d="M12 104V38Q12 12 38 12H762Q788 12 788 38V104Z" fill="${ROT}"/>${T(330, 76, 50, 'WIFIonICE', '#fff')}<g fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"><path d="M642 52Q680 22 718 52M656 68Q680 48 704 68"/></g><circle cx="680" cy="84" r="7" fill="#fff"/><path d="M12 512H788V562Q788 588 762 588H38Q12 588 12 562Z" fill="#c9d3dc"/><path d="M30 566H770" stroke="${DUNKEL}" stroke-width="6"/>`],
  handy_ticket: [240, 430, `<rect x="8" y="8" width="224" height="414" rx="34" fill="#2b323b" ${S}/><rect x="24" y="40" width="192" height="342" rx="10" fill="#fff"/><rect x="24" y="40" width="192" height="58" rx="10" fill="${ROT}"/>${T(120, 79, 27, 'Handy-Ticket', '#fff')}<g fill="${DUNKEL}">${reihe(169, i => { const x = i % 13, y = i / 13 | 0, e = (a, b) => { const m = Math.max(Math.abs(x - a), Math.abs(y - b)); return m == 3 || m <= 1 ? 1 : m == 2 || m == 4 ? 0 : -1; }; let v = -1; for (const [a, b] of [[3, 3], [9, 3], [3, 9]]) { const k = e(a, b); if (k >= 0 && v < 1) v = k; } if (v < 0) v = (x * 7 + y * 11 + x * y * 3) % 5 < 2 ? 1 : 0; return v ? `<rect x="${48 + x * 11}" y="${116 + y * 11}" width="11.3" height="11.3"/>` : ''; })}</g>${T(120, 298, 21, 'Mira HQ')}${T(120, 324, 21, '2. Klasse')}${T(120, 362, 20, '+ 45 Min.', ROT)}<circle cx="120" cy="402" r="9" fill="#66727f"/><rect x="92" y="21" width="56" height="8" rx="4" fill="#66727f"/>`],
  db_scanner: [330, 430, `<path d="M112 300H218V404Q218 420 202 420H128Q112 420 112 404Z" fill="#3b4550" ${S}/><rect x="12" y="12" width="306" height="310" rx="34" fill="#55616e" ${S}/><rect x="40" y="72" width="250" height="222" rx="16" fill="#131a22" ${S}/>${T(165, 54, 30, 'TICKET-SCAN', '#fff')}<g fill="none" stroke="#7fe3a0" stroke-width="9" stroke-linecap="round"><path d="M66 128V98H96M234 98H264V128M264 238V268H234M96 268H66V238"/></g><path d="M62 183H268" stroke="#ff4b4b" stroke-width="6"/>`],
  db_tafel: [800, 600, `<rect x="8" y="8" width="784" height="584" rx="30" fill="#14306b" ${S}/><path d="M12 84V38Q12 12 38 12H762Q788 12 788 38V84Z" fill="${ROT}"/><path d="M12 84H788" stroke="#fff" stroke-width="8"/><rect x="24" y="100" width="752" height="476" rx="16" fill="none" stroke="#3b5ea8" stroke-width="4"/>`],
  tuev_rot: [200, 200, plakette('#e5342b', 'FÄLLIG')],
  tuev_gruen: [200, 200, plakette('#35b04a', 'GEPRÜFT')],
  ...Object.fromEntries([0, 1, 2, 3].map(b => [`lok_${b}`, [404, 274, `<g transform="translate(0 18)">${lok(b)}</g>`]])),
  // Bahnsteiganzeige: oben Zug und Ziel, unten der Lauftext
  db_anzeige: [1240, 230, `<path d="M250 4V26M990 4V26" stroke="#54606c" stroke-width="16"/><rect x="8" y="22" width="1224" height="200" rx="14" fill="#8d99a6" ${S}/><rect x="26" y="40" width="1188" height="92" rx="5" fill="#14306b"/><rect x="26" y="140" width="1188" height="64" rx="5" fill="#0c0f13"/>`],
  // Weiß, damit der Code es einfärben kann
  db_feld: [640, 100, `<rect x="6" y="6" width="628" height="88" rx="22" fill="#fff" stroke="#9aa4ae" stroke-width="6"/>`],
};
(async () => {
  const b = await chromium.launch(), s = await b.newPage();
  const svg = ([w, h, i]) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${i}</svg>`;
  for (const [n, d] of Object.entries(bilder)) {
    await s.setViewportSize({ width: d[0], height: d[1] });
    await s.setContent(`<body style="margin:0">${svg(d)}</body>`);
    await s.screenshot({ path: `${Z}${n}.png`, omitBackground: true });
  }
  if (process.argv[2]) {
    await s.setViewportSize({ width: 1240, height: 860 });
    const bild = (n, w) => `<figure style="margin:0;text-align:center"><img width="${w}" src="data:image/png;base64,${fs.readFileSync(`${Z}${n}.png`, 'base64')}"><figcaption>${n}</figcaption></figure>`;
    await s.setContent(`<body style="margin:20px;background:#7f8b97;font:18px sans-serif;display:flex;flex-wrap:wrap;gap:22px;align-items:end">${bild('lueftung_defekt', 300)}${bild('wifionice_bg', 330)}${bild('db_anzeige', 780)}${[0, 1, 2, 3].map(b => bild('lok_' + b, 270)).join('')}</body>`);
    await s.screenshot({ path: process.argv[2] });
  }
  await b.close();
})();
