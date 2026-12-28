#!/usr/bin/env python3
"""Gera a página e a imagem de prévia de cada clube: time/<clube>/index.html e time/<clube>/og.jpg.

Uso:  python3 ferramentas/paginas.py            (precisa de Playwright com Chrome ou Chromium)
Rode de novo só se um clube entrar, sair ou mudar de nome ou escudo. As rondas e as mudanças no index.html não precisam disto:
cada página carrega o index.html do momento e abre no clube. A imagem não leva números, para não envelhecer.
"""
import html, json, os, re, shutil, unicodedata
from pathlib import Path
from playwright.sync_api import sync_playwright

R = Path(__file__).resolve().parent.parent
SITE = 'https://vcanedo88.github.io/central-do-canedo/'
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()).strip('-')

PAG = '''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{t}</title>
<meta name="description" content="{d}">
<link rel="canonical" href="{u}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Central do Canedo">
<meta property="og:title" content="{t}">
<meta property="og:description" content="{d}">
<meta property="og:url" content="{u}">
<meta property="og:image" content="{u}og.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{u}og.jpg">
<link rel="icon" href="../../marca-c.png">
</head>
<body>
<h1>{t}</h1>
<p>{d}</p>
<p><a href="../../#clube/{s}">Abrir a Central do Canedo no {n}</a></p>
<script>
// carrega o site (index.html da raiz) e abre no clube, sem mudar de endereço
(async () => {{
  try {{
    const r = await fetch('../../index.html'); if (!r.ok) throw 0;
    const h = (await r.text()).replace(/<title>[^<]*<\\/title>/, () => document.querySelector('title').outerHTML + document.querySelector('link[rel=canonical]').outerHTML)
      .replace('<head>', () => '<head><base href="../../"><script>window.ROTA0="clube/{s}"<\\/script>');
    document.open(); document.write(h); document.close();
  }} catch (e) {{ location.replace('../../' + (location.hash || '#clube/{s}')); }}
}})();
</script>
</body>
</html>
'''
OG = '''<!DOCTYPE html><meta charset="utf-8"><base href="file://{r}/"><link rel="stylesheet" href="fonte.css"><style>
*{{box-sizing:border-box}}body{{margin:0;width:1200px;height:630px;background:#fff;font-family:Poppins;color:#1d1b22;border-top:16px solid #400078;display:flex;flex-direction:column;padding:44px 64px 40px}}
main{{flex:1;display:flex;align-items:center;gap:56px}}main img{{width:230px;height:230px;object-fit:contain}}
h1{{margin:0;font-size:{f}px;line-height:1.05;font-weight:700}}p{{margin:14px 0 0;font-size:40px;font-weight:500;color:#5b5765;line-height:1.25}}p b{{color:#400078;font-weight:700}}
footer{{display:flex;align-items:center;justify-content:space-between;border-top:2px solid #e6e3ea;padding-top:24px;font-size:30px;font-weight:700}}footer span:last-child{{display:flex;align-items:center;gap:16px;color:#400078}}footer img{{height:56px}}
</style><main><img src="{e}"><div><h1>{n}</h1><p><b>O mercado de 2027</b><br>Quem chega, quem sai e quem fica</p></div></main><footer><span>Central do Canedo</span><span>@vcanedo <img src="marca-c.png"></span></footer>'''

with sync_playwright() as p:
    exe = next((x for x in ('/usr/bin/google-chrome', '/usr/bin/chromium') if os.path.exists(x)), None)
    b = p.chromium.launch(executable_path=exe, args=['--no-sandbox', '--allow-file-access-from-files'])
    pg = b.new_page(viewport={'width': 1200, 'height': 630})
    pg.goto((R / 'README.md').as_uri())
    pg.add_script_tag(content=(R / 'dados.js').read_text(encoding='utf-8'))
    clubes = pg.evaluate('TT.clubes.map(c => ({nome: c.nome, cod: c.cod}))')
    shutil.rmtree(R / 'time', ignore_errors=True)
    tmp = R / '_og.html'
    for c in clubes:
        n, s = c['nome'], slug(c['nome']); d = R / 'time' / s; d.mkdir(parents=True)
        esc = R / 'escudos' / (n + '.png'); assert esc.exists(), esc
        t = f'{n} no mercado de 2027 · Central do Canedo'
        (d / 'index.html').write_text(PAG.format(t=html.escape(t), d=html.escape(f'Quem chega, quem sai e quem renovou no {n} para 2027, com o elenco completo e a ficha de cada jogador.'), u=SITE + 'time/' + s + '/', s=s, n=html.escape(n)), encoding='utf-8')
        tmp.write_text(OG.format(r=R, e=esc.as_uri(), n=html.escape(n), f=104 if len(n) < 11 else 84), encoding='utf-8')
        pg.goto(tmp.as_uri()); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(60)
        pg.screenshot(path=str(d / 'og.jpg'), type='jpeg', quality=86)
    tmp.unlink(); b.close()
    print(len(clubes), 'clubes')
