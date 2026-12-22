import { $, $$, cfg, evento, ler, guardar, esquecer, siteClinica, pintarClinica } from './ui.js';
import { digitos, mascara, zapValido, arroba, instaValido } from './validar.js';

$$('[data-site]').forEach((e) => { e.innerHTML = siteClinica(); });
const form = $('#form'), passos = $$('.passo'), vai = $('#vai'), volta = $('#volta'), falha = $('#falha');
const TEXTO = ['clinica', 'bairro', 'instagram', 'nome', 'whatsapp'];
let n = 0;

/* devolve o que a pessoa já tinha preenchido */
const s = ler();
TEXTO.forEach((k) => { if (s[k]) form.elements[k].value = s[k]; });
$$('[name=decisor]', form).forEach((r) => { r.checked = r.value === s.decisor; });
$$('[name=origem]', form).forEach((c) => { c.checked = (s.origem || []).includes(c.value); });
pintarClinica(s);

const colher = () => ({
  ...Object.fromEntries(TEXTO.map((k) => [k, form.elements[k].value])),
  decisor: $('[name=decisor]:checked', form)?.value || '',
  origem: $$('[name=origem]:checked', form).map((c) => c.value),
});
form.addEventListener('input', (e) => {
  if (e.target.name === 'whatsapp' && e.target.selectionStart === e.target.value.length) e.target.value = mascara(e.target.value);
  pintarClinica(guardar(colher()));
  erro(e.target.closest('.cp'), '');
});

function erro(cp, msg) {
  if (!cp) return;
  const campo = $('input', cp), id = `e-${campo.name}`;
  $('.erro', cp)?.remove();
  cp.classList.toggle('ruim', !!msg);
  const alvos = cp.classList.contains('ops') ? [cp] : [campo];
  alvos.forEach((a) => {
    const base = (a.getAttribute('aria-describedby') || '').split(' ').filter((x) => x && x !== id);
    if (msg) base.push(id);
    if (base.length) a.setAttribute('aria-describedby', base.join(' ')); else a.removeAttribute('aria-describedby');
    if (msg) a.setAttribute('aria-invalid', 'true'); else a.removeAttribute('aria-invalid');
  });
  if (msg) { const p = document.createElement('p'); p.className = 'erro'; p.id = id; p.textContent = msg; cp.append(p); }
}
const regras = [
  { clinica: (v) => v.trim().length < 2 && 'Escreva o nome da clínica.', bairro: (v) => v.trim().length < 2 && 'Escreva o bairro da clínica.', instagram: (v) => !instaValido(v) && 'Use só o nome do perfil. Ex.: @suaclinica' },
  { decisor: (v) => !v && 'Escolha uma opção.', origem: (v) => !v.length && 'Marque pelo menos uma opção.' },
  { nome: (v) => v.trim().length < 2 && 'Escreva o seu nome.', whatsapp: (v) => !zapValido(v) && 'Confira o número com DDD. Ex.: (11) 90000-0000' },
];
function valida(i) {
  const d = colher(); let primeiro = null;
  for (const [k, r] of Object.entries(regras[i])) {
    const campo = $(`[name=${k}]`, form), msg = r(d[k]) || '';
    erro(campo.closest('.cp'), msg);
    if (msg && !primeiro) primeiro = campo;
  }
  primeiro?.focus();
  return !primeiro;
}
function mostrar(i, foco = true) {
  n = i;
  passos.forEach((p, k) => { p.hidden = k !== i; });
  $$('.prog-f i').forEach((b, k) => b.classList.toggle('ok', k <= i));
  $('#etapa').textContent = `Etapa ${i + 1} de 3`;
  volta.hidden = i === 0; vai.textContent = i === 2 ? 'Pedir minha prévia' : 'Continuar'; falha.hidden = true;
  if (foco) { const h = $('h1', passos[i]); h.tabIndex = -1; h.focus({ preventScroll: true }); scrollTo({ top: 0 }); }
}
mostrar(0, false);
volta.onclick = () => mostrar(n - 1);

function avisarFalha(msg) {
  falha.textContent = msg + ' ';
  if (cfg.whatsapp) {
    const d = colher(), a = document.createElement('a');
    a.href = `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(`Oi, Yago! Quero a prévia do site. Clínica: ${d.clinica}. Bairro: ${d.bairro}. Meu nome é ${d.nome}.`)}`;
    a.textContent = 'Prefiro pedir pelo WhatsApp'; falha.append(a);
  }
  falha.hidden = false;
}

let pedido = null; // o mesmo id em todas as tentativas: a planilha não duplica o lead
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (vai.disabled || !valida(n)) return;
  if (n < 2) { evento('form_etapa', { etapa: n + 1 }); return mostrar(n + 1); }
  if (!cfg.planilha) return avisarFalha('O formulário ainda não está ligado à planilha, então nada foi enviado.');
  const d = colher();
  pedido ||= crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const lead = { id: pedido, ...d, whatsapp: '55' + digitos(d.whatsapp), instagram: arroba(d.instagram), origem: d.origem.join(', '), site_url: form.elements.site_url.value, ...(ler().utm || {}) };
  vai.disabled = true; vai.textContent = 'Enviando'; falha.hidden = true;
  try {
    // text/plain evita a checagem prévia do navegador, que o Apps Script não responde
    const r = await fetch(cfg.planilha, { method: 'POST', body: JSON.stringify(lead), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, signal: AbortSignal.timeout?.(25000) });
    const j = await r.json();
    if (!j.ok) throw new Error(j.erro);
    evento('lead_enviado', { decisor: d.decisor }); esquecer(); sucesso(d);
  } catch (err) {
    console.warn('Art Code: envio falhou', err);
    vai.disabled = false; vai.textContent = 'Tentar de novo';
    avisarFalha('Não consegui confirmar o envio. Suas respostas continuam aqui: confira a internet e tente de novo.');
  }
});
function sucesso(d) {
  form.hidden = true;
  const p = $('#pronto'); p.hidden = false;
  const h = document.createElement('h1'), t = document.createElement('p'), t2 = document.createElement('p');
  h.textContent = `Pedido recebido, ${d.nome.trim().split(/\s+/)[0]}.`;
  t.textContent = `Eu monto a prévia de ${d.clinica.trim()} e te chamo no WhatsApp ${mascara(d.whatsapp)}.`;
  t2.textContent = 'Enquanto isso, separe o que quiser ver na página: fotos da clínica, sua formação e os tratamentos que você mais faz.';
  p.append(h, t, t2); p.focus(); scrollTo({ top: 0 });
}
