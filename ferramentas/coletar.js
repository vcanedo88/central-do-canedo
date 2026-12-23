// Cole no javascript_tool, numa aba já aberta em https://pt.wikipedia.org . Troque NOMES (no máximo 4 por vez).
// Se o clube tiver outro nome na Wikipédia, use "Nome no site|Título do artigo" (ou "Nome no site|en:Article title").
// Para outro lote, recarregue a página antes de colar de novo.
// Mostra cada escudo em fundo branco e em fundo preto; depois tire UM screenshot (scale 1) e rode aplicar.py.
const NOMES = ['Deportivo Cali'];
const n0 = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const PAL = s => n0(s).split(' ').filter(p => p.length > 1 && !/^(fc|ec|sc|cf|ac|de|do|da|dos|del|la|el|club|clube|futebol|football|esporte)$/.test(p));
const api = (l, q) => fetch('https://' + l + '.wikipedia.org/w/api.php?origin=*&format=json&action=query&redirects=1&prop=pageimages|description|pageprops&ppprop=disambiguation&piprop=thumbnail|name&pithumbsize=500&pilicense=any&' + q).then(r => r.json()).then(j => Object.values((j.query || {}).pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0)));
const FUT = /futebol|football|soccer|f[uú]tbol|calcio|fu[sß]ball|esportiv|desportiv|sports? club|polideportivo/i, RUIM = /feminin|women|sub-|youth|academy|basquet|basket|futsal|\(desambigua|season|temporada|est[aá]dio|stadium|jogador|footballer|player|treinador|rivalidade|derby|torcida/i;
// só aceita clube de futebol, com imagem que não seja fotografia; na busca, o título precisa ter todas as palavras do nome
const serve = (p, nome, busca) => p.thumbnail && !(p.pageprops && 'disambiguation' in p.pageprops) && FUT.test(p.description || '') && !RUIM.test(p.title + ' ' + (p.description || '')) && !/\.jpe?g$/i.test(p.pageimage || '') && (!busca || PAL(nome).every(x => n0(p.title).split(' ').includes(x)));
const acha = async linha => {
  const [nome, art] = linha.split('|');
  if (art) { const m = art.match(/^([a-z]{2}):(.+)$/); const p = (await api(m ? m[1] : 'pt', 'titles=' + encodeURIComponent(m ? m[2] : art)))[0]; return p && p.thumbnail ? [nome, p] : [nome, null]; }
  for (const l of ['pt', 'en', 'es']) { const p = (await api(l, 'titles=' + encodeURIComponent(nome))).find(p => serve(p, nome)); if (p) return [nome, p]; }
  for (const l of ['pt', 'en', 'es']) { const p = (await api(l, 'generator=search&gsrlimit=6&gsrsearch=' + encodeURIComponent(nome + (l === 'en' ? ' football club' : ' futebol clube')))).find(p => serve(p, nome, true)); if (p) return [nome, p]; }
  return [nome, null];
};
const R = []; for (const x of NOMES.slice(0, 4)) R.push(await acha(x));
const caixa = document.createElement('div'); caixa.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#fff';
const espera = [];
R.forEach(([nome, p], i) => ['#fff', '#000'].forEach((cor, k) => {
  const d = document.createElement('div'); d.style.cssText = `position:absolute;left:${((i % 2) * 2 + k) * 25}%;top:${Math.floor(i / 2) * 50}%;width:25%;height:50%;background:${cor}`;
  if (p) { const im = new Image(); im.src = p.thumbnail.source; im.style.cssText = 'position:absolute;left:5%;top:5%;width:90%;height:90%;object-fit:contain'; espera.push(im.decode()); d.append(im); }
  caixa.append(d);
}));
document.documentElement.style.overflow = document.body.style.overflow = 'hidden'; // sem barra de rolagem, senão os fundos desalinham
document.body.append(caixa); await Promise.all(espera);
R.map(([nome, p], i) => i + ' ' + nome + ' => ' + (p ? p.title + ' (' + p.description + ') ' + p.pageimage : 'NÃO ACHEI')).join('\n');
