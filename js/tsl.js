(() => {
  const $ = id => document.getElementById(id);
  const $$ = s => [...document.querySelectorAll(s)];
  const trilho = $('trilho'), paineis = $$('.painel');
  const suave = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  let atual = 0, travaRoda = 0;

  // ---------- navegação lateral ----------
  paineis.forEach((p, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-label', p.dataset.nome); b.onclick = () => ir(i);
    $('pontos').appendChild(b);
  });
  function ir(i) {
    i = Math.max(0, Math.min(i, paineis.length - 1));
    trilho.scrollTo({ left: paineis[i].offsetLeft, behavior: suave });
    marcar(i);
  }
  function marcar(i) {
    atual = i;
    [...$('pontos').children].forEach((b, n) => b.classList.toggle('on', n === i));
    paineis.forEach((p, n) => { p.inert = n !== i; if (n === i) p.classList.add('visto'); });
    $('nome-painel').textContent = paineis[i].dataset.nome;
    $('ant').disabled = i === 0; $('prox').disabled = i === paineis.length - 1;
    if (i) $('dica-lado').hidden = true;
  }
  let fim;
  trilho.addEventListener('scroll', () => {
    clearTimeout(fim);
    fim = setTimeout(() => marcar(Math.round(trilho.scrollLeft / trilho.clientWidth)), 90);
  }, { passive: true });

  // A roda do mouse anda para o lado, mas só depois que o painel (ou a caixa interna) acabou de rolar.
  trilho.addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.ctrlKey) return;
    const dir = Math.sign(e.deltaY);
    for (let el = e.target; el && el !== trilho; el = el.parentElement) {
      const rola = el.scrollHeight - el.clientHeight > 2 && /auto|scroll/.test(getComputedStyle(el).overflowY);
      if (rola && (dir > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 2 : el.scrollTop > 0)) return;
    }
    e.preventDefault();
    const agora = Date.now();
    if (agora < travaRoda) { travaRoda = Math.max(travaRoda, agora + 180); return; } // absorve a inércia do trackpad
    if (Math.abs(e.deltaY) < 8) return;
    travaRoda = agora + 650; ir(atual + dir);
  }, { passive: false });

  $('ant').onclick = () => ir(atual - 1);
  $('prox').onclick = () => ir(atual + 1);
  $$('[data-ir]').forEach(b => b.onclick = () => ir(Number(b.dataset.ir)));
  document.addEventListener('keydown', e => {
    if (e.target.matches('input, .site')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); ir(atual + 1); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); ir(atual - 1); }
  });
  addEventListener('resize', () => trilho.scrollTo({ left: paineis[atual].offsetLeft }));

  // ---------- nome da clínica em todas as demonstrações ----------
  function nomear(valor) {
    const nome = valor.trim() || 'Sua Clínica';
    $$('[data-clinica]').forEach(el => { el.textContent = nome; });
    $$('[data-inicial]').forEach(el => { el.textContent = nome[0].toUpperCase(); });
    const slug = nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
    $('url').textContent = `${slug || 'suaclinica'}.com.br`;
    memoria.gravar('clinica', valor.trim());
  }
  $('clinica').value = memoria.ler('clinica') || '';
  $('clinica').oninput = e => nomear(e.target.value);
  nomear($('clinica').value);

  // ---------- demonstrações ----------
  const alternar = (attr, aplicar) => $$(`[data-${attr}]`).forEach(b => b.onclick = () => {
    $$(`[data-${attr}]`).forEach(x => x.setAttribute('aria-pressed', x === b));
    aplicar(b.dataset[attr]);
  });
  alternar('g', v => { $('google').dataset.modo = v; });
  alternar('ap', v => $('navegador').classList.toggle('cel', v === 'cel'));
  $$('[data-resp]').forEach(b => b.onclick = () => { $('resp').textContent = b.dataset.resp; });

  let tempo;
  $$('#perguntas button').forEach(b => b.onclick = () => {
    clearTimeout(tempo);
    const msgs = $('msgs');
    const bolha = (classe, texto) => {
      const p = document.createElement('p'); p.className = classe; p.textContent = texto;
      msgs.appendChild(p); msgs.scrollTop = msgs.scrollHeight; return p;
    };
    msgs.querySelectorAll('.digitando').forEach(x => x.remove());
    bolha('ele', b.dataset.q);
    const dig = bolha('ela digitando', '• • •');
    tempo = setTimeout(() => {
      dig.remove(); bolha('ela', b.dataset.a);
      $('status').textContent = b.dataset.s;
      $('ficha').classList.toggle('urgente', b.dataset.s.startsWith('Urgente'));
      $('ficha').classList.remove('nova'); void $('ficha').offsetWidth; $('ficha').classList.add('nova');
    }, 900);
  });

  marcar(0);
})();
