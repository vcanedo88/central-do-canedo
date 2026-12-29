// Lista os clubes citados no site que ainda não têm escudo. Uso: node ferramentas/faltando.js
const path = require('path'), R = f => path.join(__dirname, '..', f);
global.window = {}; ['dados.js', 'escudos.js', 'mercado.js'].forEach(f => require(R(f)));
const TT = window.TT, M = window.MERCADO, E = Object.assign({}, TT.escudos, window.ESCUDOS);
const semAc = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const limpo = s => String(s || '').replace(/\s+(U\d\d|Sub-?\d\d|B|II)$/i, '').trim();
const ALI = {'vasco da gama': 'vasco', 'inter limeira': 'inter de limeira', 'nottingham forest': "nott'm forest"}; // igual a escudoDe() do index.html
const NADA = /^(sem clube|fim de carreira|desconhecido|pausa na carreira|-)$/i;
const nomes = new Set(), por = n => n && nomes.add(limpo(n));
M.itens.forEach(i => por(i.de)); (M.fora || []).forEach(i => por(i.para)); (M.vendas || []).forEach(i => por(i.para)); (M.melou || []).forEach(i => { por(i.de); por(i.para); });  [...(M.negocia || []), ...(M.recusou || [])].forEach(i => { por(i.de); (i.com || []).forEach(por); });
[...TT.entradas, ...TT.saidas].forEach(e => { por(e.o); por(e.c); });
TT.clubes.forEach(c => c.jog.forEach(j => por(j[8])));
const tem = n => { const a = semAc(n), k = ALI[a] || a; return TT.clubes.some(c => semAc(c.nome) === k) || E[k] || E[a]; };
console.log(JSON.stringify([...nomes].filter(n => n && !NADA.test(n) && !tem(n)).sort()));
