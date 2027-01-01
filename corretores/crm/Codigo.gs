/**
 * Leads dos corretores. Use em uma planilha SEPARADA da dos dentistas.
 * Extensões > Apps Script > cole, salve > Implantar > App da Web (Eu / Qualquer pessoa).
 * Cole a URL /exec em js/config.js.
 */
var CAMPOS = ['nome', 'whatsapp', 'instagram', 'atuacao', 'cidade', 'bairros', 'creci', 'imoveis', 'faixa', 'origem', 'dor', 'sdr'];

function doPost(e) {
  var trava = LockService.getScriptLock();
  try {
    var d = JSON.parse(e.postData.contents);
    if (!d.nome || !d.whatsapp || !d.instagram) return saida_(false);
    trava.waitLock(20000);
    var livro = SpreadsheetApp.getActiveSpreadsheet();
    var aba = livro.getSheetByName('Corretores') || livro.insertSheet('Corretores');
    if (!aba.getLastRow()) aba.appendRow(['data'].concat(CAMPOS));
    var linha = [new Date()].concat(CAMPOS.map(function (c) {
      var v = String(d[c] || '').slice(0, 300);
      return /^[=+\-@]/.test(v) ? "'" + v : v;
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
