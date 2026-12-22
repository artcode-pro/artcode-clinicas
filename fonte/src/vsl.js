import { gsap } from 'gsap';
import { $, $$, cfg, calmo, evento, ico, telas, montarTelas, pintarClinica } from './ui.js';
import { falas, FIM } from './roteiro.js';

const filme = $('#filme'), stage = $('#stage'), leg = $('#leg'), pp = $('#pp'), prog = $('#prog'), som = $('#som'), toque = $('#toque'), nota = $('#nota-filme');
const seguro = (t) => t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const pinta = (t) => seguro(t).replace(/\*(.+?)\*/g, '<b>$1</b>');
let legendas = falas.map(([t, x], i) => ({ de: t, ate: falas[i + 1]?.[0] ?? FIM, x }));
let atual = null;
function legenda(t) {
  const f = legendas.find((l) => t >= l.de && t < l.ate) || null;
  if (f === atual) return;
  atual = f;
  leg.innerHTML = f ? `<span>${pinta(f.x)}</span>` : '';
}
function transcrever() { $('#texto-filme').innerHTML = legendas.map((l) => seguro(l.x.replace(/\*/g, ''))).join(' '); }
function estado(tocando) {
  pp.innerHTML = ico(tocando ? 'pausa' : 'play');
  const r = tocando ? 'Pausar vídeo' : 'Tocar vídeo';
  pp.setAttribute('aria-label', r); toque.setAttribute('aria-label', r);
}
function barra(p, seg) {
  prog.value = Math.round(p * 1000); prog.style.setProperty('--p', `${p * 100}%`);
  prog.setAttribute('aria-valuetext', `${Math.round(seg)} segundos`);
}
// marcos de audiência, para você ver onde as pessoas param
const vistos = new Set();
function marco(p) { for (const m of [25, 50, 75, 95]) if (p * 100 >= m && !vistos.has(m)) { vistos.add(m); evento('vsl_assistiu', { porcentagem: m }); } }

const lerTempo = (s) => s.trim().split(':').reduce((a, b) => a * 60 + parseFloat(b.replace(',', '.')), 0);
async function carregarVTT(url) {
  const txt = await (await fetch(url)).text();
  return txt.replace(/\r/g, '').split('\n\n').map((b) => {
    const ls = b.split('\n'), i = ls.findIndex((l) => l.includes('-->'));
    if (i < 0) return null;
    const [de, ate] = ls[i].split('-->').map((x) => lerTempo(x.trim().split(' ')[0]));
    return { de, ate, x: ls.slice(i + 1).join(' ') };
  }).filter(Boolean);
}

function comVideo({ arquivo, legenda: vtt, capa }) {
  filme.classList.add('com-video');
  const v = document.createElement('video');
  Object.assign(v, { src: arquivo, muted: true, playsInline: true, preload: 'auto' });
  if (capa) v.poster = capa;
  stage.append(v);
  legendas = [];
  if (vtt) carregarVTT(vtt).then((l) => { legendas = l; transcrever(); }).catch(() => console.warn('Art Code: não consegui ler a legenda', vtt));
  else { console.warn('Art Code: a VSL está sem legenda. Preencha video.legenda no config.js.'); $('.transcricao').hidden = true; }
  const alterna = () => (v.paused ? v.play().catch(() => {}) : v.pause());
  // o primeiro toque liga o som e volta ao começo, para ninguém perder a abertura
  let comSom = false;
  const ligar = () => { comSom = true; v.muted = false; v.currentTime = 0; v.play().catch(() => {}); evento('vsl_som'); rotulo(); };
  const rotulo = () => { som.innerHTML = ico(v.muted ? 'mudo' : 'som'); som.setAttribute('aria-label', v.muted ? 'Ativar o som' : 'Tirar o som'); nota.textContent = v.muted ? 'Toque no vídeo para ouvir.' : ''; };
  som.hidden = false; som.onclick = () => { if (!comSom) return ligar(); v.muted = !v.muted; rotulo(); };
  toque.onclick = () => (comSom ? alterna() : ligar()); pp.onclick = alterna;
  prog.oninput = () => { if (v.duration) v.currentTime = prog.value / 1000 * v.duration; };
  v.onplay = () => estado(true); v.onpause = () => estado(false);
  v.onerror = () => { stage.replaceChildren(); som.hidden = true; filme.classList.remove('com-video'); $('.transcricao').hidden = false; legendas = falas.map(([t, x], i) => ({ de: t, ate: falas[i + 1]?.[0] ?? FIM, x })); atual = null; transcrever(); animado(); };
  gsap.ticker.add(() => { if (!v.duration) return; const p = v.currentTime / v.duration; legenda(v.currentTime); barra(p, v.currentTime); marco(p); });
  rotulo(); estado(false);
  if (!calmo) v.play().catch(() => {});
}

function animado() {
  nota.textContent = 'Versão animada, sem som.';
  const fundo = (n) => `<img class="sc-foto" src="./fotos/${n}.webp" alt="">`;
  const cena = (cls, html) => `<div class="sc ${cls}">${html}</div>`;
  stage.innerHTML = [
    cena('s-logo', fundo('fachada') + '<div class="sc-txt sc-logo"><b>ART</b><b>CODE</b></div>'),
    cena('s-bairros', fundo('noite-m') + '<div class="sc-txt sc-bairros"><small>Implante e prótese, em</small><span>Tatuapé</span><span>Santana</span><span>Vila Mariana</span><span>Moema</span></div>'),
    cena('s-busca papel', telas.busca), cena('s-tres papel', telas.tres), cena('s-compara papel', telas.compara), cena('s-preco areia', telas.preco),
    cena('s-rota', `<svg class="rota" viewBox="0 0 300 368" preserveAspectRatio="none"><g fill="none" stroke-width="11" stroke-linecap="round"><path class="r1" stroke="#FF6A13" d="M66 -10V132"/><path class="r2" stroke="#FF6A13" d="M66 132V262"/><path class="r3" stroke="#FF6A13" d="M66 262V420"/></g><g fill="#0A0A0B" stroke="#FF6A13" stroke-width="7"><circle cx="66" cy="110" r="12"/><circle cx="66" cy="202" r="12"/><circle cx="66" cy="294" r="12"/></g></svg><div class="nos"><span style="top:30%">Página da clínica</span><span style="top:55%">Link na bio</span><span style="top:80%">Perfil no Google</span></div>`),
    cena('s-site sc-site', '<div class="vp" data-site data-base="390"></div>'),
    cena('s-paga sc-laranja', '<div class="sc-txt"><span>Gostou.</span><span>Está no ar.</span><em>Aí você paga.</em></div>'),
    cena('s-fim', fundo('conversa-m') + '<div class="sc-txt sc-logo"><b>ART</b><b>CODE</b></div>'),
  ].join('');
  montarTelas(stage); pintarClinica({}, stage);
  const q = (s) => $$(s, stage);
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out', duration: .9 }, onComplete: () => estado(false) });
  const T = { 's-logo': [0, 3], 's-bairros': [3, 9], 's-busca': [9, 14.5], 's-tres': [14.5, 18.5], 's-compara': [18.5, 25], 's-preco': [25, 33], 's-rota': [33, 45.5], 's-site': [45.5, 51], 's-paga': [51, 57], 's-fim': [57, FIM] };
  for (const [c, [a, b]] of Object.entries(T)) { tl.set(q(`.${c}`), { visibility: 'visible' }, a); if (b < FIM) tl.set(q(`.${c}`), { visibility: 'hidden' }, b); }
  tl.from(q('.s-logo b'), { yPercent: 60, clipPath: 'inset(0 0 100% 0)', stagger: .12, immediateRender: false }, .05)
    .from(q('.s-bairros small'), { y: 20, autoAlpha: 0 }, 3)
    .from(q('.s-bairros span'), { yPercent: 70, autoAlpha: 0, stagger: .12 }, 3.3);
  q('.s-bairros span').forEach((s, i) => tl.to(s, { color: '#FF6A13', duration: .2 }, 4.6 + i).to(s, { color: '#77716d', duration: .3 }, 5.5 + i));
  tl.from(q('.s-busca .barra'), { scale: .9, autoAlpha: 0 }, 9)
    .from(q('.s-busca .digita i'), { display: 'none', duration: .01, stagger: .085, ease: 'none' }, 9.5)
    .from(q('.s-busca .sug p'), { y: 24, autoAlpha: 0, stagger: .12 }, 11.9)
    .from(q('.s-tres .ct'), { y: 160, autoAlpha: 0, stagger: .35 }, 14.6)
    .to(q('.s-tres .ct:not(:nth-child(3))'), { opacity: .35, duration: .4 }, 17.5)
    .from(q('.s-compara .mini'), { autoAlpha: 0, y: -16, stagger: .08 }, 18.5)
    .from(q('.s-compara .venc'), { scale: .82, y: 60, transformOrigin: '50% 100%' }, 18.5)
    .from(q('.s-compara .venc p'), { x: 26, autoAlpha: 0, stagger: 1.1 }, 19.9)
    .from(q('.s-preco .ele'), { scale: .7, autoAlpha: 0, transformOrigin: '0 100%', duration: .6 }, 25.3)
    .from(q('.s-preco .num'), { scale: .5, autoAlpha: 0, transformOrigin: '100% 100%', duration: .6 }, 27.3)
    .set(q('.s-preco .t'), { className: 't t-chat sumiu' }, 30)
    .to(q('.s-preco .ele, .s-preco .num'), { opacity: .4, duration: .8 }, 30)
    .from(q('.s-preco .nudge'), { scale: .7, autoAlpha: 0, transformOrigin: '100% 100%', duration: .6 }, 31)
    // a rota aparece inteira, quebra no meio e só fecha quando entram as três entregas
    .set(q('.r2, .rota circle, .nos span'), { autoAlpha: 0 }, 33)
    .from(q('.r1'), { attr: { 'stroke-dashoffset': 170 }, duration: 1 }, 33)
    .set(q('.r1, .r3'), { attr: { 'stroke-dasharray': 170 } }, 33)
    .fromTo(q('.r3'), { rotation: 0, opacity: 1 }, { rotation: 15, opacity: .4, svgOrigin: '66 420', duration: .5, ease: 'back.out(3)' }, 35.3)
    .to(q('.r3'), { rotation: 0, opacity: 1, duration: .7 }, 38.5)
    .set(q('.r2'), { autoAlpha: 1 }, 38.9)
    .fromTo(q('.r2'), { scaleY: 0 }, { scaleY: 1, svgOrigin: '66 132', duration: .7, ease: 'power3.inOut' }, 38.9);
  [39.7, 41.6, 43.2].forEach((t, i) => tl.to(q('.rota circle')[i], { autoAlpha: 1, duration: .3 }, t).fromTo(q('.nos span')[i], { autoAlpha: 0, x: 24 }, { autoAlpha: 1, x: 0 }, t));
  tl.from(q('.s-site .vp'), { yPercent: 30, autoAlpha: 0 }, 45.5)
    .to(q('.s-site .cs'), { y: -1500, duration: 3.4, ease: 'power2.inOut' }, 47)
    .fromTo(q('.s-logo .sc-foto'), { scale: 1.16 }, { scale: 1.02, duration: 3, ease: 'none' }, 0)
    .fromTo(q('.s-bairros .sc-foto'), { scale: 1.16 }, { scale: 1.02, duration: 6, ease: 'none' }, 3)
    .fromTo(q('.s-fim .sc-foto'), { scale: 1.16 }, { scale: 1.02, duration: 5, ease: 'none' }, 57)
    .from(q('.s-paga .sc-txt > *'), { yPercent: 50, autoAlpha: 0, stagger: 1.3 }, 51.1)
    .from(q('.s-fim b'), { yPercent: 60, clipPath: 'inset(0 0 100% 0)', stagger: .12 }, 57)
    .to({}, { duration: .01 }, FIM - .01);
  tl.eventCallback('onUpdate', () => { const t = tl.time(); legenda(t); barra(t / FIM, t); marco(t / FIM); });
  const alterna = () => { if (tl.progress() === 1) tl.restart(); else tl.paused(!tl.paused()); estado(!tl.paused()); };
  toque.onclick = pp.onclick = alterna;
  prog.oninput = () => { tl.time(prog.value / 1000 * FIM); estado(!tl.paused()); };
  window.__vsl = tl;
  if (calmo) { tl.time(20); estado(false); } else { tl.play(0); estado(true); }
  // fora da tela, o vídeo espera
  let espera = false;
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting && !tl.paused() && tl.progress() < 1) { espera = true; tl.pause(); estado(false); } else if (e.isIntersecting && espera) { espera = false; tl.play(); estado(true); }
  }, { threshold: .15 }).observe(filme);
}

transcrever();
if (cfg.video?.arquivo) comVideo(cfg.video); else animado();
$$('[data-ev]').forEach((a) => a.addEventListener('click', () => evento(a.dataset.ev)));
