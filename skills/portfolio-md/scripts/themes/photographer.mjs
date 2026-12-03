// Photographer: dark gallery. Near-black walls, a light high-contrast serif for names,
// a quiet sans for text, tiny spaced capitals for labels. The pictures carry the page.

export default {
  id: 'photographer',
  label: 'Photographer',
  mood: 'Dark gallery: light serif names, spaced capitals, pictures hung on black.',
  fonts: ['Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400', 'Manrope:wght@300;400;500;600'],
  css: `
.theme-photographer{--bg:#0d0d0e;--fg:#ecebe6;--mute:#9a9992;--line:#2d2d2f;--accent:#d9c7a3;--accent-ink:#0d0d0e;--panel:#161617;--shade:#19191a;
  --display:"Cormorant Garamond","Cormorant","Iowan Old Style","Times New Roman","Noto Naskh Arabic","Noto Serif JP",serif;--body:"Manrope","Helvetica Neue","Noto Sans Arabic","Noto Sans JP",sans-serif;
  --label:"Manrope","Helvetica Neue",sans-serif;--dw:300;--dstyle:normal;--dcase:none;--dtrack:0;--dlead:.98;--lcase:uppercase;--ltrack:.26em;--qstyle:italic;
  --r:0px;--mat:0px;--frame:0 solid transparent}
.theme-photographer.pg{padding:calc(var(--u) * 15) calc(var(--u) * 18) calc(var(--u) * 20)}
.theme-photographer .folio{inset-inline:calc(var(--u) * 18);justify-content:center;gap:2.4em}
.theme-photographer .lbl,.theme-photographer .folio,.theme-photographer .pj-num,.theme-photographer .cv-role,.theme-photographer .cv-loc{font-size:.66em;font-weight:500}
.theme-photographer .pj-num{color:var(--accent)}
.theme-photographer .pj-title{font-weight:300;font-size:2.9em;letter-spacing:-.005em}
.theme-photographer .pj-meta{font-weight:300}
.theme-photographer .pj-meta span,.theme-photographer .pj-pao dt{font-size:.62em;letter-spacing:.24em;color:var(--accent)}
.theme-photographer .pj-sum,.theme-photographer .pj-pao dd{font-weight:300}
.theme-photographer .pj-sum{font-size:1.08em}
.theme-photographer .pj-quote{border:0;padding:0;font-weight:300;font-size:1.25em}
.theme-photographer .fig figcaption{font-weight:400;letter-spacing:.06em;text-align:center;margin-top:.9em}
.theme-photographer.cover{padding:0;gap:0}
.theme-photographer.cover .cv-text{padding:calc(var(--u) * 16) calc(var(--u) * 16) calc(var(--u) * 17) calc(var(--u) * 18);justify-content:flex-end}
.theme-photographer.cover .cv-name{font-weight:300;font-style:italic;font-size:6em;letter-spacing:-.015em}
.theme-photographer.cover .cv-tag{font-weight:300;color:var(--mute);font-size:1.15em}
.theme-photographer.cover .cv-kind{position:absolute;top:calc(var(--u) * 14);inset-inline-start:calc(var(--u) * 18)}
.theme-photographer.cover .cv-fig{flex:0 0 55%}
.theme-photographer.cover .cv-fig .im{border-radius:0}
.theme-photographer .ab-bio{font-weight:300;font-style:italic;font-size:2em}
.theme-photographer .ab-facts li{border-color:var(--line)}
.theme-photographer .tq blockquote{font-weight:300}
.theme-photographer .end-name{font-style:italic;font-weight:300;font-size:5em}
.theme-photographer .aw li,.theme-photographer .ab-facts li,.theme-photographer .end-list li{border-top-color:var(--line)}
.theme-photographer.site .s-top{background:rgba(13,13,14,.86)}
.theme-photographer.site .s-name{font-style:italic;font-weight:300;font-size:clamp(3rem,9vw,7.6rem)}
.theme-photographer.site .s-title{font-weight:300;font-size:clamp(2.2rem,5vw,4.2rem)}
.theme-photographer.site .s-fig figcaption{text-align:center}
.theme-photographer.site .s-proj{border-top-color:var(--line)}
.theme-photographer.site .s-contact{background:#141415}
.theme-photographer.site .s-bio{font-style:italic;font-weight:300}
.theme-photographer.site .s-sum,.theme-photographer.site .s-pao dd{font-weight:300}
`,
};
