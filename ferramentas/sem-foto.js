// Lista jogadores que aparecem no site sem foto (Elencos, Livres, Mercado e vendas).
// Uso: node ferramentas/sem-foto.js          -> todos os que faltam
//      node ferramentas/sem-foto.js --novos  -> só os que ainda não estão em ferramentas/sem-foto-avisados.json
//      node ferramentas/sem-foto.js --gravar -> acrescenta os de agora ao avisados (depois de avisar o Victor)
const fs = require('fs'), path = require('path'), R = f => path.join(__dirname, '..', f);
global.window = {}; ['dados.js', 'mercado.js'].forEach(f => require(R(f)));
const TT = window.TT, M = window.MERCADO, F = TT.fotos || {};
const CL = {}; TT.clubes.forEach(c => CL[c.cod] = c);
// mesmo número que o site dá a contratação oficial sem id do Transfermarkt (index.html, aplicaMercado)
const hashId = it => { let h = 7; for (const x of it.c + it.n) h = (h * 31 + x.charCodeAt(0)) % 99999989; return 900000000 + h; };
const out = [], visto = new Set();
const add = (clube, n, id, onde) => { const k = (id || '') + '|' + n; if (visto.has(k)) return; visto.add(k); if (id && F[id]) return; out.push({chave: String(id || 'sem-id:' + n), n, clube, onde, id: id || null}); };
// quem saiu do elenco à mão (fora) ou foi vendido oficialmente não aparece mais no elenco
const saiu = new Set([...(M.fora || []), ...(M.vendas || []).filter(v => v.st === 'oficial')].filter(x => x.pid).map(x => x.c + '|' + x.pid));
TT.clubes.forEach(c => c.jog.forEach(j => { if (!saiu.has(c.cod + '|' + j[0])) add(c.nome, j[1], j[0], 'Elencos'); }));
const renov = new Set((M.itens || []).filter(it => it.st === 'renovou').map(it => it.pid));   // renovou: sai dos Livres
(TT.livres || []).filter(j => !renov.has(j[0])).forEach(j => add((CL[j[6]] || {}).nome || j[6], j[1], j[0], 'Livres'));
(M.itens || []).filter(it => it.st === 'oficial' || it.st === 'encaminhada').forEach(it => add((CL[it.c] || {}).nome || it.c, it.n, it.pid || it.foto || (it.st === 'oficial' ? hashId(it) : null), 'Mercado (' + it.st + ')'));
(M.vendas || []).forEach(v => add((CL[v.c] || {}).nome || v.c, v.n, v.pid, 'Venda (' + v.st + ')'));
(M.recusou || []).forEach(x => add((CL[x.c] || {}).nome || x.c, x.n, x.pid, 'Recusada'));
(M.melou || []).forEach(x => add((CL[x.c] || {}).nome || x.c, x.n, x.pid || x.foto, 'Melou'));
const arq = path.join(__dirname, 'sem-foto-avisados.json');
const av = fs.existsSync(arq) ? JSON.parse(fs.readFileSync(arq, 'utf8')) : [];
const arg = process.argv[2];
if (arg === '--gravar') { const s = new Set(av); out.forEach(x => s.add(x.chave)); fs.writeFileSync(arq, JSON.stringify([...s].sort(), null, 0) + '\n'); console.log(JSON.stringify({gravados: s.size})); }
else console.log(JSON.stringify(arg === '--novos' ? out.filter(x => !av.includes(x.chave)) : out, null, 1));
