// Craftsperson: warm paper. A soft old-style serif with a wonky italic for names,
// a humanist serif for text, forest green ink, pictures mounted on card like prints.

const PAPER = '#ece3cf';
const INK = '#2a2219';
const GREEN = '#2e5b44';
// A faint paper grain, drawn as SVG noise; no image file needed.
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .27 0 0 0 0 .15 0 0 0 .09 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E\")";

export default {
  id: 'craftsperson',
  label: 'Craftsperson',
  mood: 'Warm paper: soft serif, forest-green ink, pictures mounted on card like prints.',
  fonts: ['Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400;1,9..144,600', 'Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400', 'Karla:wght@500;700'],
  css: `
.theme-craftsperson{--bg:${PAPER};--fg:${INK};--mute:#675a49;--line:#c9ba98;--accent:${GREEN};--accent-ink:#fff;--panel:#e2d7bd;--shade:#faf5e8;
  --display:"Fraunces","Iowan Old Style","Georgia","Noto Naskh Arabic","Noto Serif JP",serif;--body:"Newsreader","Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif;
  --label:"Karla","Gill Sans","Trebuchet MS",sans-serif;--dw:600;--dstyle:normal;--dcase:none;--dtrack:-.01em;--dlead:1.02;--lcase:uppercase;--ltrack:.14em;--qstyle:italic;
  --r:2px;--mat:.55em;--frame:1px solid #d9cba8}
.theme-craftsperson.pg,.theme-craftsperson.site{background-image:${GRAIN};background-color:${PAPER}}
.theme-craftsperson.pg{font-size:calc(var(--u) * 3.65 * var(--scale,1))}
.theme-craftsperson .fig .im,.theme-craftsperson .shot{box-shadow:0 1px 2px rgba(60,40,10,.18),0 6px 14px rgba(60,40,10,.14)}
.theme-craftsperson .fig figcaption,.theme-craftsperson .s-fig figcaption{font-family:var(--body);font-style:italic;font-size:.82em;letter-spacing:0}
.theme-craftsperson .lbl,.theme-craftsperson .folio,.theme-craftsperson .pj-num,.theme-craftsperson .cv-role,.theme-craftsperson .cv-loc{font-weight:700;font-size:.7em}
.theme-craftsperson .pj-title{font-size:2.6em;font-weight:600}
.theme-craftsperson .pj-num::after{content:"";display:block;width:2.4em;height:2px;background:${GREEN};margin-top:.7em}
.theme-craftsperson .pj-sum{font-size:1.18em;line-height:1.4}
.theme-craftsperson .pj-quote{border-inline-start:2px solid ${GREEN}}
.theme-craftsperson.cover .cv-name{font-style:italic;font-weight:600;font-size:5.4em;letter-spacing:-.02em}
.theme-craftsperson.cover .cv-role{color:${GREEN}}
.theme-craftsperson.cover .cv-text{border-inline-start:2px solid ${GREEN};padding-inline-start:calc(var(--u) * 8)}
.theme-craftsperson.cover .cv-tag{font-style:italic;font-size:1.45em}
.theme-craftsperson.cover .cv-fig .im{padding:calc(var(--u) * 1.2)}
.theme-craftsperson .ab-bio{font-weight:400;font-style:italic;font-size:1.95em;letter-spacing:0}
.theme-craftsperson .tq blockquote{font-weight:400}
.theme-craftsperson .aw b{font-family:var(--label)}
.theme-craftsperson .end-name{font-style:italic;font-weight:600}
.theme-craftsperson.end{background-color:#25382e;--bg:#25382e;--fg:#f1e9d6;--mute:#bfb79f;--line:#4d6556;--accent:#e6cf9a}
.theme-craftsperson.site .s-top{background:rgba(236,227,207,.9)}
.theme-craftsperson.site .s-name{font-style:italic;font-weight:600;font-size:clamp(3rem,9vw,7.4rem)}
.theme-craftsperson.site .s-title{font-weight:600}
.theme-craftsperson.site .s-bio{font-weight:400;font-style:italic}
.theme-craftsperson.site .s-contact{background:#25382e;color:#f1e9d6;--mute:#bfb79f;--line:#4d6556;--accent:#e6cf9a}
.theme-craftsperson.site .s-contact .s-h{color:#bfb79f}
`,
};
