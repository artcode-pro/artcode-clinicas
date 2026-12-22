import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, calmo, evento, ler, guardar, ico, consultorio, siteClinica, pintarClinica, telas, rolagem } from './ui.js';

gsap.registerPlugin(ScrollTrigger);
document.documentElement.classList.add('js');

/* peças de exemplo */
$$('[data-site]').forEach((e) => { e.innerHTML = siteClinica(); });
$('#goo').innerHTML = `${consultorio}<div class="goo-inf"><b data-nome></b><small>Clínica odontológica</small>
  <p>${ico('pino')}<span><span data-bairro></span>, São Paulo</span></p><p>${ico('hora')}<span>Seg. a sex., 9h às 19h</span></p><p>${ico('zap')}<span>WhatsApp da recepção</span></p></div>`;
$('#bio').innerHTML = '<div class="bio-m" id="inicial"></div><b data-nome></b><small>Implante e prótese</small><span>Marcar pelo WhatsApp</span><span>Como é a primeira consulta</span><span>Como chegar</span>';

/* o visitante digita, tudo na página passa a ter o nome dele */
const mini = $('#mini');
const inicial = (n) => (n || 'Aroeira').replace(/^(cl[ií]nica|consult[óo]rio|dra?\.?|odonto\w*)\s+(d[aeo]s?\s+)?/i, '').trim().charAt(0).toUpperCase() || 'A';
function pintar(d) { pintarClinica(d); $('#inicial').textContent = inicial(d.clinica); }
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

/* partes da página: o botão rola o site dentro do celular */
const alvo = $('#tela-partes'), botoes = $$('[data-ir]');
const marcar = (b) => botoes.forEach((x) => x.setAttribute('aria-pressed', x === b));
function irPara(b) {
  marcar(b);
  const s = $(`[data-parte=${b.dataset.ir}]`, alvo);
  const topo = s.offsetTop - $('.cs-topo', alvo).offsetHeight;
  gsap.to(alvo, { scrollTop: topo, duration: calmo ? 0 : .9, ease: 'power3.inOut', overwrite: true });
}
botoes.forEach((b) => b.addEventListener('click', () => irPara(b)));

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
  gsap.from('.garantia h2 em', { clipPath: 'inset(0 100% 0 0)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: '.garantia h2', start: 'top 60%' } });
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
