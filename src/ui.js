// Peças compartilhadas: dados do visitante, ícones, a clínica de exemplo e as telas do celular.
import Lenis from 'lenis';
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
  voltar: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
};
export const ico = (n) => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${D[n]}</svg>`;

/* ---------- ilustração do consultório (desenhada, sem foto de paciente) ---------- */
export const consultorio = `
<svg class="cena-clinica" viewBox="0 0 300 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <rect width="300" height="220" fill="var(--cl)" />
  <rect width="300" height="220" fill="#fff" opacity=".08"/>
  <path d="M34 150V70a38 38 0 0 1 76 0v80z" fill="#fbe9cf"/>
  <path d="M34 150v-34c14-10 26-4 38-12s26-6 38 0v46z" fill="#fff" opacity=".55"/>
  <path d="M72 32v118M34 92h76" stroke="var(--cl)" stroke-width="3"/>
  <path d="M0 176h300v44H0z" fill="#000" opacity=".22"/>
  <path d="M72 176 34 220h96l-20-44z" fill="#fbe9cf" opacity=".22"/>
  <path d="M206 0v26l44 22-32 24" fill="none" stroke="#f7f3ec" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="m198 66 34 10-8 14-32-9z" fill="#f7f3ec"/><path d="m196 82 24 7-40 70h-48z" fill="#fff3d6" opacity=".16"/>
  <path d="M136 122c4-10 16-12 22-3l22 35 60 3c12 1 16 14 4 17h-74c-9 0-14-4-18-11z" fill="#f7f3ec"/>
  <path d="M137 119c-6-10-1-20 8-19 8 1 10 12 13 19z" fill="#f7f3ec"/>
  <path d="M176 148h38" stroke="var(--cl)" stroke-width="5" stroke-linecap="round" opacity=".55"/>
  <path d="M192 174v22M166 200h54" stroke="#f7f3ec" stroke-width="7" stroke-linecap="round"/>
  <path d="M262 196v-22h24v22z" fill="#e4a877"/>
  <path d="M274 174c-2-22-14-30-20-32 2 16 8 26 20 32zm0 0c0-26 6-40 14-46 4 20-2 36-14 46zm0 0c-3-20-2-34-6-46-8 14-5 32 6 46z" fill="#f7f3ec" opacity=".85"/>
</svg>`;

/* ---------- a página da clínica, montada com o nome de quem visita ---------- */
export const EXEMPLO = { clinica: 'Clínica Aroeira', bairro: 'Tatuapé' };
export const siteClinica = () => `
<div class="cs" data-cs>
  <div class="cs-topo"><b data-nome></b><span>${ico('zap')}</span></div>
  <div class="cs-hero">${consultorio}
    <div class="cs-frase"><strong>Implante e prótese</strong><span>${ico('pino')}<span><i data-bairro></i>, São Paulo</span></span></div>
  </div>
  <div class="cs-bt">Marcar pelo WhatsApp</div>
  <section data-parte="quem"><strong class="tit">Quem atende</strong>
    <div class="cs-quem"><span class="cs-foto">${ico('pessoa')}</span><p><b>Seu nome, sua foto</b>CRO, formação e há quanto tempo você atende.</p></div></section>
  <section data-parte="trat"><strong class="tit">Tratamentos</strong>
    <ul><li>Implante unitário</li><li>Prótese sobre implante</li><li>Prótese total</li></ul></section>
  <section data-parte="consulta"><strong class="tit">Como é a primeira consulta</strong>
    <ol><li><b>Conversa</b> O que incomoda e o que você espera.</li><li><b>Avaliação</b> O exame e as imagens necessárias.</li><li><b>Plano</b> As opções explicadas, com o valor do seu caso.</li></ol></section>
  <section data-parte="marcar" class="cs-fim"><strong class="tit">Como marcar</strong><p>Fale direto com a recepção.</p><div class="cs-bt claro">${ico('zap')} Abrir o WhatsApp</div></section>
</div>`;

export function pintarClinica(dados = ler(), raiz = document) {
  const nome = (dados.clinica || '').trim() || EXEMPLO.clinica;
  const bairro = (dados.bairro || '').trim() || EXEMPLO.bairro;
  $$('[data-nome]', raiz).forEach((e) => { e.textContent = nome; });
  $$('[data-bairro]', raiz).forEach((e) => { e.textContent = bairro; });
  $$('[data-cs], .fone, .bio, .goo', raiz).forEach((e) => {
    if (dados.cor) e.style.setProperty('--cl', dados.cor);
    e.classList.toggle('nome-longo', nome.length > 22);
  });
  const proprio = !!(dados.clinica || '').trim();
  $$('[data-aviso]', raiz).forEach((e) => {
    e.textContent = proprio ? 'Exemplo com o nome que você digitou. A prévia de verdade eu monto à mão.' : 'Clínica fictícia, criada para demonstração.';
  });
}

/* ---------- telas do caminho do paciente (usadas no vídeo e na página 2) ---------- */
const letras = (t) => [...t].map((c) => `<i>${c === ' ' ? '&nbsp;' : c}</i>`).join('');
const cartao = (n, w) => `<div class="ct"><span class="ct-img"></span><div><b>Clínica ${n}</b><u style="width:${w}%"></u><u style="width:${w - 22}%"></u></div></div>`;
export const telas = {
  busca: `<div class="t t-busca"><div class="barra">${ico('lupa')}<span class="digita">${letras('implante dentário tatuapé')}</span><em></em></div>
    <div class="sug"><p>implante dentário <b>tatuapé preço</b></p><p>implante dentário <b>santana</b></p><p>implante dentário <b>vila mariana</b></p></div></div>`,
  tres: `<div class="t t-tres">${cartao('A', 88)}${cartao('B', 74)}${cartao('C', 82)}</div>`,
  compara: `<div class="t t-compara"><div class="mini">Clínica A</div><div class="mini">Clínica B</div>
    <div class="venc"><b>Clínica C</b><p>${ico('certo')}Quem atende</p><p>${ico('certo')}Como é a primeira consulta</p><p>${ico('certo')}Como marcar</p></div></div>`,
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
