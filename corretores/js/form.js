(() => {
  const $ = id => document.getElementById(id);
  // id, pergunta, tipo, opções
  const P = [
    { id: 'atuacao', t: 'Como você trabalha hoje?', tipo: 'uma', op: ['Corretor autônomo', 'Corretor em imobiliária', 'Tenho minha imobiliária', 'Estou começando'] },
    { id: 'regiao', t: 'Onde você atua?', campos: [['cidade', 'Cidade e estado (opcional)', 'text'], ['bairros', 'Bairros ou regiões principais (opcional)', 'text'], ['creci', 'CRECI (opcional)', 'text'], ['instagram', 'Seu Instagram profissional', 'text']] },
    { id: 'imoveis', t: 'Que imóveis você mais quer vender ou alugar?', tipo: 'varias', op: ['Lançamentos', 'Usados residenciais', 'Alto padrão', 'Aluguel', 'Comerciais', 'Terrenos e rurais'] },
    { id: 'faixa', t: 'Qual a faixa de valor mais comum?', tipo: 'uma', op: ['Até R$ 300 mil', 'R$ 300 mil a R$ 700 mil', 'R$ 700 mil a R$ 1,5 milhão', 'Acima de R$ 1,5 milhão'] },
    { id: 'origem', t: 'De onde vêm seus clientes hoje?', tipo: 'varias', op: ['Portais imobiliários', 'Instagram', 'Indicação', 'Google', 'Anúncios', 'Placas e plantão'] },
    { id: 'dor', t: 'O que mais atrapalha suas vendas?', tipo: 'uma', op: ['Poucos contatos', 'Contatos curiosos, sem perfil', 'Demoro para responder', 'Dependo demais dos portais'] },
    { id: 'sdr', t: 'Quer avaliar também o SDR automatizado?', tipo: 'uma', op: ['Sim', 'Talvez, quero entender', 'Não, só as páginas e o Google'] },
    { id: 'contato', t: 'Para onde respondemos?', campos: [['nome', 'Seu nome profissional', 'text'], ['whatsapp', 'WhatsApp com DDD', 'tel']] }
  ];
  const rotulos = { atuacao: 'Atuação', cidade: 'Cidade', bairros: 'Bairros', creci: 'CRECI', instagram: 'Instagram', imoveis: 'Imóveis', faixa: 'Faixa de valor', origem: 'Clientes vêm de', dor: 'Incômodo', sdr: 'SDR', nome: 'Nome', whatsapp: 'WhatsApp' };
  const OBRIGATORIOS = ['nome', 'whatsapp', 'instagram'];
  const r = { nome: memoria.ler('marca') || '' };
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
          autocomplete: { nome: 'name', whatsapp: 'tel-national', cidade: 'address-level2' }[nome] || 'off' });
        if (nome === 'instagram') Object.assign(inp, { placeholder: '@seuperfil', autocapitalize: 'none', spellcheck: false });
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
      if (!/^[\w.]{2,30}$/.test(usuario)) return 'Confira o Instagram. Ex.: @seuperfil';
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
