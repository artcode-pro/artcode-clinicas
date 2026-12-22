// Peças compartilhadas: dados do visitante, ícones, a clínica de exemplo e as telas do celular.
import Lenis from 'lenis';
import { siteClinica, linkBio, perfilGoogle } from './clinica.js';
import { gsap } from 'gsap';

export const cfg = window.ARTCODE || {};
export const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const evento = (event, dados = {}) => (window.dataLayer = window.dataLayer || []).push({ event, ...dados });

/* ---------- memória entre as três páginas ---------- */
const CHAVE = 'artcode.lead';
export function ler() {
  try { return JSON.parse(sessionStorage.getItem(CHAVE)) || {}; } catch { return {}; }
}
export function guardar(parte) {
  const novo = { ...ler(), ...parte };
  try { sessionStorage.setItem(CHAVE, JSON.stringify(novo)); } catch { /* navegação privada */ }
  return novo;
}
export function esquecer() {
  try { sessionStorage.removeItem(CHAVE); } catch { /* idem */ }
}
// guarda de qual anúncio a pessoa veio, para chegar na planilha junto com o lead
{
  const q = new URLSearchParams(location.search), utm = {};
  for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) if (q.get(k)) utm[k] = q.get(k).slice(0, 120);
  if (Object.keys(utm).length) guardar({ utm });
}

/* ---------- ícones ---------- */
const D = {
  play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
  pausa: '<path d="M8 5v14M16 5v14"/>',
  som: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  mudo: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>',
  lupa: '<circle cx="11" cy="11" r="6"/><path d="m15.5 15.5 4.5 4.5"/>',
  certo: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  zap: '<path d="M4.5 19.5 5.8 15.6A8 8 0 1 1 8.7 18.4z"/>',
  pino: '<path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 1 0-13 0c0 5 6.5 11 6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  hora: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
  pessoa: '<circle cx="12" cy="8.5" r="3.7"/><path d="M4.8 20c.8-4 3.7-6 7.2-6s6.4 2 7.2 6"/>',
  seta: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  voltar: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
};
export const ico = (n) => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${D[n]}</svg>`;

/* ---------- a clínica de exemplo dentro das telas fotografadas ---------- */
export const EXEMPLO = { clinica: 'Clínica Aroeira', bairro: 'Tatuapé' };
// cada tela mostra a página em largura real (390 ou 1280) e reduz para caber no aparelho da foto
const ajustar = (e) => { if (e.clientWidth) $('.folha', e).style.zoom = e.clientWidth / +e.dataset.base; };
const ro = new ResizeObserver((l) => l.forEach((x) => ajustar(x.target)));
export function montarTelas(raiz = document) {
  $$('[data-site]', raiz).forEach((e) => {
    e.dataset.base ||= 390;
    const pc = +e.dataset.base > 900;
    e.innerHTML = `<div class="folha" style="width:${e.dataset.base}px">${e.dataset.site === 'bio' ? linkBio() : siteClinica(pc ? 'pc' : 'cel')}</div>`;
    ajustar(e); ro.observe(e);
  });
  $$('[data-google]', raiz).forEach((e) => { e.innerHTML = perfilGoogle(); });
}
const inicial = (n) => (n.replace(/^(cl[ií]nica|consult[óo]rio|dra?\.?|odonto\w*)\s+(d[aeo]s?\s+)?/i, '').trim().charAt(0) || 'A').toUpperCase();

export function pintarClinica(dados = ler(), raiz = document) {
  const nome = (dados.clinica || '').trim() || EXEMPLO.clinica;
  const bairro = (dados.bairro || '').trim() || EXEMPLO.bairro;
  const proprio = !!(dados.clinica || '').trim();
  const poe = (s, v) => $$(s, raiz).forEach((e) => { e.textContent = v; });
  poe('[data-nome]', nome); poe('[data-bairro]', bairro); poe('[data-seu]', proprio ? nome : 'a sua clínica'); poe('[data-inicial]', inicial(nome));
  poe('[data-dentista]', proprio ? 'O seu nome aqui' : 'Dra. Helena Prado');
  $$('[data-cs], .gg', raiz).forEach((e) => {
    if (dados.cor) e.style.setProperty('--cl', dados.cor);
    e.classList.toggle('nome-longo', nome.length > 22);
  });
  poe('[data-aviso]', proprio ? 'Exemplo com o nome que você digitou. Fotos ilustrativas.' : 'Clínica fictícia, criada para demonstração. Fotos ilustrativas.');
}

/* ---------- telas do caminho do paciente (usadas no vídeo e na página 2) ---------- */
const letras = (t) => [...t].map((c) => `<i>${c === ' ' ? '&nbsp;' : c}</i>`).join('');
const cartao = (n, f, t) => `<div class="ct"><img class="ct-img" src="./fotos/${f}.webp" alt=""><div><b>Clínica ${n}</b><small>${t}</small></div></div>`;
export const telas = {
  busca: `<div class="t t-busca"><div class="barra">${ico('lupa')}<span class="digita">${letras('implante dentário tatuapé')}</span><em></em></div>
    <div class="sug"><p>implante dentário <b>tatuapé preço</b></p><p>implante dentário <b>santana</b></p><p>implante dentário <b>vila mariana</b></p></div></div>`,
  tres: `<div class="t t-tres">${cartao('A', 'sala', 'Telefone e endereço')}${cartao('B', 'recepcao', 'Fotos da recepção')}${cartao('C', 'dentista', 'Quem atende e como é a consulta')}</div>`,
  compara: `<div class="t t-compara"><div class="mini">Clínica A</div><div class="mini">Clínica B</div>
    <div class="venc"><img src="./fotos/dentista.webp" alt=""><b>Clínica C</b><p>${ico('certo')}Quem atende</p><p>${ico('certo')}Como é a primeira consulta</p><p>${ico('certo')}Como marcar</p></div></div>`,
  preco: `<div class="t t-chat"><div class="ch-topo"><span>${ico('pessoa')}</span><p><b>Paciente</b><small class="st-on">online</small><small class="st-off">visto por último ontem</small></p></div>
    <div class="bl ele">Oi! Quanto custa o implante?</div><div class="bl eu num">R$ •••••</div><div class="bl eu nudge">Oi, tudo bem? Conseguiu ver?</div></div>`,
};

/* ---------- rolagem suave só com mouse; no toque fica a do aparelho ---------- */
export let lenis = null;
export function rolagem(ScrollTrigger) {
  if (calmo || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  lenis = new Lenis({ lerp: 0.12, anchors: { offset: -80 } });
  if (ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
