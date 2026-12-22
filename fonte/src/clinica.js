// A clínica fictícia: um site completo, com fotos, montado com o nome e a cor de quem visita.
// As fotos foram geradas para demonstração. Não há paciente real nem resultado de tratamento.
import { ico } from './ui.js';

const foto = (n, alt = '', extra = '') => `<img src="./fotos/${n}.webp" alt="${alt}" decoding="async" ${extra}>`;
const tratamentos = [
  ['Implante unitário', 'Repõe um dente, com uma coroa presa ao implante.'],
  ['Prótese sobre implante', 'Dentes fixados sobre implantes, para quem perdeu vários.'],
  ['Prótese total', 'Removível, para quem perdeu todos os dentes de uma arcada.'],
];
export const siteClinica = (tipo = 'cel') => `
<div class="cs ${tipo}" data-cs>
  <div class="cs-abre" aria-hidden="true"><span class="cs-mono" data-inicial></span><b data-nome></b><i></i><small>Implante e prótese em <span data-bairro></span></small></div>
  <div class="cs-hero">${foto(tipo === 'pc' ? 'conversa' : 'conversa-m')}
    <div class="cs-nav"><p><span class="cs-mono" data-inicial></span><b data-nome></b></p>${tipo === 'pc' ? '<p class="cs-links"><span>Quem atende</span><span>Primeira consulta</span><span>Tratamentos</span><span>A clínica</span></p><span class="cs-b">Marcar consulta</span>' : '<span class="cs-menu"><i></i><i></i></span>'}</div>
    <div class="cs-ht"><strong class="cs-h1">Entenda cada etapa antes de decidir.</strong>
      <p>Implante e prótese em <span data-bairro></span>, São Paulo. Na primeira consulta, a gente conversa, examina e explica.</p>
      <span class="cs-b">${ico('zap')}Marcar pelo WhatsApp</span></div>
  </div>
  <section class="cs-quem" data-parte="quem"><div class="cs-ret">${foto('dentista')}</div>
    <div><strong class="cs-h2" data-dentista></strong><p>Cirurgiã-dentista. Atende implante e prótese, da primeira conversa ao acompanhamento.</p>
      <ul><li><b>Registro</b><span>CRO-SP, com o número à vista</span></li><li><b>Formação</b><span>Prótese dentária e implantodontia</span></li><li><b>Atendimento</b><span>Segunda a sexta, com hora marcada</span></li></ul></div></section>
  <section class="cs-cons" data-parte="consulta"><strong class="cs-h2">Como é a primeira consulta</strong>
    <div class="cs-cons-g"><div class="cs-cf">${foto('modelo')}</div>
      <ol><li><b>Conversa</b><span>O que incomoda, o que você já fez e o que espera.</span></li><li><b>Avaliação</b><span>O exame e as imagens necessárias para o seu caso.</span></li><li><b>Plano</b><span>As opções explicadas, com o valor e o que está incluído.</span></li></ol></div></section>
  <section class="cs-trat" data-parte="trat"><strong class="cs-h2">Tratamentos</strong>
    <div>${tratamentos.map(([a, b]) => `<p><b>${a}</b><span>${b}</span><i>${ico('seta')}</i></p>`).join('')}</div></section>
  <section class="cs-lugar"><strong class="cs-h2">Conheça a clínica antes de vir</strong>
    <div class="cs-mos"><span>${foto('recepcao')}<em>Recepção</em></span><span>${foto('sala')}<em>Sala de atendimento</em></span><span>${foto('fachada')}<em>Entrada, à noite</em></span></div></section>
  <section class="cs-fim" data-parte="marcar"><strong class="cs-h2">Marque a sua primeira consulta</strong><p>A recepção responde pelo WhatsApp e já sugere um horário.</p><span class="cs-b claro">${ico('zap')}Abrir o WhatsApp</span>
    <div class="cs-end"><span>${ico('pino')}<span><span data-bairro></span>, São Paulo</span></span><span>${ico('hora')}Segunda a sexta, 9h às 19h</span></div></section>
  <div class="cs-pe"><b data-nome></b><span>Responsável técnico e CRO no rodapé</span></div>
  ${tipo === 'cel' ? `<div class="cs-barra"><span><b>Marcar consulta</b><small>Fale com a recepção</small></span><i>${ico('zap')}</i></div>` : ''}
</div>`;

export const linkBio = () => `
<div class="cs cel lb" data-cs>
  <div class="lb-foto">${foto('dentista')}</div>
  <div class="lb-id"><span class="cs-mono" data-inicial></span><b data-nome></b><small>Implante e prótese em <span data-bairro></span></small></div>
  <div class="lb-l"><p class="p1"><i>${ico('zap')}</i><span><b>Marcar consulta</b><small>Fale com a recepção</small></span></p>
    <p><i>${ico('hora')}</i><span><b>Como é a primeira consulta</b><small>Conversa, avaliação e plano</small></span></p>
    <p><i>${ico('pessoa')}</i><span><b>Quem atende</b><small>Formação e CRO</small></span></p>
    <p><i>${ico('pino')}</i><span><b>Como chegar</b><small><span data-bairro></span>, São Paulo</small></span></p></div>
  <strong class="cs-h2">A clínica por dentro</strong>
  <div class="lb-tira"><div>${['recepcao', 'sala', 'fachada', 'recepcao', 'sala', 'fachada'].map((n) => foto(n)).join('')}</div></div>
</div>`;

export const perfilGoogle = () => `
<div class="gg"><div class="gg-busca">${ico('lupa')}<span>implante dentário <span data-bairro></span></span></div>
  <div class="gg-fotos">${foto('fachada')}${foto('recepcao')}${foto('sala')}</div>
  <div class="gg-inf"><b data-nome></b><small>Clínica odontológica</small>
    <div class="gg-bts"><span class="on">Site</span><span class="on">WhatsApp</span><span>Rotas</span><span>Ligar</span></div>
    <p>${ico('pino')}<span><span data-bairro></span>, São Paulo</span></p><p>${ico('hora')}<span>Segunda a sexta, 9h às 19h</span></p><p>${ico('pessoa')}<span>Implante, prótese sobre implante, prótese total</span></p></div></div>`;
