// Illustrator: playful. Chunky rounded grotesque, a handwritten caption face,
// sky-blue paper, sticker pills and pictures with a hard offset shadow.

const INK = '#1b1f5c';
const SKY = '#d9efff';
const PINK = '#ff4f7b';
const SUN = '#ffd23a';

export default {
  id: 'illustrator',
  label: 'Illustrator',
  mood: 'Playful: chunky type, sticker labels, hard shadows and a hand-lettered caption.',
  fonts: ['Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800', 'Caveat:wght@500;700'],
  css: `
.theme-illustrator{--bg:${SKY};--fg:${INK};--mute:#454b93;--line:#9cc6ea;--accent:#e0245a;--accent-ink:#fff;--panel:#c4e4fb;--shade:#fff;
  --display:"Bricolage Grotesque","Trebuchet MS","Avenir Next","Noto Sans Arabic","Noto Sans JP",sans-serif;--body:"Bricolage Grotesque","Trebuchet MS","Avenir Next","Noto Sans Arabic","Noto Sans JP",sans-serif;
  --label:"Bricolage Grotesque","Trebuchet MS",sans-serif;--dw:800;--dstyle:normal;--dcase:none;--dtrack:-.025em;--dlead:.98;--lcase:none;--ltrack:.01em;--qstyle:normal;
  --r:.9em;--mat:0px;--frame:.22em solid ${INK}}
.theme-illustrator .fig .im,.theme-illustrator .shot{box-shadow:.45em .45em 0 ${INK}}
.theme-illustrator .fig figcaption,.theme-illustrator .s-fig figcaption{font-family:"Caveat","Bradley Hand",cursive;font-size:1.28em;font-weight:700;color:${INK};margin-top:.7em;letter-spacing:0}
.theme-illustrator .lbl,.theme-illustrator .folio{font-weight:600;font-size:.8em}
.theme-illustrator .pj-num,.theme-illustrator .s-num{display:inline-block;background:${SUN};color:${INK};border:.14em solid ${INK};border-radius:2em;padding:.12em .8em;font-weight:800;transform:rotate(-3deg)}
.theme-illustrator .pj-title{font-size:2.7em}
.theme-illustrator .pj-meta span,.theme-illustrator .s-meta span{color:#e0245a;font-weight:700}
.theme-illustrator .pj-pao dt,.theme-illustrator .s-pao dt{color:#e0245a;font-weight:800}
.theme-illustrator .pj-quote,.theme-illustrator .s-quote{border-inline-start:.3em solid ${PINK};font-style:normal;font-weight:600}
.theme-illustrator.cover::after{content:"";position:absolute;width:calc(var(--u) * 92);height:calc(var(--u) * 92);border-radius:50%;background:${SUN};inset-inline-end:calc(var(--u) * -24);top:calc(var(--u) * -30);border:.3em solid ${INK}}
.theme-illustrator.cover>*{position:relative;z-index:1}
.theme-illustrator.cover .cv-name{font-size:5.6em}
.theme-illustrator.cover .cv-role{display:inline-block;align-self:flex-start;background:${PINK};color:#fff;border:.14em solid ${INK};border-radius:2em;padding:.25em 1em;transform:rotate(-2deg);box-shadow:.25em .25em 0 ${INK};font-weight:700}
.theme-illustrator.cover .cv-kind{align-self:flex-start;background:#fff;border:.12em solid ${INK};border-radius:2em;padding:.2em .9em}
.theme-illustrator .ab-bio{font-weight:600;font-size:1.7em;letter-spacing:-.01em}
.theme-illustrator .tq blockquote{font-weight:700}
.theme-illustrator .aw b{background:${SUN};border:.12em solid ${INK};border-radius:2em;padding:0 .6em;color:${INK};text-align:center;align-self:flex-start}
.theme-illustrator.end{background:${PINK};--fg:#fff;--mute:#ffe3ea;--line:#ff9db6;--accent:#fff}
.theme-illustrator.site .s-top{background:${SKY};backdrop-filter:none;border-bottom:.2em solid ${INK}}
.theme-illustrator.site .s-name{font-size:clamp(2.8rem,9vw,7.6rem)}
.theme-illustrator.site .s-role{display:inline-block;background:${PINK};color:#fff;border:.14em solid ${INK};border-radius:2em;padding:.25em 1em;transform:rotate(-2deg)}
.theme-illustrator.site .s-contact{background:${PINK};color:#fff;--mute:#ffe3ea;--line:#ff9db6}
.theme-illustrator.site .s-proj{border-top:.2em dashed ${INK}}
.theme-illustrator.site .s-h::after{height:.2em;background:${INK};border-radius:1em}
`,
};
