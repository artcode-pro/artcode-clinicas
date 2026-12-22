// Memória entre as páginas. Se o navegador bloquear o localStorage, segue sem salvar.
window.memoria = {
  ler(k) { try { return localStorage.getItem('ac_' + k); } catch { return null; } },
  gravar(k, v) { try { localStorage.setItem('ac_' + k, v); } catch { /* sem armazenamento */ } }
};

// Trava das páginas 2 e 3. É uma trava de navegação, não de segurança.
(() => {
  if (!document.body.hasAttribute('data-restrita')) return;
  if (!ARTCODE.travaAtiva || memoria.ler('liberado') === '1') return;
  location.replace('index.html');
})();
