// Shared structure CSS. Themes set the variables and add their own decoration:
//   --bg --fg --mute --line --accent --accent-ink --panel --shade
//   --display --body --label           font stacks
//   --dw --dstyle --dcase --dtrack --dlead   display type: weight, style, case, tracking, leading
//   --lcase --ltrack                   label type: case and tracking
//   --r --mat --frame                  image radius, matte, frame
// All print sizes scale with --u (1 mm on A4), so a page keeps its shape on every paper.

export const RESET = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
img{display:block;max-width:100%}
a{color:inherit}
`;

export const DECK_CSS = `
body{background:#c9c9c4;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
.deck{display:flex;flex-direction:column;align-items:center;gap:22px;padding:22px 0;zoom:var(--z,1)}
.pg{--u:min(calc(var(--w) / 297),calc(var(--h) / 210));position:relative;flex:none;width:var(--w);height:var(--h);overflow:clip;background:var(--bg);color:var(--fg);
  font-family:var(--body);font-size:calc(var(--u) * 3.4 * var(--scale,1));line-height:1.45;overflow-wrap:anywhere;
  padding:calc(var(--u) * 13) calc(var(--u) * 15) calc(var(--u) * 18);display:flex;flex-direction:column;gap:calc(var(--u) * 6);
  box-shadow:0 1px 2px rgba(0,0,0,.1),0 12px 30px rgba(0,0,0,.18)}
.pg>*{min-width:0}
.folio{position:absolute;inset-inline:calc(var(--u) * 15);bottom:calc(var(--u) * 7);display:flex;justify-content:space-between;gap:1em;
  font-family:var(--label);font-size:.72em;letter-spacing:var(--ltrack);text-transform:var(--lcase);color:var(--mute)}
.lbl{font-family:var(--label);font-size:.72em;letter-spacing:var(--ltrack);text-transform:var(--lcase);color:var(--mute)}

/* figures */
.fig{margin:0;display:flex;flex-direction:column;min-width:0;min-height:0;flex:1 1 0}
.fig .im{position:relative;flex:1 1 0;min-height:0;background:var(--shade);border-radius:var(--r);border:var(--frame);overflow:hidden}
.fig img{position:absolute;inset:var(--mat);width:calc(100% - var(--mat) * 2);height:calc(100% - var(--mat) * 2);object-fit:cover;border-radius:calc(var(--r) * .6)}
.fig figcaption{flex:none;margin-top:.6em;font-family:var(--label);font-size:.7em;line-height:1.35;color:var(--mute)}

/* cover */
.cover{flex-direction:row;gap:calc(var(--u) * 12);align-items:stretch}
.cv-text{flex:1 1 0;display:flex;flex-direction:column;justify-content:flex-end;gap:calc(var(--u) * 4)}
.cv-name{font-family:var(--display);font-weight:var(--dw);font-style:var(--dstyle);text-transform:var(--dcase);letter-spacing:var(--dtrack);line-height:var(--dlead);font-size:5.4em;text-wrap:balance}
.cv-role{font-family:var(--label);text-transform:var(--lcase);letter-spacing:var(--ltrack);font-size:.95em;color:var(--accent)}
.cv-tag{font-size:1.35em;line-height:1.35;max-width:26em}
.cv-loc{font-family:var(--label);font-size:.8em;color:var(--mute);letter-spacing:var(--ltrack);text-transform:var(--lcase)}
.cv-fig{flex:0 0 46%}

/* projects */
.pj-num{font-family:var(--label);font-size:.8em;letter-spacing:var(--ltrack);text-transform:var(--lcase);color:var(--accent)}
.pj-title{font-family:var(--display);font-weight:var(--dw);font-style:var(--dstyle);text-transform:var(--dcase);letter-spacing:var(--dtrack);line-height:var(--dlead);font-size:2.55em;margin-top:.12em;text-wrap:balance}
.pj-meta{list-style:none;margin-top:.9em;font-size:.84em;line-height:1.5}
.pj-meta li{display:flex;gap:.7em}
.pj-meta span{flex:none;min-width:4.6em;font-family:var(--label);font-size:.82em;letter-spacing:.08em;text-transform:uppercase;color:var(--mute);padding-top:.1em}
.pj-sum{font-size:1.1em;line-height:1.42}
.pj-pao dt{font-family:var(--label);font-size:.72em;letter-spacing:.1em;text-transform:uppercase;color:var(--accent)}
.pj-pao dd{margin-bottom:.65em;font-size:.92em;line-height:1.42}
.pj-pao div:last-child dd{margin-bottom:0}
.pj-quote{margin-top:.9em;padding-inline-start:.9em;border-inline-start:.18em solid var(--accent);font-family:var(--display);font-style:italic;font-size:1.04em;line-height:1.35}
.pj-quote cite{display:block;margin-top:.45em;font-style:normal;font-family:var(--body);font-size:.76em;color:var(--mute)}
.proj .pj-text{flex:none;display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:calc(var(--u) * 9);align-items:start}
.pj-media{flex:1 1 0;min-height:calc(var(--u) * 30);min-width:0;display:flex;gap:calc(var(--u) * 4)}
.pj-media>*{min-width:0;min-height:0}
.lay-hero .pj-media{order:-1}
.lay-two-up .fig{flex:var(--a) 1 0}
.lay-grid .pj-media,.cont .pj-media{display:grid;gap:calc(var(--u) * 4)}
.sh-s1{grid-template-columns:1fr}
.sh-s2{grid-template-columns:1fr 1fr}
.sh-r3{grid-template-columns:repeat(3,1fr)}
.sh-r4{grid-template-columns:repeat(4,1fr)}
.sh-f3{grid-template-columns:2fr 1fr;grid-template-rows:1fr 1fr}
.sh-f3 .fig:first-child{grid-row:1 / 3}
.sh-s4{grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr}
.sh-g5{grid-template-columns:repeat(6,1fr);grid-template-rows:1fr 1fr}
.sh-g5 .fig{grid-column:span 2}
.sh-g5 .fig:nth-child(n+4){grid-column:span 3}
.sh-g6{grid-template-columns:repeat(3,1fr);grid-template-rows:1fr 1fr}
.lay-split{flex-direction:row;gap:calc(var(--u) * 12)}
.lay-split .pj-text{display:block;flex:0 0 37%;min-height:0;overflow:hidden}
.lay-split .pj-text>*+*{margin-top:1.1em}
.lay-split .pj-meta{margin-top:.9em}
.lay-split .pj-media{min-height:0}
.cont{padding-top:calc(var(--u) * 16)}
.cont-lbl{position:absolute;top:calc(var(--u) * 8);inset-inline:calc(var(--u) * 15);display:flex;justify-content:space-between}
.lay-quote{flex-direction:row;gap:calc(var(--u) * 14);align-items:stretch}
.lay-quote .q-side{flex:0 0 32%;display:flex;flex-direction:column;gap:1.1em;min-height:0;overflow:hidden}
.lay-quote .q-main{flex:1 1 0;min-width:0;display:flex;flex-direction:column;justify-content:center;gap:calc(var(--u) * 6)}
.q-big{font-family:var(--display);font-weight:var(--dw);font-style:var(--qstyle,var(--dstyle));line-height:1.12;letter-spacing:var(--dtrack);font-size:2.6em;text-wrap:balance}
.q-by{font-family:var(--label);font-size:.8em;letter-spacing:var(--ltrack);text-transform:var(--lcase);color:var(--mute)}
.q-pao{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:calc(var(--u) * 8)}
.q-fig{flex:0 0 34%}

/* about, kind words, awards, contact */
.pg-head{display:flex;justify-content:space-between;align-items:baseline;gap:1em}
.about{flex-direction:row;gap:calc(var(--u) * 16)}
.ab-main{flex:1 1 0;display:flex;flex-direction:column;justify-content:center;gap:1em}
.ab-bio{font-family:var(--display);font-weight:var(--dw);font-style:var(--dstyle);line-height:1.25;font-size:1.85em;letter-spacing:var(--dtrack)}
.ab-bio p+p{margin-top:.7em}
.ab-facts{flex:0 0 28%;list-style:none;align-self:flex-end;font-size:.95em}
.ab-facts li{padding:.7em 0;border-top:1px solid var(--line)}
.ab-facts span{display:block;font-family:var(--label);font-size:.74em;letter-spacing:.1em;text-transform:uppercase;color:var(--mute)}
.kind{justify-content:center}
.tq-row{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:calc(var(--u) * 12);margin-top:calc(var(--u) * 4)}
.tq{display:flex;flex-direction:column;gap:1em}
.tq blockquote{font-family:var(--display);font-style:var(--qstyle,var(--dstyle));font-weight:var(--dw);font-size:1.55em;line-height:1.28}
.tq-solo blockquote{font-size:2.6em;line-height:1.14}
.tq cite{font-style:normal;font-family:var(--label);font-size:.8em;letter-spacing:var(--ltrack);text-transform:var(--lcase);color:var(--mute)}
.aw{list-style:none;margin-top:calc(var(--u) * 2);columns:2;column-gap:calc(var(--u) * 14);font-size:1.02em}
.aw li{break-inside:avoid;display:flex;gap:1em;padding:.7em 0;border-top:1px solid var(--line)}
.aw b{flex:none;min-width:3.4em;font-family:var(--label);font-weight:600;color:var(--accent)}
.aw span{display:block;color:var(--mute);font-size:.88em}
.end{justify-content:flex-end}
.end-name{font-family:var(--display);font-weight:var(--dw);font-style:var(--dstyle);text-transform:var(--dcase);letter-spacing:var(--dtrack);line-height:var(--dlead);font-size:4.4em;text-wrap:balance}
.end-list{list-style:none;display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:calc(var(--u) * 10);font-size:1.1em;margin-top:calc(var(--u) * 6)}
.end-list li{border-top:1px solid var(--line);padding-top:.7em}
.end-list span{display:block;font-family:var(--label);font-size:.7em;letter-spacing:.1em;text-transform:uppercase;color:var(--mute);margin-bottom:.2em}

/* contact sheet */
.sheet-pg{gap:calc(var(--u) * 5)}
.sh-top{display:flex;justify-content:space-between;align-items:baseline;gap:1em;padding-bottom:.8em;border-bottom:1px solid var(--line)}
.sh-title{font-family:var(--display);font-weight:var(--dw);font-style:var(--dstyle);text-transform:var(--dcase);letter-spacing:var(--dtrack);font-size:1.6em;line-height:1.1}
.sh-grid{flex:1 1 0;min-height:0;display:grid;grid-template-columns:repeat(5,1fr);grid-template-rows:repeat(3,1fr);gap:calc(var(--u) * 4) calc(var(--u) * 4)}
.sh-cell{display:flex;flex-direction:column;min-width:0;min-height:0}
.sh-cell .im{position:relative;flex:1 1 0;min-height:0;background:var(--shade);border:var(--frame);border-radius:var(--r)}
.sh-cell img{position:absolute;inset:calc(var(--u) * .8);width:calc(100% - var(--u) * 1.6);height:calc(100% - var(--u) * 1.6);object-fit:contain}
.sh-cell p{flex:none;margin-top:.45em;font-size:.68em;line-height:1.3;color:var(--mute);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.sh-cell b{font-family:var(--label);font-weight:600;color:var(--fg);margin-inline-end:.5em}

/* preview */
.pv-row{display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-start;gap:28px;padding:24px 16px}
.pv-col{display:flex;flex-direction:column;align-items:center;gap:14px}
.pv-col .pg{zoom:.34}
.pv-cap{font:600 15px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#1d1d1b;text-align:center}
.pv-cap span{display:block;font-weight:400;font-size:13px;color:#55554f;max-width:360px}

@media print{
  html,body{width:var(--w);background:none}
  .deck{display:block;padding:0;gap:0;zoom:1!important}
  .pg{box-shadow:none;break-after:page;page-break-after:always;break-inside:avoid}
  .pg:last-child{break-after:auto;page-break-after:auto}
}
`;

// Fits text to its page: shrink the type in small steps until nothing overflows.
// Sets data-fit on <html> for the print check. Also scales the screen view to the window.
export const DECK_SCRIPT = `(function(){function fit(){var bad=0,min=1;document.querySelectorAll('.pg').forEach(function(p){var s=1;p.style.setProperty('--scale','1');function over(){if(p.scrollHeight>p.clientHeight+1)return true;var f=p.querySelectorAll('.pj-text,.q-side,.q-main,.ab-main,.tq');for(var i=0;i<f.length;i++)if(f[i].scrollHeight>f[i].clientHeight+1)return true;return false}
while(over()&&s>0.5){s=Math.round((s-0.03)*100)/100;p.style.setProperty('--scale',String(s))}
p.setAttribute('data-scale',String(s));if(over())bad++;if(s<min)min=s});
document.documentElement.setAttribute('data-min-scale',String(min));document.documentElement.setAttribute('data-fit',bad?'overflow':'ok')}
function zoom(){var d=document.querySelector('.deck');if(!d||!d.hasAttribute('data-zoom'))return;var p=d.querySelector('.pg');if(!p)return;d.style.setProperty('--z','1');var w=p.getBoundingClientRect().width;d.style.setProperty('--z',String(Math.min(1,(window.innerWidth-24)/w)))}
function all(){zoom();fit()}
all();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(all);addEventListener('load',all);addEventListener('resize',zoom);addEventListener('beforeprint',function(){var d=document.querySelector('.deck');if(d)d.style.setProperty('--z','1');fit()});addEventListener('afterprint',zoom)})();`;
