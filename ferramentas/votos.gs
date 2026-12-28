/**
 * Central do Canedo: guarda os votos do "Vende ou não vende?" e conta as trocas mais feitas.
 * Roda no Google Apps Script da conta do Victor e grava numa planilha dele.
 * Como ligar: 1) script.google.com > Novo projeto, cole este arquivo; 2) rode a função "configurar" e autorize;
 * 3) Implantar > Nova implantação > App da Web, executar como "Eu", acesso "Qualquer pessoa"; 4) ponha a URL (termina em /exec) em PUB, no index.html.
 * Não guarda nome, e-mail nem IP: só o voto e um número aleatório criado no navegador, para cada pessoa contar uma vez.
 */
var CLUBES = 'FLA PAL CRU FLU CAP BAH SAN CAM COR SAO VAS GRE MIR RBB VIT CFC NOV JUV FOR VIL BOT INT REM CHA CRB GOI SPT OPE SBE BSP ATH CUI NAU CEA CRI ACG MAR FER STC ILI'.split(' ');
var RE_UID = /^[a-z0-9]{12,32}$/, RE_VOTOS = /^\d{1,9}:[012](,\d{1,9}:[012]){0,69}$/, RE_RIVAIS = /^\d{1,9}(,\d{1,9}){0,2}$/;
var RE_LADO = '[A-Z]{3}-\\d{1,9}e?(\\.\\d{1,9}e?){0,9}(_\\d{1,2}(\\.5)?)?', RE_TROCA = new RegExp('^' + RE_LADO + '~' + RE_LADO + '$');

function configurar() {
  var P = PropertiesService.getScriptProperties(), id = P.getProperty('PLANILHA');
  if (!id) {
    var ss = SpreadsheetApp.create('Central do Canedo – votos do público');
    ss.getSheets()[0].setName('votos').appendRow(['quando', 'pessoa', 'clube', 'votos', 'rivais']);
    ss.insertSheet('trocas').appendRow(['quando', 'pessoa', 'troca']);
    ss.insertSheet('totais').appendRow(['chave', 'dados']);
    P.setProperty('PLANILHA', ss.getId());
  }
  var tem = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'recalcular'; });
  if (!tem) ScriptApp.newTrigger('recalcular').timeBased().everyMinutes(10).create();
  recalcular();
}
function aba_(n) { return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('PLANILHA')).getSheetByName(n); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function doGet(e) {
  var p = (e && e.parameter) || {};
  try {
    if (p.a === 'tot') return CLUBES.indexOf(p.c) < 0 ? json_({ok: false}) : json_(le_(p.c));
    if (p.a === 'top') return json_(le_('TOP'));
    if (!RE_UID.test(p.u || '')) return json_({ok: false});
    if (p.a === 'vnv') {
      if (CLUBES.indexOf(p.c) < 0 || (p.v && !RE_VOTOS.test(p.v)) || (p.r && !RE_RIVAIS.test(p.r))) return json_({ok: false});   // sem voto nem rival = a pessoa apagou a lista
      return json_({ok: grava_('votos', [new Date(), p.u, p.c, p.v || '', p.r || ''])});
    }
    if (p.a === 'troca') {
      if (String(p.k || '').length > 220 || !RE_TROCA.test(p.k || '')) return json_({ok: false});
      return json_({ok: grava_('trocas', [new Date(), p.u, p.k])});
    }
  } catch (err) { return json_({ok: false}); }
  return json_({ok: false});
}
function grava_(aba, linha) {
  var L = LockService.getScriptLock();
  if (!L.tryLock(10000)) return false;   // fila cheia: o site guarda e manda de novo depois
  try { var s = aba_(aba), n = s.getLastRow() + 1; s.getRange(n, 1, 1, linha.length).setNumberFormat('@').setValues([linha.map(function (x) { return x instanceof Date ? x.toISOString() : x; })]); SpreadsheetApp.flush(); return true; }
  finally { L.releaseLock(); }
}
function le_(chave) {
  var C = CacheService.getScriptCache(), t = C.get('t_' + chave);
  if (!t) {
    var L = aba_('totais').getDataRange().getValues();
    for (var i = 1; i < L.length; i++) if (L[i][0] === chave) t = L[i][1];
    t = t || JSON.stringify(chave === 'TOP' ? {ok: true, mont: []} : {ok: true, n: 0, v: {}, q: {}});
    C.put('t_' + chave, t, 600);
  }
  return JSON.parse(t);
}
/** Refaz os totais (gatilho a cada 10 minutos). Vale o último envio de cada pessoa em cada clube, e cada pessoa conta uma vez por troca. */
function recalcular() {
  var P = PropertiesService.getScriptProperties(), sv = aba_('votos'), st = aba_('trocas'), marca = sv.getLastRow() + '/' + st.getLastRow();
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
  tot.TOP = {ok: true, mont: Object.keys(cont).map(function (k) { return [k, cont[k]]; }).filter(function (x) { return x[1] > 1; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 40)};
  var linhas = [['chave', 'dados']].concat(Object.keys(tot).map(function (k) { return [k, JSON.stringify(tot[k])]; })), s = aba_('totais');
  s.clearContents(); s.getRange(1, 1, linhas.length, 2).setNumberFormat('@').setValues(linhas); SpreadsheetApp.flush();
  var m = {}; Object.keys(tot).forEach(function (k) { m['t_' + k] = JSON.stringify(tot[k]); });
  CacheService.getScriptCache().putAll(m, 1200);
  P.setProperty('MARCA', marca);
}
