(() => {
  const $ = id => document.getElementById(id);
  // id, pergunta, tipo, opções
  const P = [
    { id: 'area', t: 'Quais tratamentos você mais quer atrair?', tipo: 'varias', op: ['Implantes', 'Próteses', 'Ortodontia / alinhadores', 'Estética / facetas', 'Clínica geral', 'Outro'] },
    { id: 'clinica', t: 'Fale sobre a clínica', campos: [['clinica', 'Nome da clínica (opcional)', 'text'], ['bairro', 'Bairro e cidade (opcional)', 'text'], ['instagram', 'Instagram da clínica ou do dentista', 'text']] },
    { id: 'origem', t: 'Hoje, de onde vêm seus pacientes?', tipo: 'varias', op: ['Indicação', 'Instagram', 'Google', 'Anúncios', 'Convênios', 'Não sei dizer'] },
    { id: 'tem', t: 'O que a clínica já tem?', tipo: 'varias', op: ['Site ou landing page', 'Link na bio', 'Perfil no Google', 'Nada disso'] },
    { id: 'atende', t: 'Quem responde o WhatsApp hoje?', tipo: 'uma', op: ['Eu mesmo(a)', 'Recepção', 'Recepção, só em horário comercial', 'Já uso automação'] },
    { id: 'dor', t: 'O que mais incomoda hoje?', tipo: 'uma', op: ['Poucos pacientes novos', 'Muita gente só pergunta preço', 'Demora para responder', 'A presença online não passa confiança'] },
    { id: 'sdr', t: 'Quer avaliar também o SDR automatizado?', tipo: 'uma', op: ['Sim', 'Talvez, quero entender', 'Não, só as páginas e o Google'] },
    { id: 'contato', t: 'Para onde respondemos?', campos: [['nome', 'Seu nome', 'text'], ['whatsapp', 'WhatsApp com DDD', 'tel']] }
  ];
  const OBRIGATORIOS = ['nome', 'whatsapp', 'instagram'];
  const rotulos = { area: 'Tratamentos', clinica: 'Clínica', bairro: 'Bairro', instagram: 'Instagram', origem: 'Pacientes vêm de', tem: 'Já tem', atende: 'Quem responde', dor: 'Incômodo', sdr: 'SDR', nome: 'Nome', whatsapp: 'WhatsApp' };
  const r = { clinica: memoria.ler('clinica') || '' };
  let i = 0;

  function el(tag, props = {}, ...filhos) {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...filhos); return n;
  }

  function desenhar() {
    const q = P[i];
    $('conta').textContent = `Pergunta ${i + 1} de ${P.length}`;
    $('prog').style.width = `${(i + 1) / P.length * 100}%`;
    $('voltar').style.visibility = i ? 'visible' : 'hidden';
    $('seguir').textContent = i === P.length - 1 ? 'Enviar →' : 'Continuar →';
    $('erro').textContent = '';
    const caixa = el('fieldset', { className: 'entra' }, el('legend', {}, q.t));
    if (q.campos) {
      q.campos.forEach(([nome, rot, tipo]) => {
        const inp = el('input', { type: tipo, name: nome, value: r[nome] || '', maxLength: 80,
          autocomplete: { nome: 'name', whatsapp: 'tel-national', clinica: 'organization' }[nome] || 'off' });
        if (nome === 'instagram') Object.assign(inp, { placeholder: '@suaclinica', autocapitalize: 'none', spellcheck: false });
        inp.oninput = () => { r[nome] = inp.value; };
        caixa.append(el('label', { className: 'campo' }, rot, inp));
      });
      if (q.id === 'contato') caixa.append(el('p', { className: 'nota' }, 'Seus dados são usados só para este contato. ', el('a', { href: 'privacidade.html', target: '_blank' }, 'Privacidade')));
    } else {
      caixa.append(el('p', { className: 'nota' }, q.tipo === 'varias' ? 'Opcional. Pode marcar mais de uma.' : 'Opcional.'));
      const lista = el('div', { className: 'opcoes' });
      q.op.forEach(o => {
        const inp = el('input', { type: q.tipo === 'uma' ? 'radio' : 'checkbox', name: q.id, value: o, checked: (r[q.id] || []).includes(o) });
        inp.onchange = () => {
          if (o === 'Nada disso' && inp.checked) lista.querySelectorAll('input').forEach(x => { if (x !== inp) x.checked = false; });
          else if (q.id === 'tem') lista.querySelectorAll('input[value="Nada disso"]').forEach(x => { x.checked = false; });
          r[q.id] = [...lista.querySelectorAll('input:checked')].map(x => x.value);
          $('erro').textContent = '';
        };
        lista.append(el('label', {}, inp, el('span', {}, o)));
      });
      caixa.append(lista);
    }
    $('pergunta').replaceChildren(caixa);
  }

  function falta() {
    const q = P[i];
    if (!q.campos) return '';
    // Só nome, WhatsApp e Instagram são obrigatórios; o resto pode ficar em branco.
    for (const [nome, rot] of q.campos) if (OBRIGATORIOS.includes(nome) && !(r[nome] || '').trim()) return `Preencha: ${rot}.`;
    if (q.campos?.some(c => c[0] === 'instagram')) {
      const usuario = r.instagram.trim().replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '').replace(/[/?].*$/, '').replace(/^@/, '');
      if (!/^[\w.]{2,30}$/.test(usuario)) return 'Confira o Instagram. Ex.: @suaclinica';
    }
    if (q.id === 'contato') {
      const d = r.whatsapp.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
      if (!/^[1-9]{2}\d{8,9}$/.test(d)) return 'Confira o WhatsApp com DDD.';
    }
    return '';
  }

  const texto = () => 'Olá! Respondi o diagnóstico no site da Art Code.\n\n' +
    Object.keys(rotulos).map(k => `${rotulos[k]}: ${[].concat(r[k] || '-').join(', ')}`).join('\n');

  function final(titulo, msg, ...extra) {
    $('f').hidden = true;
    $('fim').hidden = false;
    $('fim').replaceChildren(el('div', { className: 'ok' }, '✓'), el('h1', {}, titulo), el('p', { className: 'lead' }, msg), ...extra);
  }

  async function enviar() {
    const { planilha, whatsapp } = ARTCODE;
    const zap = whatsapp && el('a', { className: 'botao grande', href: `https://wa.me/${whatsapp}?text=${encodeURIComponent(texto())}`, target: '_blank', rel: 'noopener' }, 'Enviar pelo WhatsApp →');
    let salvo = false;
    if (planilha) {
      $('seguir').disabled = true; $('seguir').textContent = 'Enviando…';
      try {
        const dados = Object.fromEntries(Object.entries(r).map(([k, v]) => [k, [].concat(v).join(', ')]));
        const resp = await fetch(planilha, { method: 'POST', body: JSON.stringify(dados), signal: AbortSignal.timeout(15000) });
        salvo = (await resp.json()).ok === true;
      } catch { salvo = false; }
      $('seguir').disabled = false; $('seguir').textContent = 'Enviar →';
    }
    if (salvo) return final('Recebemos, obrigado!', 'Vamos analisar e chamar você no WhatsApp.', ...(zap ? [zap] : []));
    if (zap) return final('Falta um toque', 'Suas respostas só chegam depois que você enviar a mensagem no WhatsApp.', zap);
    if (planilha) { $('erro').textContent = 'Não foi possível enviar. Tente de novo.'; return; }
    // Site ainda sem destino configurado: nunca fingir que o lead foi enviado.
    const copiar = el('button', { type: 'button', className: 'botao' }, 'Copiar respostas');
    copiar.onclick = () => navigator.clipboard.writeText(texto()).then(() => { copiar.textContent = 'Copiado ✓'; });
    final('Envio ainda não configurado', 'Nada foi enviado. Preencha whatsapp ou planilha em js/config.js.', el('pre', {}, texto()), copiar);
  }

  $('f').addEventListener('submit', e => {
    e.preventDefault();
    const erro = falta();
    if (erro) { $('erro').textContent = erro; return; }
    if (i < P.length - 1) { i++; desenhar(); } else enviar();
  });
  $('voltar').onclick = () => { if (i) { i--; desenhar(); } };
  $('comecar').onclick = () => { $('intro').hidden = true; $('f').hidden = false; desenhar(); scrollTo(0, 0); };
})();
