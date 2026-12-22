import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { mascara, zapValido, arroba, instaValido, digitos } from '../src/validar.js';

// planilha de mentira, com o mínimo do SpreadsheetApp que o script usa
function planilha(linhas, { maxR = 50, maxC = 30, travaEtapa = false } = {}) {
  const g = Array.from({ length: maxR }, (_, r) => Array.from({ length: maxC }, (_, c) => linhas[r]?.[c] ?? ''));
  const aba = {
    g, getLastRow: () => g.reduce((m, r, i) => (r.some((x) => x !== '') ? i + 1 : m), 0),
    getLastColumn: () => g.reduce((m, r) => Math.max(m, r.reduce((a, x, i) => (x !== '' ? i + 1 : a), 0)), 0),
    getMaxRows: () => g.length, getMaxColumns: () => g[0].length,
    insertRowAfter: () => g.push(Array(g[0].length).fill('')), insertColumnAfter: () => g.forEach((r) => r.push('')),
    getRange: (r, c, h = 1, w = 1) => ({
      getValues: () => g.slice(r - 1, r - 1 + h).map((x) => x.slice(c - 1, c - 1 + w)),
      setValue(v) { if (travaEtapa && v === 'Novo lead') throw new Error('validação'); g[r - 1][c - 1] = v; return this; },
      setNumberFormat() { return this; }, clearContent() { g[r - 1][c - 1] = ''; },
    }),
  };
  const ctx = vm.createContext({ console: { error() {} }, SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheets: () => [aba], getSheetByName: () => aba }), flush() {} }, LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) }, ContentService: { MimeType: {}, createTextOutput: (t) => ({ setMimeType: () => JSON.parse(t) }) } });
  vm.runInContext(fs.readFileSync(new URL('./Codigo.gs', import.meta.url), 'utf8'), ctx);
  return { g, post: (d) => ctx.doPost({ postData: { contents: JSON.stringify(d) } }) };
}
const lead = { id: 'a1', nome: 'Ana', clinica: 'Clínica X', bairro: 'Santana', whatsapp: '5511912345678', instagram: '@x', decisor: 'Sou o dono', origem: 'Google, Indicação' };

test('planilha vazia ganha cabeçalho e o lead na linha 2', () => {
  const p = planilha([]); assert.equal(p.post(lead).ok, true);
  assert.deepEqual(p.g[0].slice(0, 5), ['Data', 'Nome', 'Clínica', 'Bairro', 'WhatsApp']); assert.equal(p.g[1][1], 'Ana'); assert.equal(p.g[1][8], 'Novo lead');
});
test('respeita colunas existentes, com outros nomes e outra ordem', () => {
  const p = planilha([['Status', 'TELEFONE', 'Nome', 'Observações'], ['Fechado', '1', 'Beto', 'oi']]); p.post(lead);
  assert.deepEqual(p.g[0].slice(0, 4), ['Status', 'TELEFONE', 'Nome', 'Observações']); assert.deepEqual(p.g[1].slice(0, 4), ['Fechado', '1', 'Beto', 'oi']);
  assert.deepEqual(p.g[2].slice(0, 4), ['Novo lead', '5511912345678', 'Ana', '']); assert.equal(p.g[0][4], 'Data');
});
test('ignora fórmulas arrastadas até o fim', () => {
  const p = planilha([['Nome', 'WhatsApp', 'Dias'], ['Beto', '1', 3], ['', '', 0], ['', '', 0]]); p.post(lead); assert.equal(p.g[2][0], 'Ana');
});
test('reenvio do mesmo pedido não duplica', () => { const p = planilha([]); p.post(lead); p.post(lead); assert.equal(p.g[2][1], ''); p.post({ ...lead, id: 'b2' }); assert.equal(p.g[2][1], 'Ana'); });
test('lista suspensa incompatível não perde o lead', () => { const p = planilha([], { travaEtapa: true }); assert.equal(p.post(lead).ok, true); assert.equal(p.g[1][1], 'Ana'); });
test('robô e dados incompletos não gravam', () => { const p = planilha([]); p.post({ ...lead, site_url: 'x' }); assert.equal(p.post({ ...lead, whatsapp: '1' }).ok, false); assert.equal(p.g[1].join(''), ''); });
test('planilha cheia ganha linha nova', () => { const p = planilha([['Nome', 'WhatsApp'], ['B', '1']], { maxR: 2 }); assert.equal(p.post(lead).ok, true); assert.equal(p.g[2][0], 'Ana'); });
test('WhatsApp e Instagram', () => {
  assert.equal(mascara('11912345678'), '(11) 91234-5678'); assert.equal(mascara('1123456789'), '(11) 2345-6789'); assert.equal(digitos('+55 (11) 91234-5678'), '11912345678');
  assert.equal(digitos('55991234567'), '55991234567'); assert.ok(zapValido('(11) 91234-5678')); assert.ok(zapValido('1123456789')); assert.ok(!zapValido('(10) 91234-5678')); assert.ok(!zapValido('1191234567'));
  assert.equal(arroba('https://www.instagram.com/Clinica.X/?hl=pt'), '@clinica.x'); assert.ok(instaValido('')); assert.ok(!instaValido('clínica!'));
});
