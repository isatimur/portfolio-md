// Architect: monochrome drawing-sheet. Light geometric sans in capitals, mono labels,
// hairline frames and rules, numbered like a drawing register. No colour at all.

const INK = '#0f0f0f';

export default {
  id: 'architect',
  label: 'Architect',
  mood: 'Monochrome drawing sheet: light capitals, mono labels, hairline frames.',
  fonts: ['Jost:ital,wght@0,200;0,300;0,400;0,500;1,300', 'IBM+Plex+Mono:wght@400;500'],
  css: `
.theme-architect{--bg:#f4f4f1;--fg:${INK};--mute:#5f5f5b;--line:#bcbcb6;--accent:${INK};--accent-ink:#f4f4f1;--panel:#eaeae6;--shade:#e3e3de;
  --display:"Jost","Futura","Avenir Next","Century Gothic","Noto Sans Arabic","Noto Sans JP",sans-serif;--body:"Jost","Avenir Next","Helvetica Neue","Noto Sans Arabic","Noto Sans JP",sans-serif;
  --label:"IBM Plex Mono","SF Mono",Menlo,Consolas,monospace;--dw:300;--dstyle:normal;--dcase:uppercase;--dtrack:.05em;--dlead:1.02;--lcase:uppercase;--ltrack:.14em;--qstyle:normal;
  --r:0px;--mat:0px;--frame:1px solid ${INK}}
.theme-architect.pg::before{content:"";position:absolute;inset:calc(var(--u) * 6);border:1px solid ${INK};pointer-events:none}
.theme-architect.pg{padding:calc(var(--u) * 14) calc(var(--u) * 17) calc(var(--u) * 19)}
.theme-architect .folio{inset-inline:calc(var(--u) * 17);bottom:calc(var(--u) * 9)}
.theme-architect .pj-head{border-top:2px solid ${INK};padding-top:.8em}
.theme-architect .pj-num::before{content:"No. "}
.theme-architect .pj-title{font-size:2.15em;font-weight:300;letter-spacing:.07em}
.theme-architect .pj-meta li{border-top:1px solid var(--line);padding-top:.35em;margin-top:.35em}
.theme-architect .pj-sum{font-weight:300;font-size:1.12em}
.theme-architect .pj-pao dd{font-weight:300}
.theme-architect .pj-quote{border-inline-start:1px solid ${INK};font-style:normal;font-weight:300}
.theme-architect .fig figcaption{border-top:1px solid var(--line);padding-top:.4em}
.theme-architect.cover .cv-name{font-size:4.5em;font-weight:200;letter-spacing:.09em}
.theme-architect.cover .cv-role{color:${INK};border-top:2px solid ${INK};padding-top:.8em;max-width:22em}
.theme-architect.cover .cv-tag{font-weight:300;border-bottom:1px solid var(--line);padding-bottom:1em}
.theme-architect.cover .cv-kind{position:absolute;top:calc(var(--u) * 11);inset-inline-start:calc(var(--u) * 17)}
.theme-architect.cover .cv-fig{flex-basis:44%}
.theme-architect .ab-bio{font-weight:300;font-size:1.7em;letter-spacing:.01em;text-transform:none}
.theme-architect .end-name{font-weight:200;font-size:3.8em;letter-spacing:.08em}
.theme-architect .tq blockquote{text-transform:none;font-weight:300}
.theme-architect.site .s-name{font-weight:200;letter-spacing:.08em;font-size:clamp(2.4rem,7vw,5.6rem)}
.theme-architect.site .s-title{font-weight:300;letter-spacing:.06em}
.theme-architect.site .s-top{background:var(--bg);backdrop-filter:none}
.theme-architect.site .s-proj{border-top:2px solid ${INK}}
.theme-architect.site .s-num::before{content:"No. "}
.theme-architect.site .s-bio,.theme-architect.site .s-tq blockquote{text-transform:none;font-weight:300}
.theme-architect.site .s-contact{background:${INK};color:#f4f4f1;--line:#555;--mute:#aaa;--accent:#f4f4f1}
`,
};
