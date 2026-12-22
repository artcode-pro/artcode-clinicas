/**
 * Art Code: recebe o formulário do site e grava na sua planilha de CRM.
 * Instalação: crm/LEIA-ME.md
 */
var ABA = '';            // nome da aba do CRM. Vazio = primeira aba.
var ETAPA_INICIAL = 'Novo lead';
var AVISAR_EMAIL = '';   // opcional: seu e-mail, para receber um aviso a cada lead.

// Campo do site -> títulos de coluna que ele reconhece na sua planilha.
// O primeiro é o título criado quando a coluna não existe.
var COLUNAS = [
  ['data', ['Data', 'Data de entrada', 'Criado em']],
  ['nome', ['Nome', 'Nome do contato', 'Contato', 'Dentista', 'Responsável', 'Lead']],
  ['clinica', ['Clínica', 'Nome da clínica', 'Empresa']],
  ['bairro', ['Bairro', 'Região']],
  ['whatsapp', ['WhatsApp', 'Telefone', 'Celular', 'Fone', 'Número']],
  ['instagram', ['Instagram', 'Instagram da clínica', 'Insta']],
  ['decisor', ['Decide na clínica?', 'Decisor', 'É o dono?']],
  ['origem', ['Origem dos pacientes', 'De onde vêm os pacientes']],
  ['etapa', ['Etapa', 'Status', 'Fase', 'Situação']],
  ['utm_source', ['utm_source']],
  ['utm_medium', ['utm_medium']],
  ['utm_campaign', ['utm_campaign']],
  ['utm_content', ['utm_content']],
  ['id', ['ID do pedido']]
];

function doGet() { return resposta_({ ok: true, servico: 'Art Code CRM' }); }

function doPost(e) {
  var trava = LockService.getScriptLock();
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.site_url) return resposta_({ ok: true });              // robô caiu na armadilha
    if (!texto_(d.nome) || !texto_(d.clinica) || !/^\d{12,13}$/.test(texto_(d.whatsapp))) {
      return resposta_({ ok: false, erro: 'dados incompletos' });
    }
    trava.waitLock(20000);
    var gravou = gravar_(d);
    trava.releaseLock();
    if (gravou && AVISAR_EMAIL) avisar_(d);
    return resposta_({ ok: true });
  } catch (err) {
    try { trava.releaseLock(); } catch (x) {}
    console.error(err);
    return resposta_({ ok: false, erro: 'falha ao gravar' });
  }
}

function gravar_(d) {
  var livro = SpreadsheetApp.getActiveSpreadsheet();
  var aba = ABA ? livro.getSheetByName(ABA) : livro.getSheets()[0];
  if (!aba) throw new Error('Não existe a aba "' + ABA + '"');
  var mapa = mapear_(aba);

  var usadas = aba.getLastRow() - 1;
  if (usadas > 0 && texto_(d.id)) {
    var ids = aba.getRange(2, mapa.id, usadas, 1).getValues();
    for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(d.id)) return false; // reenvio
  }
  // primeira linha sem nome e sem WhatsApp: ignora fórmulas e listas já arrastadas até o fim
  var linha = 2;
  if (usadas > 0) {
    var nomes = aba.getRange(2, mapa.nome, usadas, 1).getValues();
    var fones = aba.getRange(2, mapa.whatsapp, usadas, 1).getValues();
    for (var j = usadas - 1; j >= 0; j--) if (String(nomes[j][0]) || String(fones[j][0])) { linha = j + 3; break; }
  }
  if (linha > aba.getMaxRows()) aba.insertRowAfter(aba.getMaxRows());

  COLUNAS.forEach(function (c) {
    var campo = c[0], celula = aba.getRange(linha, mapa[campo]);
    if (campo === 'data') return celula.setValue(new Date());
    var v = campo === 'etapa' ? ETAPA_INICIAL : texto_(d[campo]);
    if (!v) return;
    if (campo === 'etapa') {
      // se a sua coluna tem lista suspensa sem "Novo lead", não derruba o lead por isso
      try { celula.setValue(v); SpreadsheetApp.flush(); } catch (x) { celula.clearContent(); }
    } else {
      // formato de texto: ninguém injeta fórmula e o WhatsApp não vira número
      celula.setNumberFormat('@').setValue(v);
    }
  });
  SpreadsheetApp.flush();
  return true;
}

/** Descobre em que coluna vai cada campo. Só acrescenta colunas à direita, nunca move as suas. */
function mapear_(aba) {
  var total = aba.getLastColumn();
  var titulos = total ? aba.getRange(1, 1, 1, total).getValues()[0].map(limpo_) : [];
  var mapa = {}, usados = {};
  COLUNAS.forEach(function (c) {
    for (var k = 0; k < c[1].length && !mapa[c[0]]; k++) {
      var p = titulos.indexOf(limpo_(c[1][k]));
      if (p >= 0 && !usados[p]) { mapa[c[0]] = p + 1; usados[p] = true; }
    }
  });
  COLUNAS.forEach(function (c) {
    if (mapa[c[0]]) return;
    total++;
    if (total > aba.getMaxColumns()) aba.insertColumnAfter(aba.getMaxColumns());
    aba.getRange(1, total).setValue(c[1][0]);
    mapa[c[0]] = total;
  });
  return mapa;
}

function avisar_(d) {
  try {
    MailApp.sendEmail(AVISAR_EMAIL, 'Novo pedido de prévia: ' + texto_(d.clinica),
      [texto_(d.nome), texto_(d.clinica) + ', ' + texto_(d.bairro), 'https://wa.me/' + texto_(d.whatsapp), texto_(d.instagram), 'Decide? ' + texto_(d.decisor), 'Pacientes vêm de: ' + texto_(d.origem)].join('\n'));
  } catch (x) { console.error(x); } // o lead já está salvo
}
function texto_(v) { return v == null ? '' : String(v).trim().slice(0, 200); }
function limpo_(v) { return String(v).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' '); }
function resposta_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/** Rode uma vez no editor para autorizar e conferir as colunas. Grava um lead de teste. */
function testar() {
  gravar_({ id: 'teste-' + Date.now(), nome: 'TESTE (pode apagar)', clinica: 'Clínica de teste', bairro: 'Tatuapé', whatsapp: '5511900000000', instagram: '@teste', decisor: 'Sou o dono', origem: 'Indicação' });
}
