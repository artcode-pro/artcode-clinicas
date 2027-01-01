(() => {
  const $ = id => document.getElementById(id);
  // id, pergunta, tipo, opções
  const P = [
    { id: 'atuacao', t: 'Como você trabalha hoje?', tipo: 'uma', op: ['Corretor autônomo', 'Corretor em imobiliária', 'Tenho minha imobiliária', 'Estou começando'] },
    { id: 'regiao', t: 'Onde você atua?', campos: [['uf', 'Estado onde atua', 'uf'], ['cidade', 'Cidade principal', 'text'], ['bairros', 'Bairros ou regiões principais (opcional)', 'text'], ['creci', 'CRECI (opcional)', 'text'], ['instagram', 'Seu Instagram profissional', 'text']] },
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

  // ---------- conferência de cidade e WhatsApp ----------
  const limpo = t => (t || '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const DDDS = '11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99'.split(' ');
  const cidadeOficial = () => (CIDADES[r.uf] || []).find(c => limpo(c) === limpo(r.cidade));
  // Confere o formato. Não prova que o número existe no WhatsApp.
  function numero(v) {
    const d = (v || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
    const resto = d.slice(2);
    if (!DDDS.includes(d.slice(0, 2)) || !/^(9\d{8}|[2-5]\d{7})$/.test(resto)) return '';
    if (/^9?(\d)\1{6,}$/.test(resto) || /^9?(12345678|87654321)$/.test(resto)) return '';
    return d;
  }
  const formatado = d => `(${d.slice(0, 2)}) ${d.slice(2, -4)}-${d.slice(-4)}`;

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
        const inp = tipo === 'uf' ? el('select', { name: nome }, el('option', { value: '' }, 'Escolha o estado'), ...Object.keys(CIDADES).map(u => el('option', { value: u }, u))) : el('input', { type: tipo, name: nome, value: r[nome] || '', maxLength: 80,
          autocomplete: { nome: 'name', whatsapp: 'tel-national', cidade: 'address-level2' }[nome] || 'off' });
        if (nome === 'instagram') Object.assign(inp, { placeholder: '@seuperfil', autocapitalize: 'none', spellcheck: false });
        const selo = el('small', { className: 'selo-campo' });
        const conferir = () => {
          const v = (r[nome] || '').trim();
          let ok = null, msg = '';
          if (nome === 'whatsapp' && v) { const d = numero(v); ok = !!d; msg = d ? `✓ Formato válido: ${formatado(d)}` : 'Número incompleto ou inválido'; }
          if (nome === 'cidade' && v) { const c = cidadeOficial(); ok = !!c; msg = c ? `✓ ${c} - ${r.uf}` : r.uf ? 'Escolha uma cidade da lista' : 'Escolha o estado primeiro'; }
          selo.textContent = msg; selo.classList.toggle('valido', ok === true);
        };
        const lista = nome === 'cidade' ? el('datalist', { id: 'lista-cidades' }) : '';
        const encher = () => lista && lista.replaceChildren(...(CIDADES[r.uf] || []).map(c => el('option', { value: c })));
        if (tipo === 'uf') inp.value = r.uf || '';
        if (lista) { inp.setAttribute('list', 'lista-cidades'); encher(); }
        inp.oninput = () => {
          $('erro').textContent = '';
          r[nome] = inp.value;
          if (tipo === 'uf') { r.cidade = ''; desenhar(); $('pergunta').querySelector('[name=cidade]').focus(); return; }
          conferir();
        };
        caixa.append(el('label', { className: 'campo' }, rot, inp, selo), lista);
        conferir();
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
    if (q.campos.some(c => c[0] === 'cidade')) {
      if (!r.uf) return 'Escolha o estado.';
      const cidade = cidadeOficial();
      if (!cidade) return 'Escolha uma cidade da lista do seu estado.';
      r.cidade = cidade;
    }
    if (q.id === 'contato' && !numero(r.whatsapp)) return 'Digite um WhatsApp real, com DDD.';
    return '';
  }

  const texto = () => 'Olá! Respondi o diagnóstico no site da Art Code.\n\n' +
    Object.keys(rotulos).map(k => `${rotulos[k]}: ${[].concat((k === 'cidade' ? `${r.cidade} - ${r.uf}` : r[k]) || '-').join(', ')}`).join('\n');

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
        Object.assign(dados, { cidade: `${r.cidade} - ${r.uf}`, whatsapp: numero(r.whatsapp) });
        const resp = await fetch(planilha, { method: 'POST', body: JSON.stringify(dados), signal: AbortSignal.timeout(15000) });
        salvo = (await resp.json()).ok === true;
      } catch { salvo = false; }
      $('seguir').disabled = false; $('seguir').textContent = 'Enviar →';
    }
    if (salvo && zap) return final('Falta confirmar seu número', 'Envie a mensagem abaixo pelo WhatsApp que você informou. É assim que sabemos que ele funciona.', zap);
    if (salvo) return final('Recebemos, obrigado!', 'Vamos analisar e chamar você no WhatsApp.');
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
