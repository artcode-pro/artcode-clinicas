/**
 * Grava os leads numa aba "Leads" da sua planilha Google.
 * 1. Planilha > Extensões > Apps Script > cole este código e salve.
 * 2. Implantar > Nova implantação > App da Web. Executar como: Eu. Acesso: Qualquer pessoa.
 * 3. Cole a URL /exec em js/config.js (campo "planilha").
 */
var CAMPOS = ['nome', 'whatsapp', 'clinica', 'bairro', 'area', 'origem', 'tem', 'atende', 'dor', 'sdr', 'instagram'];

function doPost(e) {
  var trava = LockService.getScriptLock();
  try {
    var d = JSON.parse(e.postData.contents);
    if (!d.nome || !d.whatsapp || !d.instagram) return saida_(false);
    trava.waitLock(20000);
    var livro = SpreadsheetApp.getActiveSpreadsheet();
    var aba = livro.getSheetByName('Leads') || livro.insertSheet('Leads');
    if (!aba.getLastRow()) aba.appendRow(['data'].concat(CAMPOS));
    var linha = [new Date()].concat(CAMPOS.map(function (c) {
      var v = String(d[c] || '').slice(0, 300);
      return /^[=+\-@]/.test(v) ? "'" + v : v; // impede fórmula injetada
    }));
    aba.appendRow(linha);
    return saida_(true);
  } catch (err) {
    console.error(err);
    return saida_(false);
  } finally {
    trava.releaseLock();
  }
}

function saida_(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(ContentService.MimeType.JSON);
}
