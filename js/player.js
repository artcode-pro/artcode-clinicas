(() => {
  const $ = id => document.getElementById(id);
  const v = $('video'), player = $('player'), menu = $('menu'), barra = $('barra');
  const C = ARTCODE, VELOCIDADES = [0.5, 1, 1.25, 1.5, 2];
  const ICONE_PLAY = 'M8 5v14l11-7z', ICONE_PAUSA = 'M7 5h4v14H7zm6 0h4v14h-4z';
  let maisLonge = 0, chave = '', ocioso, demo = false;
  let liberado = !C.travaAtiva || memoria.ler('liberado') === '1';

  // ---------- fonte do vídeo (cai na demonstração se a VSL ainda não existir) ----------
  function usarDemo() {
    if (demo) return;
    demo = true; $('demo').hidden = false;
    v.innerHTML = '<source src="video/demo.mp4" type="video/mp4"><source src="video/demo.webm" type="video/webm">';
    v.load();
  }
  const fonte = document.createElement('source');
  fonte.src = C.video; fonte.addEventListener('error', usarDemo);
  v.appendChild(fonte);
  v.addEventListener('error', usarDemo);
  if (C.capa) v.poster = C.capa;
  if (C.legenda) {
    const t = document.createElement('track');
    Object.assign(t, { kind: 'subtitles', srclang: 'pt-BR', label: 'Português', src: C.legenda, default: true });
    v.appendChild(t); $('menu-leg').hidden = false; $('leg').checked = true;
    $('leg').onchange = e => { v.textTracks[0].mode = e.target.checked ? 'showing' : 'hidden'; };
  }

  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const toast = msg => {
    $('toast').textContent = msg; $('toast').classList.add('on');
    clearTimeout(toast.t); toast.t = setTimeout(() => $('toast').classList.remove('on'), 1600);
  };

  v.addEventListener('loadedmetadata', () => {
    if (v.videoHeight > v.videoWidth) player.classList.add('vertical');
    player.style.setProperty('--prop', `${v.videoWidth} / ${v.videoHeight}`);
    chave = `pos_${demo ? 'demo' : C.video}_${Math.round(v.duration)}`;
    maisLonge = Number(memoria.ler(chave)) || 0;
    if (maisLonge > 0 && maisLonge < v.duration - 1) v.currentTime = maisLonge;
    pintar();
  });

  // ---------- portão ----------
  function pintar() {
    const d = v.duration || 0;
    $('tempo').textContent = `${fmt(v.currentTime)} / ${fmt(d)}`;
    $('atual').style.width = d ? `${v.currentTime / d * 100}%` : '0';
    $('visto').style.width = d ? `${maisLonge / d * 100}%` : '0';
    barra.setAttribute('aria-valuetext', $('tempo').textContent);
    const alvo = Math.max(d - C.faltando, 0);
    if (!liberado && d && maisLonge >= alvo - 0.25) { liberado = true; memoria.gravar('liberado', '1'); }
    const botao = $('avancar');
    if (liberado) {
      if (botao.classList.contains('travado')) {
        botao.classList.remove('travado'); botao.removeAttribute('aria-disabled');
        $('rotulo').textContent = 'Ver como funciona →';
        $('dica').textContent = 'Liberado. Sem pressa: o botão continua aqui.';
      }
    } else if (d && maisLonge > 0) {
      $('carga').style.width = `${Math.min(maisLonge / alvo * 100, 100)}%`;
      $('rotulo').textContent = `🔒 Libera em ${fmt(Math.ceil((alvo - maisLonge) / v.playbackRate))}`;
    }
  }
  $('avancar').addEventListener('click', e => {
    if (liberado) return;
    e.preventDefault();
    $('portao').classList.remove('nega'); void $('portao').offsetWidth; $('portao').classList.add('nega');
    if (v.paused) tocar();
  });

  // Só conta como assistido o que tocou em sequência; arrastar para a frente não vale.
  v.addEventListener('timeupdate', () => {
    if (!v.seeking && v.currentTime > maisLonge && v.currentTime - maisLonge < 2.5) {
      maisLonge = v.currentTime;
      if (chave) memoria.gravar(chave, maisLonge.toFixed(1));
    }
    pintar();
  });
  v.addEventListener('seeking', () => {
    if (!liberado && v.currentTime > maisLonge + 0.5) {
      v.currentTime = maisLonge; toast('Você pode voltar, mas ainda não pular.');
    }
  });
  v.addEventListener('ended', () => { if (!liberado && v.duration - maisLonge < 1) { liberado = true; memoria.gravar('liberado', '1'); pintar(); } });

  // ---------- controles ----------
  function tocar() { $('comecar').hidden = true; v.muted = false; return v.play().catch(() => { $('comecar').hidden = false; }); }
  const alternar = () => (v.paused ? tocar() : v.pause());
  const ir = t => { v.currentTime = Math.max(0, Math.min(t, liberado ? v.duration : maisLonge)); if (!liberado && t > maisLonge + 0.5) toast('Você pode voltar, mas ainda não pular.'); };

  function velocidade(x) {
    v.playbackRate = x; memoria.gravar('vel', x); toast(`Velocidade ${String(x).replace('.', ',')}x`);
    document.querySelectorAll('[data-vel]').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.vel) === x));
    pintar();
  }
  VELOCIDADES.forEach(x => {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.vel = x; b.textContent = x === 1 ? 'Normal' : `${String(x).replace('.', ',')}x`;
    $('menu-vel').appendChild(b);
  });
  document.querySelectorAll('[data-vel]').forEach(b => b.onclick = () => {
    const x = Number(b.dataset.vel);
    velocidade(b.classList.contains('vel') && v.playbackRate === x ? 1 : x);
  });

  function abrirMenu(sim) { menu.hidden = !sim; $('engrenagem').setAttribute('aria-expanded', sim); }
  $('engrenagem').onclick = e => { e.stopPropagation(); abrirMenu(menu.hidden); };
  document.addEventListener('click', e => { if (!menu.contains(e.target)) abrirMenu(false); });

  // Tela cheia do player inteiro. No iPhone (sem essa API) usa uma sobreposição, mantendo os controles.
  function telaCheia() {
    if (document.fullscreenElement) return document.exitFullscreen();
    if (player.classList.contains('falsa')) return player.classList.remove('falsa');
    if (player.requestFullscreen) player.requestFullscreen().catch(() => player.classList.add('falsa'));
    else player.classList.add('falsa');
  }

  $('comecar').onclick = tocar;
  $('play').onclick = alternar;
  v.onclick = alternar;
  v.ondblclick = telaCheia;
  $('tela').onclick = telaCheia;
  $('voltar10').onclick = () => ir(v.currentTime - 10);
  $('mudo').onclick = () => { v.muted = !v.muted; };
  $('volume').oninput = e => { v.volume = e.target.value; v.muted = v.volume === 0; };
  v.onvolumechange = () => { player.classList.toggle('sem-som', v.muted); $('volume').value = v.muted ? 0 : v.volume; };

  const estado = () => {
    $('play').querySelector('path').setAttribute('d', v.paused ? ICONE_PLAY : ICONE_PAUSA);
    player.classList.toggle('tocando', !v.paused); acordar();
  };
  v.onplay = v.onpause = estado;
  function acordar() {
    player.classList.remove('ocioso'); clearTimeout(ocioso);
    ocioso = setTimeout(() => { if (!v.paused && menu.hidden) player.classList.add('ocioso'); }, 2500);
  }
  ['pointermove', 'pointerdown', 'keydown'].forEach(ev => player.addEventListener(ev, acordar));

  const posicao = e => { const r = barra.getBoundingClientRect(); ir((e.clientX - r.left) / r.width * v.duration); };
  barra.addEventListener('pointerdown', e => { barra.setPointerCapture(e.pointerId); posicao(e); });
  barra.addEventListener('pointermove', e => { if (barra.hasPointerCapture(e.pointerId)) posicao(e); });

  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches('input, a')) return;
    const i = VELOCIDADES.indexOf(v.playbackRate);
    const acoes = {
      ' ': alternar, k: alternar, f: telaCheia, m: () => $('mudo').click(),
      ArrowLeft: () => ir(v.currentTime - 5), ArrowRight: () => ir(v.currentTime + 5),
      '<': () => velocidade(VELOCIDADES[Math.max(i - 1, 0)]),
      '>': () => velocidade(VELOCIDADES[Math.min(i + 1, VELOCIDADES.length - 1)]),
      Escape: () => { abrirMenu(false); player.classList.remove('falsa'); }
    };
    if (e.key === ' ' && e.target.matches('button')) return;
    if (acoes[e.key]) { e.preventDefault(); acoes[e.key](); }
  });

  pintar();
})();
