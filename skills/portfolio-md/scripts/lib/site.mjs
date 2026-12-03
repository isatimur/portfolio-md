// The one-page site: one HTML file, images embedded, a keyboard-accessible lightbox in plain JS.
// Every user string goes through esc() or el() before it reaches the markup.

import { esc, el, paras, emailLink, siteLink, phoneText } from './text.mjs';
import { gridShape } from './layout.mjs';
import { pad2 } from './model.mjs';

export const SITE_CSS = `
html{scroll-behavior:smooth}
body.site{background:var(--bg);color:var(--fg);font-family:var(--body);font-size:clamp(16px,1.05vw + 10px,19px);line-height:1.6;overflow-wrap:anywhere}
.site :focus-visible{outline:3px solid var(--accent);outline-offset:3px}
.site .skip{position:absolute;inset-inline-start:12px;top:-60px;background:var(--fg);color:var(--bg);padding:.6em 1em;z-index:30;text-decoration:none}
.site .skip:focus{top:12px}
.s-wrap{width:min(100% - clamp(40px,10vw,128px),1240px);margin-inline:auto}
.s-top{position:sticky;top:0;z-index:10;background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
.s-top .s-wrap{display:flex;align-items:center;justify-content:space-between;gap:1em;min-height:3.6em;flex-wrap:wrap;padding-block:.4em}
.s-brand{font-family:var(--display);font-weight:var(--dw);font-style:var(--dstyle);text-transform:var(--dcase);letter-spacing:var(--dtrack);font-size:1.1em;text-decoration:none}
.s-nav{display:flex;gap:1.4em;list-style:none;flex-wrap:wrap}
.s-nav a{font-family:var(--label);font-size:.76em;letter-spacing:var(--ltrack);text-transform:var(--lcase);text-decoration:none;color:var(--mute)}
.s-nav a:hover{color:var(--fg);text-decoration:underline;text-underline-offset:.3em}
.s-sec{padding-block:clamp(48px,8vw,110px)}
.s-h{font-family:var(--label);font-size:.78em;letter-spacing:var(--ltrack);text-transform:var(--lcase);color:var(--mute);margin-bottom:2em;display:flex;gap:1em;align-items:center}
.s-h::after{content:"";flex:1;height:1px;background:var(--line)}
.s-hero{padding-block:clamp(40px,7vw,96px) clamp(32px,5vw,64px)}
.s-hero .s-wrap{display:grid;grid-template-columns:1.05fr .95fr;gap:clamp(24px,5vw,72px);align-items:end}
.s-hero.no-cover .s-wrap{grid-template-columns:1fr}
.s-role{font-family:var(--label);text-transform:var(--lcase);letter-spacing:var(--ltrack);font-size:.9em;color:var(--accent)}
.s-name{font-family:var(--display);font-weight:var(--dw);font-style:var(--dstyle);text-transform:var(--dcase);letter-spacing:var(--dtrack);line-height:var(--dlead);font-size:clamp(2.7rem,8.4vw,7rem);margin-block:.18em .28em;text-wrap:balance}
.s-tag{font-size:1.3em;line-height:1.4;max-width:30em}
.s-loc{margin-top:1.2em;font-family:var(--label);font-size:.82em;letter-spacing:var(--ltrack);text-transform:var(--lcase);color:var(--mute)}
.s-bio{font-family:var(--display);font-weight:var(--dw);font-style:var(--dstyle);font-size:clamp(1.3rem,2.4vw,2rem);line-height:1.3;max-width:34em;letter-spacing:var(--dtrack)}
.s-bio p+p{margin-top:.8em}

/* figures */
.s-fig{margin:0;min-width:0}
.shot{display:block;width:100%;padding:0;border:var(--frame);border-radius:var(--r);background:var(--shade);cursor:zoom-in;overflow:hidden;position:relative;font:inherit;color:inherit}
.shot img{width:100%;height:100%;display:block;object-fit:cover;padding:var(--mat);border-radius:calc(var(--r) * .6);transition:transform .5s cubic-bezier(.2,.7,.2,1)}
.shot:hover img{transform:scale(1.025)}
.s-fig figcaption{margin-top:.7em;font-family:var(--label);font-size:.78em;line-height:1.4;color:var(--mute)}

/* projects */
.s-proj{padding-block:clamp(36px,6vw,84px);border-top:1px solid var(--line)}
.s-proj:first-of-type{border-top:0;padding-top:0}
.s-ph{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:clamp(20px,4vw,64px);margin-bottom:clamp(24px,3.4vw,44px);align-items:start}
.s-num{font-family:var(--label);font-size:.8em;letter-spacing:var(--ltrack);text-transform:var(--lcase);color:var(--accent)}
.s-title{font-family:var(--display);font-weight:var(--dw);font-style:var(--dstyle);text-transform:var(--dcase);letter-spacing:var(--dtrack);line-height:var(--dlead);font-size:clamp(2rem,4.4vw,3.6rem);text-wrap:balance;margin-top:.1em}
.s-meta{list-style:none;margin-top:1em;font-size:.88em}
.s-meta li{display:flex;gap:.8em}
.s-meta span{flex:none;min-width:4.6em;font-family:var(--label);font-size:.8em;letter-spacing:.08em;text-transform:uppercase;color:var(--mute);padding-top:.12em}
.s-sum{font-size:1.18em;line-height:1.5}
.s-quote{margin-top:1.1em;padding-inline-start:1em;border-inline-start:.2em solid var(--accent);font-family:var(--display);font-style:italic;font-size:1.1em;line-height:1.4}
.s-quote cite{display:block;margin-top:.5em;font-style:normal;font-family:var(--body);font-size:.78em;color:var(--mute)}
.s-pao{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16em),1fr));gap:1.4em 2em;margin-top:1.6em}
.s-pao dt{font-family:var(--label);font-size:.72em;letter-spacing:.1em;text-transform:uppercase;color:var(--accent);margin-bottom:.3em}
.s-pao dd{font-size:.95em}
.s-gal{display:grid;gap:clamp(10px,1.6vw,22px)}
.lay-hero .s-gal .shot{aspect-ratio:var(--a)}
.lay-two-up .s-gal{grid-template-columns:var(--cols)}
.lay-two-up .s-gal .shot{aspect-ratio:var(--a)}
.lay-split .s-body{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:clamp(20px,4vw,64px);align-items:start}
.lay-split .s-ph{display:block;margin:0}
.lay-split .s-gal .shot{aspect-ratio:var(--a);max-height:86vh}
.lay-split .s-gal .shot img{object-fit:contain}
.s-gal .shot{aspect-ratio:4/3}
.sh-r3 .shot,.sh-r4 .shot{aspect-ratio:3/4}
.sh-s2{grid-template-columns:1fr 1fr}
.sh-r3{grid-template-columns:repeat(3,1fr)}
.sh-r4{grid-template-columns:repeat(4,1fr)}
.sh-f3{grid-template-columns:2fr 1fr;grid-template-rows:auto auto}
.sh-f3 .s-fig:first-child{grid-row:1 / 3}
.sh-f3 .s-fig:first-child .shot{aspect-ratio:auto;height:100%;min-height:20em}
.sh-s4{grid-template-columns:1fr 1fr}
.sh-g5,.sh-g6{grid-template-columns:repeat(6,1fr)}
.sh-g5 .s-fig,.sh-g6 .s-fig{grid-column:span 2}
.sh-g5 .s-fig:nth-child(n+4){grid-column:span 3}
.lay-quote .s-qbig{font-family:var(--display);font-weight:var(--dw);font-style:var(--qstyle,var(--dstyle));font-size:clamp(1.7rem,3.8vw,3.2rem);line-height:1.15;letter-spacing:var(--dtrack);text-wrap:balance;max-width:24em}
.lay-quote .s-by{margin-top:1em;font-family:var(--label);font-size:.8em;letter-spacing:var(--ltrack);text-transform:var(--lcase);color:var(--mute)}
.lay-quote .s-ph{display:block}
.lay-quote .s-gal{margin-top:2em;max-width:34em}

/* kind words, awards, contact */
.s-tqs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,18em),1fr));gap:clamp(24px,4vw,56px)}
.s-tq blockquote{font-family:var(--display);font-weight:var(--dw);font-style:var(--qstyle,var(--dstyle));font-size:clamp(1.3rem,2.2vw,1.9rem);line-height:1.3}
.s-tq cite{display:block;margin-top:1em;font-style:normal;font-family:var(--label);font-size:.8em;letter-spacing:var(--ltrack);text-transform:var(--lcase);color:var(--mute)}
.s-aw{list-style:none;columns:2 20em;column-gap:3em}
.s-aw li{break-inside:avoid;display:flex;gap:1.2em;padding:.9em 0;border-top:1px solid var(--line)}
.s-aw b{flex:none;min-width:3.6em;font-family:var(--label);color:var(--accent)}
.s-aw span{display:block;color:var(--mute);font-size:.88em}
.s-contact{background:var(--panel)}
.s-cname{font-family:var(--display);font-weight:var(--dw);font-style:var(--dstyle);text-transform:var(--dcase);letter-spacing:var(--dtrack);line-height:var(--dlead);font-size:clamp(2.2rem,6vw,4.8rem);text-wrap:balance}
.s-clist{list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14em),1fr));gap:1.5em 2em;margin-top:2em;font-size:1.1em}
.s-clist li{border-top:1px solid var(--line);padding-top:.8em}
.s-clist span{display:block;font-family:var(--label);font-size:.7em;letter-spacing:.1em;text-transform:uppercase;color:var(--mute);margin-bottom:.2em}
.s-foot{padding-block:2.4em;border-top:1px solid var(--line);font-family:var(--label);font-size:.76em;letter-spacing:var(--ltrack);text-transform:var(--lcase);color:var(--mute)}
.s-foot .s-wrap{display:flex;justify-content:space-between;gap:1em;flex-wrap:wrap}

/* lightbox */
dialog.lb{border:0;padding:0;background:transparent;max-width:none;max-height:none;width:100vw;height:100vh;height:100dvh;color:#f4f4f1}
dialog.lb::backdrop{background:rgba(8,8,9,.92)}
.lb-in{position:relative;display:grid;grid-template-rows:1fr auto;width:100%;height:100%;padding:clamp(12px,3vw,40px);gap:1em}
.lb-stage{display:flex;align-items:center;justify-content:center;min-height:0}
.lb-stage img{max-width:100%;max-height:100%;object-fit:contain;border-radius:2px;background:#fff}
.lb-cap{display:flex;justify-content:space-between;gap:1.2em;font:14px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;max-width:1000px;margin-inline:auto;width:100%;align-items:baseline}
.lb-cap output{flex:none;opacity:.7;font-variant-numeric:tabular-nums}
.lb button{position:absolute;z-index:2;display:grid;place-items:center;width:48px;height:48px;border:1px solid rgba(255,255,255,.35);border-radius:50%;background:rgba(20,20,22,.75);color:#fff;font:26px/1 system-ui,sans-serif;cursor:pointer}
.lb button:hover{background:#fff;color:#111}
.lb button:focus-visible{outline:3px solid #fff;outline-offset:3px}
.lb-x{top:clamp(10px,2vw,24px);inset-inline-end:clamp(10px,2vw,24px)}
.lb-p{top:50%;inset-inline-start:clamp(8px,2vw,24px);transform:translateY(-50%)}
.lb-n{top:50%;inset-inline-end:clamp(8px,2vw,24px);transform:translateY(-50%)}
.lb[data-single] .lb-p,.lb[data-single] .lb-n{display:none}

@media (max-width:760px){
  .s-hero .s-wrap,.s-ph,.lay-split .s-body{grid-template-columns:minmax(0,1fr)}
  .lay-two-up .s-gal{grid-template-columns:1fr}
  .sh-r3,.sh-r4,.sh-f3,.sh-g5,.sh-g6{grid-template-columns:1fr 1fr}
  .sh-f3 .s-fig:first-child,.sh-g5 .s-fig:first-child,.sh-g6 .s-fig:first-child{grid-column:1 / -1;grid-row:auto}
  .sh-g5 .s-fig,.sh-g6 .s-fig,.sh-g5 .s-fig:nth-child(n+4){grid-column:auto}
  .sh-f3 .s-fig:first-child .shot{min-height:0;aspect-ratio:4/3;height:auto}
  .s-nav{gap:1em}
  .lb-p,.lb-n{top:auto;bottom:4.2em;transform:none}
}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}.shot img{transition:none}}
@media print{.s-top,.lb{display:none}.site{font-size:11pt}.s-proj{break-inside:avoid}}
`;

export const LIGHTBOX_SCRIPT = `(function(){var d=document.querySelector('dialog.lb');if(!d||!d.showModal)return;var img=d.querySelector('.lb-stage img'),cap=d.querySelector('.lb-text'),num=d.querySelector('output'),list=[],at=0;
function show(i){at=(i+list.length)%list.length;var b=list[at],im=b.querySelector('img'),f=b.closest('figure'),c=f&&f.querySelector('figcaption');img.src=im.currentSrc||im.src;img.alt=im.alt;cap.textContent=c?c.textContent:im.alt;num.textContent=(at+1)+' / '+list.length}
function open(b){list=[].slice.call(b.closest('[data-group]').querySelectorAll('.shot'));d.toggleAttribute('data-single',list.length<2);show(list.indexOf(b));d.showModal()}
document.querySelectorAll('.shot').forEach(function(b){b.addEventListener('click',function(){open(b)})});
d.querySelector('.lb-x').addEventListener('click',function(){d.close()});d.querySelector('.lb-p').addEventListener('click',function(){show(at-1)});d.querySelector('.lb-n').addEventListener('click',function(){show(at+1)});
d.addEventListener('click',function(e){if(e.target===d||e.target.classList.contains('lb-in')||e.target.classList.contains('lb-stage'))d.close()});
d.addEventListener('keydown',function(e){var rtl=getComputedStyle(document.documentElement).direction==='rtl';if(e.key==='ArrowRight'){e.preventDefault();show(at+(rtl?-1:1))}else if(e.key==='ArrowLeft'){e.preventDefault();show(at+(rtl?1:-1))}else if(e.key==='Home'){e.preventDefault();show(0)}else if(e.key==='End'){e.preventDefault();show(list.length-1)}});
d.addEventListener('close',function(){img.removeAttribute('src')})})();`;

const shot = (im, t, { caption = true, ratio = true } = {}) =>
  `<figure class="s-fig"><button type="button" class="shot" style="--a:${im.aspect}" aria-label="${esc(t.open)}: ${esc(im.alt)}"><img src="${esc(im.src)}" alt="${esc(im.alt)}" width="${Math.round(im.w)}" height="${Math.round(im.h)}" loading="lazy" decoding="async"></button>${caption && im.caption ? `<figcaption dir="auto">${esc(im.caption)}</figcaption>` : ''}</figure>`;

function projectSection(m, p) {
  const t = m.t;
  const lay = p.plan[0].layout;
  const first = p.plan[0].images.map((i) => p.images[i]);
  const meta = [['client', p.client], ['year', p.year], ['role', p.role]]
    .filter(([, v]) => v !== undefined && String(v).trim() !== '')
    .map(([k, v]) => `<li><span>${esc(t[k])}</span><b dir="auto" style="font-weight:inherit">${esc(v)}</b></li>`)
    .join('');
  const head = `<header class="s-ph"><div><p class="s-num">${pad2(p.index + 1)}</p><h3 class="s-title" dir="auto">${esc(p.title)}</h3>${meta ? `<ul class="s-meta">${meta}</ul>` : ''}</div>${
    p.summary || p.quote ? `<div>${el('p', 's-sum', p.summary)}${p.quote ? `<blockquote class="s-quote"><p dir="auto">${esc(p.quote.text)}</p><cite dir="auto">${esc(p.quote.name)}${p.quote.role ? `, ${esc(p.quote.role)}` : ''}</cite></blockquote>` : ''}</div>` : '<div></div>'
  }</header>`;
  const pao = ['problem', 'approach', 'outcome'].filter((k) => p[k] && String(p[k]).trim());
  const paoHtml = pao.length ? `<dl class="s-pao">${pao.map((k) => `<div><dt>${esc(t[k])}</dt><dd dir="auto">${esc(p[k])}</dd></div>`).join('')}</dl>` : '';
  const galleries = p.plan.map((page, k) => {
    const imgs = page.images.map((i) => p.images[i]);
    const shape = page.layout === 'grid' || page.cont ? ` sh-${gridShape(imgs.map((i) => i.aspect))}` : '';
    const cols = page.layout === 'two-up' ? ` style="--cols:${imgs.map((i) => `${i.aspect}fr`).join(' ')}"` : '';
    return imgs.length ? `<div class="s-gal${shape}"${cols}>${imgs.map((i) => shot(i, t)).join('')}</div>` : '';
  });
  let inner;
  if (lay === 'quote') {
    const q = p.quote;
    inner = `<div class="s-ph"><p class="s-num">${pad2(p.index + 1)}</p><h3 class="s-title" dir="auto">${esc(p.title)}</h3>${meta ? `<ul class="s-meta">${meta}</ul>` : ''}</div>${
      q ? `<p class="s-qbig" dir="auto">${esc(q.text)}</p><p class="s-by" dir="auto">${esc(q.name)}${q.role ? `, ${esc(q.role)}` : ''}</p>` : `<p class="s-qbig" dir="auto">${esc(p.summary || p.title)}</p>`
    }${q && p.summary ? el('p', 's-sum', p.summary) : ''}${paoHtml}${galleries.join('')}`;
  } else if (lay === 'split') {
    inner = `<div class="s-body"><div>${head}${paoHtml}</div>${galleries[0]}</div>${galleries.slice(1).join('')}`;
  } else {
    inner = `${head}${galleries[0]}${paoHtml ? `<div style="margin-top:clamp(20px,3vw,40px)">${paoHtml}</div>` : ''}${galleries.slice(1).join('')}`;
  }
  return `<article class="s-proj lay-${lay}" id="p${p.index + 1}" data-group="p${p.index + 1}">${inner}</article>`;
}

/** The body of the one-page site (no <html> shell). */
export function siteBody(m) {
  const { person: p, t } = m;
  const items = [['email', emailLink(p.email)], ['web', siteLink(p.website)], ['phone', phoneText(p.phone)]].filter(([, v]) => v);
  const nav = [
    p.about && ['about', t.about],
    ['work', t.work],
    m.testimonials.length && ['kind', t.kind],
    m.awards.length && ['awards', t.awards],
    ['contact', t.contact],
  ].filter(Boolean);
  return `<a class="skip" href="#main">${esc(t.skip)}</a>
<header class="s-top"><div class="s-wrap"><a class="s-brand" href="#top" dir="auto">${esc(p.name)}</a><nav aria-label="${esc(t.sections)}"><ul class="s-nav">${nav.map(([id, label]) => `<li><a href="#${id}">${esc(label)}</a></li>`).join('')}</ul></nav></div></header>
<main id="main">
<section class="s-hero${m.cover ? '' : ' no-cover'}" id="top"><div class="s-wrap"><div>${el('p', 's-role', p.role)}<h1 class="s-name" dir="auto">${esc(p.name)}</h1>${el('p', 's-tag', p.tagline)}${el('p', 's-loc', p.location)}</div>${m.cover ? `<div data-group="cover">${shot(m.cover, t, { caption: false })}</div>` : ''}</div></section>
${p.about ? `<section class="s-sec" id="about"><div class="s-wrap"><h2 class="s-h">${esc(t.about)}</h2><div class="s-bio">${paras(p.about)}</div></div></section>` : ''}
<section class="s-sec" id="work"><div class="s-wrap"><h2 class="s-h">${esc(t.work)}</h2>
${m.projects.map((pr) => projectSection(m, pr)).join('\n')}
</div></section>
${m.testimonials.length ? `<section class="s-sec" id="kind"><div class="s-wrap"><h2 class="s-h">${esc(t.kind)}</h2><div class="s-tqs">${m.testimonials.map((q) => `<figure class="s-tq"><blockquote dir="auto">${esc(q.quote)}</blockquote><cite dir="auto">${esc(q.name)}${q.role ? `, ${esc(q.role)}` : ''}</cite></figure>`).join('')}</div></div></section>` : ''}
${m.awards.length ? `<section class="s-sec" id="awards"><div class="s-wrap"><h2 class="s-h">${esc(t.awards)}</h2><ul class="s-aw">${m.awards.map((a) => `<li><b dir="auto">${esc(a.year ?? '')}</b><div dir="auto">${esc(a.title)}${a.issuer ? `<span>${esc(a.issuer)}</span>` : ''}</div></li>`).join('')}</ul></div></section>` : ''}
<section class="s-sec s-contact" id="contact"><div class="s-wrap"><h2 class="s-h">${esc(t.contact)}</h2><p class="s-cname" dir="auto">${esc(p.name)}</p>${items.length ? `<ul class="s-clist">${items.map(([k, v]) => `<li><span>${esc(t[k])}</span>${v}</li>`).join('')}</ul>` : ''}</div></section>
</main>
<footer class="s-foot"><div class="s-wrap"><span dir="auto">${esc(p.name)}</span><a href="#top">${esc(t.top)}</a></div></footer>
<dialog class="lb" aria-label="${esc(t.viewer)}"><div class="lb-in"><button type="button" class="lb-x" aria-label="${esc(t.close)}">&times;</button><button type="button" class="lb-p" aria-label="${esc(t.prev)}">&#8249;</button><button type="button" class="lb-n" aria-label="${esc(t.next)}">&#8250;</button><div class="lb-stage"><img alt=""></div><div class="lb-cap"><span class="lb-text" dir="auto"></span><output aria-live="polite"></output></div></div></dialog>`;
}
