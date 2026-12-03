// Designer: Swiss. White page, one red, a heavy tight grotesque, giant project numerals,
// a thick rule across every page and strict flush-left columns.

const RED = '#e1251b';
const INK = '#101010';

export default {
  id: 'designer',
  label: 'Designer',
  mood: 'Swiss grid: heavy grotesque, giant numerals, one red, a thick rule on every page.',
  fonts: ['Hanken+Grotesk:ital,wght@0,300;0,400;0,500;0,600;0,800;0,900'],
  css: `
.theme-designer{--bg:#fff;--fg:${INK};--mute:#58585a;--line:#d0d0d0;--accent:${RED};--accent-ink:#fff;--panel:#f1f1f0;--shade:#ececea;
  --display:"Hanken Grotesk","Helvetica Neue",Helvetica,Arial,"Noto Sans Arabic","Noto Sans JP",sans-serif;--body:"Hanken Grotesk","Helvetica Neue",Helvetica,Arial,"Noto Sans Arabic","Noto Sans JP",sans-serif;
  --label:"Hanken Grotesk","Helvetica Neue",Helvetica,Arial,sans-serif;--dw:800;--dstyle:normal;--dcase:none;--dtrack:-.035em;--dlead:.94;--lcase:uppercase;--ltrack:.1em;--qstyle:normal;
  --r:0px;--mat:0px;--frame:0 solid transparent}
.theme-designer.pg{border-top:calc(var(--u) * 4) solid ${INK}}
.theme-designer .folio{font-weight:600}
.theme-designer .lbl,.theme-designer .folio,.theme-designer .cv-role,.theme-designer .cv-loc,.theme-designer .pj-meta span{font-weight:600}
.theme-designer .pj-head{display:flex;flex-direction:column}
.theme-designer .pj-num{order:-1;font-size:5.6em;font-weight:900;line-height:.82;letter-spacing:-.05em;color:${RED};margin-bottom:.1em}
.theme-designer .pj-title{font-size:2.1em;margin-top:.1em}
.theme-designer .pj-sum{font-weight:500;font-size:1.2em;line-height:1.3}
.theme-designer .pj-quote{font-style:normal;font-weight:600;border-inline-start:.28em solid ${RED}}
.theme-designer .pj-pao dt{color:${RED};font-weight:800}
.theme-designer .lay-split .pj-num,.theme-designer.lay-split .pj-num{font-size:8em}
.theme-designer.cover{border-top:0;background:${RED};--fg:#fff;--mute:#ffd9d6;--accent:#fff;--line:#f7a29c}
.theme-designer.cover::before{content:"";position:absolute;inset-inline-start:0;top:0;width:calc(var(--u) * 82);height:100%;background:#fff}
.theme-designer.cover .cv-text{position:relative;z-index:1;color:${INK};--mute:#58585a;--accent:${RED};max-width:calc(var(--u) * 100);justify-content:space-between}
.theme-designer.cover .cv-name{font-size:5em;font-weight:900;margin-top:0;letter-spacing:-.05em;hyphens:auto}
.theme-designer.cover .cv-role{font-weight:800;order:-1}
.theme-designer.cover .cv-tag{font-weight:500;font-size:1.15em}
.theme-designer.cover .cv-kind{order:-2}
.theme-designer.cover .cv-fig{flex-basis:50%;position:relative;z-index:1}
.theme-designer .ab-bio{font-weight:700;font-size:1.9em;letter-spacing:-.02em;line-height:1.15}
.theme-designer .tq blockquote{font-weight:700;letter-spacing:-.02em}
.theme-designer.end{background:${INK};--fg:#fff;--mute:#a9a9a9;--line:#444;--accent:${RED}}
.theme-designer .end-name{font-weight:900;font-size:5.2em;letter-spacing:-.05em}
.theme-designer .aw b{color:${RED}}
.theme-designer.site .s-top{background:#fff;backdrop-filter:none;border-bottom:.35em solid ${INK}}
.theme-designer.site .s-brand{font-weight:900;letter-spacing:-.03em}
.theme-designer.site .s-name{font-weight:900;letter-spacing:-.055em;font-size:clamp(3rem,11vw,9rem)}
.theme-designer.site .s-role{font-weight:800;color:${RED}}
.theme-designer.site .s-num{display:block;font-size:clamp(3.4rem,9vw,7.4rem);font-weight:900;line-height:.85;letter-spacing:-.05em;color:${RED}}
.theme-designer.site .s-title{font-size:clamp(1.8rem,3.6vw,2.8rem)}
.theme-designer.site .s-proj{border-top:.35em solid ${INK}}
.theme-designer.site .s-quote{font-style:normal;font-weight:600;border-inline-start-color:${RED}}
.theme-designer.site .s-contact{background:${RED};color:#fff;--mute:#ffd9d6;--line:#f7a29c;--accent:#fff}
.theme-designer.site .s-bio{font-weight:700;letter-spacing:-.02em}
`,
};
