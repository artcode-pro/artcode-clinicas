// Regras do formulário, separadas para poderem ser testadas.
const DDD = new Set('11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99'.split(' '));
export function digitos(v) {
  let d = String(v).replace(/\D/g, '').replace(/^0+/, '');
  if (d.length > 11 && d.startsWith('55')) d = d.slice(2);
  return d.slice(0, 11);
}
export function mascara(v) {
  const d = digitos(v);
  if (d.length <= 2) return d;
  const corte = d.length > 10 ? 7 : 6;
  return `(${d.slice(0, 2)}) ${d.slice(2, corte)}${d.length > corte ? '-' + d.slice(corte) : ''}`;
}
// aceita celular (9 dígitos) e fixo (8), porque muita clínica usa WhatsApp Business no fixo
export function zapValido(v) {
  const d = digitos(v);
  return DDD.has(d.slice(0, 2)) && ((d.length === 11 && d[2] === '9') || (d.length === 10 && /[2-5]/.test(d[2])));
}
export function arroba(v) {
  const u = String(v).trim().replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '').replace(/^@/, '').split(/[/?#\s]/)[0];
  return u ? '@' + u.toLowerCase() : '';
}
export const instaValido = (v) => !String(v).trim() || /^@[a-z0-9._]{1,30}$/.test(arroba(v));
