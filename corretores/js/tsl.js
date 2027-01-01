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
  $$('.segue').forEach(b => b.onclick = () => ir(atual + 1));
  document.addEventListener('keydown', e => {
    if (e.target.matches('input')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); ir(atual + 1); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); ir(atual - 1); }
  });
  addEventListener('resize', () => trilho.scrollTo({ left: paineis[atual].offsetLeft }));

  marcar(0);
})();
