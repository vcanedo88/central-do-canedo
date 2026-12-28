/**
 * @OnlyCurrentDoc
 *
 * Central do Canedo: guarda os votos do "Vende ou não?", conta as trocas mais feitas e recebe as sugestões dos visitantes.
 * Fica dentro de uma planilha do Victor e só enxerga essa planilha (linha acima: não apague, é ela que limita a permissão).
 * Como ligar: 1) crie uma planilha nova (sheets.new) e abra Extensões > Apps Script; 2) apague o que estiver lá, cole este arquivo e salve;
 * 3) rode a função "configurar" e autorize; 4) Implantar > Nova implantação > App da Web, executar como "Eu", acesso "Qualquer pessoa";
 * 5) ponha a URL (termina em /exec) em PUB_URL, no index.html.
 * Não guarda nome, e-mail nem IP: só o voto e um número aleatório criado no navegador, para cada pessoa contar uma vez.
 */
var MINUTOS = 10;   // de quanto em quanto tempo os totais se refazem (na primeira consulta depois desse prazo)
var CLUBES = 'FLA PAL CRU FLU CAP BAH SAN CAM COR SAO VAS GRE MIR RBB VIT CFC NOV JUV FOR VIL BOT INT REM CHA CRB GOI SPT OPE SBE BSP ATH CUI NAU CEA CRI ACG MAR FER STC ILI'.split(' ');
var RE_UID = /^[a-z0-9]{12,32}$/, RE_VOTOS = /^\d{1,9}:[012](,\d{1,9}:[012]){0,69}$/, RE_RIVAIS = /^\d{1,9}(,\d{1,9}){0,2}$/;
var RE_LADO = '[A-Z]{3}-\\d{1,9}e?(\\.\\d{1,9}e?){0,9}(_\\d{1,2}(\\.5)?)?', RE_TROCA = new RegExp('^' + RE_LADO + '~' + RE_LADO + '$');

function configurar() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), cab = {votos: ['quando', 'pessoa', 'clube', 'votos', 'rivais'], trocas: ['quando', 'pessoa', 'troca'], totais: ['chave', 'dados'], sugestoes: ['quando', 'pessoa', 'tipo', 'clube', 'mensagem', 'nome']};
  Object.keys(cab).forEach(function (n) { if (!ss.getSheetByName(n)) ss.insertSheet(n).appendRow(cab[n]); });
  recalcular();
}
function aba_(n) { return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(n); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

// atenção: "c" e "sid" são nomes de parâmetro reservados pelo Google (a chamada falha); por isso o clube vai em "clube"
function doGet(e) {
  var p = (e && e.parameter) || {};
  try {
    if (p.a === 'tot') return CLUBES.indexOf(p.clube) < 0 ? json_({ok: false}) : json_(le_(p.clube));
    if (p.a === 'top') return json_(le_('TOP'));
    if (!RE_UID.test(p.u || '')) return json_({ok: false});
    if (p.a === 'vnv') {
      if (CLUBES.indexOf(p.clube) < 0 || (p.v && !RE_VOTOS.test(p.v)) || (p.r && !RE_RIVAIS.test(p.r))) return json_({ok: false});   // sem voto nem rival = a pessoa apagou a lista
      return json_({ok: grava_('votos', [new Date(), p.u, p.clube, p.v || '', p.r || ''])});
    }
    if (p.a === 'troca') {
      if (String(p.k || '').length > 220 || !RE_TROCA.test(p.k || '')) return json_({ok: false});
      return json_({ok: grava_('trocas', [new Date(), p.u, p.k])});
    }
  } catch (err) { return json_({ok: false}); }
  return json_({ok: false});
}
// caixa de sugestões (POST): só o Victor lê, na aba "sugestoes" da planilha; nada volta para o site. Até 5 por pessoa e 300 no total por dia
function doPost(e) {
  try {
    var p = JSON.parse((e && e.postData && e.postData.contents) || '{}'), T = {erro: 'Dado errado', falta: 'Faltou alguém', ideia: 'Ideia', critica: 'Crítica'};
    var msg = String(p.msg || '').trim(), nome = String(p.nome || '').trim().slice(0, 60);
    if (p.a !== 'sug' || !RE_UID.test(p.u || '') || !T[p.tipo] || (p.clube && CLUBES.indexOf(p.clube) < 0) || msg.length < 10 || msg.length > 800) return json_({ok: false});
    if (!aba_('sugestoes')) SpreadsheetApp.getActiveSpreadsheet().insertSheet('sugestoes').appendRow(['quando', 'pessoa', 'tipo', 'clube', 'mensagem', 'nome']);
    var C = CacheService.getScriptCache(), dia = new Date().toISOString().slice(0, 10), kp = 's_' + dia + p.u, kt = 's_' + dia, n = +C.get(kp) || 0, tot = +C.get(kt) || 0;
    if (n >= 5 || tot >= 300) return json_({ok: false, erro: 'limite'});
    var ok = grava_('sugestoes', [new Date(), p.u, T[p.tipo], p.clube || '', texto_(msg), texto_(nome)]);
    if (ok) { C.put(kp, String(n + 1), 21600); C.put(kt, String(tot + 1), 21600); }
    return json_({ok: ok});
  } catch (err) { return json_({ok: false}); }
}
function texto_(x) { return /^[=+\-]/.test(x) ? "'" + x : x; }   // texto do público nunca vira fórmula na planilha
function grava_(aba, linha) {
  var L = LockService.getScriptLock();
  if (!L.tryLock(10000)) return false;   // fila cheia: o site guarda e manda de novo depois
  try { var s = aba_(aba), n = s.getLastRow() + 1; s.getRange(n, 1, 1, linha.length).setNumberFormat('@').setValues([linha.map(function (x) { return x instanceof Date ? x.toISOString() : x; })]); SpreadsheetApp.flush(); return true; }
  finally { L.releaseLock(); }
}
function le_(chave) {
  refaz_();
  var C = CacheService.getScriptCache(), t = C.get('t_' + chave);
  if (!t) {
    var L = aba_('totais').getDataRange().getValues();
    for (var i = 1; i < L.length; i++) if (L[i][0] === chave) t = L[i][1];
    t = t || JSON.stringify(chave === 'TOP' ? {ok: true, mont: []} : {ok: true, n: 0, v: {}, q: {}});
    C.put('t_' + chave, t, 600);
  }
  return JSON.parse(t);
}
// uma consulta por vez refaz os totais vencidos; as outras seguem com os números que já existem
function refaz_() {
  var P = PropertiesService.getScriptProperties(), venceu = function () { return Date.now() - (+P.getProperty('QUANDO') || 0) > MINUTOS * 60000; };
  if (!venceu()) return;
  var L = LockService.getScriptLock(); if (!L.tryLock(50)) return;
  try { if (venceu()) { P.setProperty('QUANDO', String(Date.now())); recalcular(); } } finally { L.releaseLock(); }
}
/** Refaz os totais. Vale o último envio de cada pessoa em cada clube, e cada pessoa conta uma vez por troca. */
function recalcular() {
  var P = PropertiesService.getScriptProperties(), sv = aba_('votos'), st = aba_('trocas'), marca = 'v2/' + sv.getLastRow() + '/' + st.getLastRow();
  if (P.getProperty('MARCA') === marca) return;
  var V = sv.getDataRange().getValues(), T = st.getDataRange().getValues(), ult = {}, i;
  for (i = 1; i < V.length; i++) ult[V[i][1] + '|' + V[i][2]] = V[i];
  var tot = {}, req = {};
  Object.keys(ult).forEach(function (k) {
    var r = ult[k], c = tot[r[2]] = tot[r[2]] || {ok: true, n: 0, v: {}, q: {}};
    if (r[3]) { c.n++; String(r[3]).split(',').forEach(function (x) { var y = x.split(':'); (c.v[y[0]] = c.v[y[0]] || [0, 0, 0])[+y[1]]++; }); }
    var ja = {}; if (r[4]) String(r[4]).split(',').forEach(function (id) { if (!ja[id]) { ja[id] = 1; req[id] = (req[id] || 0) + 1; } });
  });
  Object.keys(tot).forEach(function (c) { Object.keys(tot[c].v).forEach(function (id) { if (req[id]) tot[c].q[id] = req[id]; }); });
  var vis = {}, cont = {};
  for (i = 1; i < T.length; i++) { var q = T[i][1] + '|' + T[i][2]; if (!vis[q]) { vis[q] = 1; cont[T[i][2]] = (cont[T[i][2]] || 0) + 1; } }
  // ult: as 20 últimas trocas diferentes, da mais nova para a mais antiga; tot e pes: quantas trocas diferentes e quantas pessoas
  var ultT = [], jaT = {}, pess = {};
  for (i = T.length - 1; i > 0; i--) { pess[T[i][1]] = 1; if (!jaT[T[i][2]]) { jaT[T[i][2]] = 1; if (ultT.length < 20) ultT.push([T[i][2], cont[T[i][2]]]); } }
  tot.TOP = {ok: true, mont: Object.keys(cont).map(function (k) { return [k, cont[k]]; }).filter(function (x) { return x[1] > 1; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 40), ult: ultT, tot: Object.keys(cont).length, pes: Object.keys(pess).length};
  var linhas = [['chave', 'dados']].concat(Object.keys(tot).map(function (k) { return [k, JSON.stringify(tot[k])]; })), s = aba_('totais');
  s.clearContents(); s.getRange(1, 1, linhas.length, 2).setNumberFormat('@').setValues(linhas); SpreadsheetApp.flush();
  var m = {}; Object.keys(tot).forEach(function (k) { m['t_' + k] = JSON.stringify(tot[k]); });
  CacheService.getScriptCache().putAll(m, 1200);
  P.setProperty('MARCA', marca);
}
