import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, calmo, evento, ler, guardar, ico, montarTelas, pintarClinica, telas, rolagem } from './ui.js';

gsap.registerPlugin(ScrollTrigger);
document.documentElement.classList.add('js');

montarTelas();

/* o visitante digita, tudo na página passa a ter o nome dele */
const mini = $('#mini');
const pintar = (d) => pintarClinica(d);
const salvo = ler();
mini.clinica.value = salvo.clinica || ''; mini.bairro.value = salvo.bairro || '';
if (salvo.cor) $$('[name=cor]', mini).forEach((r) => { r.checked = r.value === salvo.cor; });
pintar(salvo);
let avisou = false;
mini.addEventListener('input', () => {
  const d = guardar({ clinica: mini.clinica.value, bairro: mini.bairro.value, cor: $('[name=cor]:checked', mini).value });
  pintar(d);
  if (!avisou) { avisou = true; evento('tsl_personalizou'); }
});
mini.addEventListener('submit', (e) => { e.preventDefault(); evento('tsl_hero'); location.href = './previa.html'; });
$$('[data-ev]').forEach((a) => a.addEventListener('click', () => evento(a.dataset.ev)));

/* ---------- apresentação: palco à esquerda, etapas à direita ---------- */
const pal = $('#pal'), slides = $$('.slide'), chips = $$('#chips button'), pausa = $('#pausa');
const estreito = matchMedia('(max-width:860px)');
let etapa = 0, disp = matchMedia('(max-width:1100px)').matches ? 'cel' : 'pc', vista = null, parada = calmo, passeio = null;
const cena = () => $(`[data-v=${vista}]`, pal), tela = () => $('.vp', cena());

function passear(atraso = 0) {
  passeio?.kill(); passeio = null;
  const t = tela();
  if (!t || parada) return;
  const fim = t.scrollHeight - t.clientHeight, falta = fim - t.scrollTop;
  if (falta < 4) return;
  // a página rola sozinha, no ritmo de quem lê, e volta ao começo
  passeio = gsap.to(t, { scrollTop: fim, duration: falta / t.clientHeight * 4.5, ease: 'none', delay: atraso, onComplete: () => { passeio = gsap.to(t, { scrollTop: 0, duration: 1.6, delay: 1.5, ease: 'power3.inOut', onComplete: () => passear(1.5) }); } });
}
function abrir() {
  const t = tela(); if (!t) return;
  passeio?.kill(); t.scrollTop = 0;
  const a = $('.cs-abre', t);
  if (a && !calmo) { a.classList.remove('vai'); void a.offsetWidth; a.classList.add('vai'); }
  passear(a ? 3.4 : 1.6);
}
function mostrar(v) {
  if (v === vista) return;
  vista = v;
  $$('[data-v]', pal).forEach((e) => { e.hidden = e.dataset.v !== v; });
  $$('#disp button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.d === v));
  $('#disp').hidden = etapa > 1; $('#rever').hidden = etapa > 1; pausa.hidden = v === 'google';
  if (!calmo) gsap.fromTo(cena(), { opacity: 0, scale: 1.05 }, { opacity: 1, scale: 1, duration: .9, ease: 'expo.out', clearProps: 'transform,opacity' });
  requestAnimationFrame(abrir);
}
function rotuloPausa() { pausa.textContent = parada ? 'Rolar sozinho' : 'Pausar rolagem'; }
function irEtapa(i, foco = true) {
  etapa = i;
  slides.forEach((s, k) => { s.hidden = k !== i; });
  chips.forEach((c, k) => (k === i ? c.setAttribute('aria-current', 'step') : c.removeAttribute('aria-current')));
  $('.deck-prog i').style.width = `${(i + 1) / slides.length * 100}%`;
  $('#conta').textContent = `${i + 1} de ${slides.length}`;
  $('#ant').disabled = i === 0; $('#prox').textContent = i === slides.length - 1 ? 'Pedir minha prévia' : 'Próximo';
  if (!calmo && foco) gsap.from(slides[i].children, { y: 22, opacity: 0, duration: .6, stagger: .07, ease: 'expo.out', clearProps: 'all' });
  $('#slides').scrollTop = 0;
  mostrar(i === 2 ? 'bio' : i === 3 ? 'google' : disp);
  if (foco) { const h = $('h1,h2', slides[i]); h.tabIndex = -1; h.focus({ preventScroll: true }); evento('tsl_etapa', { etapa: i + 1 }); if (estreito.matches) scrollTo({ top: 0, behavior: calmo ? 'auto' : 'smooth' }); }
}
chips.forEach((c, i) => { c.onclick = () => irEtapa(i); });
$('#ant').onclick = () => irEtapa(etapa - 1);
$('#prox').onclick = () => { if (etapa < slides.length - 1) return irEtapa(etapa + 1); evento('tsl_apresentacao'); location.href = './previa.html'; };
$$('#disp button').forEach((b) => { b.onclick = () => { disp = b.dataset.d; mostrar(disp); }; });
$('#rever').onclick = abrir;
pausa.onclick = () => { parada = !parada; rotuloPausa(); if (parada) passeio?.kill(); else passear(); };
// quem mexe na tela assume o controle
$$('.vp', pal).forEach((t) => ['pointerdown', 'wheel', 'keydown'].forEach((ev) => t.addEventListener(ev, (e) => { if (e.type === 'keydown' && e.key === 'Tab') return; if (ev === 'wheel' && !calmo && !estreito.matches) return; parada = true; rotuloPausa(); passeio?.kill(); }, { passive: true })));
new IntersectionObserver(([e]) => { if (e.isIntersecting) passeio?.resume(); else passeio?.pause(); }, { threshold: .1 }).observe(pal);
rotuloPausa(); irEtapa(0, false);

/* partes do site: o botão leva a tela até lá */
const botoes = $$('[data-ir]');
botoes.forEach((b) => b.addEventListener('click', () => {
  botoes.forEach((x) => x.setAttribute('aria-pressed', x === b));
  parada = true; rotuloPausa(); passeio?.kill();
  const t = tela(), s = $(`[data-parte=${b.dataset.ir}]`, t);
  const topo = t.scrollTop + s.getBoundingClientRect().top - t.getBoundingClientRect().top;
  gsap.to(t, { scrollTop: topo, duration: calmo ? 0 : 1, ease: 'power3.inOut', overwrite: true });
}));

/* caminho do paciente */
$('#cam-tela').innerHTML = [telas.busca, telas.tres, telas.compara, telas.preco].join('');
const ts = $$('#cam-tela .t'), passos = $$('.cam-passos article'), chat = ts[3];
function passo(i) {
  passos.forEach((p, k) => p.classList.toggle('on', k === i));
  ts.forEach((t, k) => t.classList.toggle('on', k === Math.min(i, 3)));
  chat.classList.toggle('sumiu', i === 4);
}
passo(0);
passos.forEach((p, i) => ScrollTrigger.create({ trigger: p, start: 'top 62%', end: 'bottom 62%', onToggle: (s) => s.isActive && passo(i) }));

/* conversa simulada + CRM */
const falas = [
  { p: 'Quanto custa um implante?', h: '22h47', r: 'Depende do seu caso. Na primeira consulta, o dentista examina, explica as opções e passa o valor com tudo o que está incluído. Quer ver um horário?', c: 1, n: 'Entrou em “Em conversa”' },
  { p: 'Vocês têm horário esta semana?', h: '7h12', r: 'Vou ver com a recepção. Você prefere de manhã ou à tarde?', c: 1, n: 'Entrou em “Em conversa”' },
  { p: 'Minha prótese soltou e está doendo', h: '21h05', r: 'Sinto muito que esteja passando por isso. Quem responde sobre o seu caso é a equipe da clínica. Já encaminhei a sua mensagem.', c: 2, n: 'Encaminhado para a equipe' },
];
const zap = $('#zap'), crm = $('#crm'), perg = $('.perguntas');
crm.innerHTML = ['Novo', 'Em conversa', 'Com a equipe'].map((t) => `<div><strong class="tit">${t}</strong></div>`).join('');
const colunas = $$('#crm > div');
const ficha = document.createElement('p'); ficha.className = 'viva'; ficha.textContent = 'Paciente';
let tlc;
function conversar(i, animar = true) {
  const f = falas[i];
  $$('button', perg).forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  tlc?.kill();
  zap.innerHTML = `<div class="bl ele"><small>Paciente, ${f.h}</small>${f.p}</div><div class="bl eu"><small>Atendente com IA</small>${f.r}</div><div class="sis">${f.n}</div>`;
  const ir = (c) => { const a = ficha.getBoundingClientRect(); colunas[c].append(ficha); const b = ficha.getBoundingClientRect(); if (a.width && !calmo) gsap.from(ficha, { x: a.left - b.left, y: a.top - b.top, duration: .8, ease: 'expo.out', clearProps: 'transform' }); };
  if (calmo || !animar) { colunas[f.c].append(ficha); return; }
  gsap.killTweensOf(ficha); gsap.set(ficha, { clearProps: 'transform' }); colunas[0].append(ficha);
  const [a, b, s] = zap.children;
  tlc = gsap.timeline({ defaults: { duration: .5, ease: 'expo.out' } })
    .from(a, { scale: .8, autoAlpha: 0, transformOrigin: '0 100%' })
    .from(b, { scale: .8, autoAlpha: 0, transformOrigin: '100% 100%' }, '+=.45')
    .from(s, { y: 14, autoAlpha: 0, onStart: () => ir(f.c) }, '+=.3');
}
falas.forEach((f, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = f.p; b.onclick = () => { conversar(i); evento('tsl_chat', { pergunta: f.p }); }; perg.append(b); });
conversar(0, false);

/* movimento */
rolagem(ScrollTrigger);
if (!calmo) {
  gsap.from('.trilho .tr-vivo', { scaleY: 0, transformOrigin: '50% 0', ease: 'none', scrollTrigger: { trigger: '.cam-passos', start: 'top 62%', end: '80% 62%', scrub: .4 } });

  // a carta acende palavra por palavra, no ritmo da leitura
  $$('#carta p').forEach((p) => { p.innerHTML = p.textContent.split(' ').map((w) => `<span>${w}</span>`).join(' '); });
  gsap.fromTo('#carta span', { opacity: .28 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '#carta', start: 'top 82%', end: 'bottom 58%', scrub: .4 } });

  // as promessas são riscadas na frente do leitor
  gsap.set('#riscos li span', { '--risco': '0%' });
  gsap.to('#riscos li span', { '--risco': '100%', duration: .8, stagger: .35, ease: 'power3.inOut', scrollTrigger: { trigger: '#riscos', start: 'top 62%' } });

  ScrollTrigger.create({ trigger: '.combo-demo', start: 'top 60%', once: true, onEnter: () => conversar(0) });
  gsap.fromTo('.faixa img', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.faixa', scrub: true } });
  gsap.from('.garantia h2 em', { clipPath: 'inset(0 100% 0 0)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: '.garantia h2', start: 'top 60%' } });
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
