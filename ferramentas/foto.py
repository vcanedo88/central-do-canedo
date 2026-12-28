#!/usr/bin/env python3
"""Coloca uma foto (do Drive do Victor) no site, no padrão: rosto, fundo branco, 128 x 128.
Uso: python3 ferramentas/foto.py CHAVE ARQUIVO [--corte TOPO,BASE,CENTRO] [--trocar] [--gravar]
  CHAVE     id do Transfermarkt, tec-COD (técnico) ou x-nome, como em TT.fotos
  --corte   para foto que não é só o rosto: linha do topo do cabelo, linha logo abaixo do queixo/gola e coluna do centro do rosto, em pixels do original
  --trocar  a chave já tem foto e ela deve ser substituída (só a pedido do Victor)
  --gravar  grava de verdade; SEM ela, só sai a prévia
1º rode sem --gravar e OLHE a prévia /tmp/foto-CHAVE.png; se não ficou boa, ajuste o --corte e repita (nada foi gravado, não precisa de git checkout, que apagaria as fichas da ronda em dados.js).
2º rode de novo com --gravar: grava a folha fotos/fN.webp e a chave fotos de dados.js.
Foto com fundo colorido precisa do rembg: python3 -m venv /tmp/venv && /tmp/venv/bin/pip install -q "rembg[cpu]" pillow
e rode com /tmp/venv/bin/python (o modelo, de uns 180 MB, baixa do GitHub na primeira vez)."""
import json, os, sys
from PIL import Image
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
a = sys.argv[1:]
corte = [int(x) for x in a[a.index('--corte') + 1].split(',')] if '--corte' in a else None
chave, arq = a[0], a[1]
assert chave.isdigit() or chave.startswith(('tec-', 'x-')), 'chave inválida: ' + chave
D = os.path.join(B, 'dados.js')
txt = open(D, encoding='utf8').read()
T = json.loads(txt[len('window.TT='):].rstrip().rstrip(';')); F = T['fotos']
if chave in F and '--trocar' not in a: sys.exit('já tem foto: ' + chave)
im = Image.open(arq).convert('RGBA')
w, h = im.size
alfa = im.getchannel('A')
if alfa.getextrema()[0] > 250:   # sem transparência: fundo branco serve; colorido, remove
    borda = [im.getpixel((x, y))[:3] for x in (0, w - 1) for y in range(0, h // 2, 3)] + [im.getpixel((x, 0))[:3] for x in range(0, w, 3)]
    if sum(min(p) > 243 for p in borda) < 0.93 * len(borda):
        try: from rembg import remove, new_session
        except ImportError: sys.exit('fundo colorido: instale o rembg (veja o cabeçalho deste arquivo)')
        im = remove(im.convert('RGB'), session=new_session('isnet-general-use'), alpha_matting=True, alpha_matting_foreground_threshold=240, alpha_matting_background_threshold=15, alpha_matting_erode_size=6).convert('RGBA')
if corte:
    t, b, cx = corte; s = b - t; cr = im.crop((max(0, cx - s // 2), max(0, t), min(w, cx + s // 2), min(h, b))); pos = (max(0, s // 2 - cx), 0)
else:
    bb = im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox(); cr = im.crop(bb); s = max(cr.size); pos = ((s - cr.width) // 2, s - cr.height)
q = Image.new('RGBA', (s, s), (255,) * 4); q.alpha_composite(cr, pos)
q = q.convert('RGB').resize((128, 128), Image.LANCZOS)
q.resize((384, 384), Image.LANCZOS).save(f'/tmp/foto-{chave}.png')
print('prévia: /tmp/foto-%s.png (original %d x %d)' % (chave, w, h))
if '--gravar' not in a: print('NADA GRAVADO ainda. Olhe a prévia e, se estiver boa, rode de novo com --gravar. Não use git checkout em dados.js: apagaria as fichas desta ronda.'); sys.exit()
if chave in F: f, n = F[chave]; T['fotov'] = T.get('fotov', 0) + 1   # mesma casa: muda a versão para o navegador baixar de novo
else:
    f = max(v[0] for v in F.values()); n = max(v[1] for v in F.values() if v[0] == f) + 1
    if n > 63: f, n = f + 1, 0
p = os.path.join(B, 'fotos', f'f{f}.webp')
sh = Image.open(p).convert('RGB') if os.path.exists(p) else Image.new('RGB', (1024, 1024), 'white')
sh.paste(q, (n % 8 * 128, n // 8 * 128)); sh.save(p, quality=92, method=6)
F[chave] = [f, n]
open(D, 'w', encoding='utf8').write('window.TT=' + json.dumps(T, separators=(',', ':'), ensure_ascii=False) + ';\n')
print('gravada em fotos/f%d.webp, posição %d; publique dados.js e fotos/f%d.webp' % (f, n, f))
