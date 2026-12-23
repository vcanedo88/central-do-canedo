#!/usr/bin/env python3
"""Recorta os escudos do screenshot feito com coletar.js e registra em escudos.js.
Uso: python3 ferramentas/aplicar.py SCREENSHOT "Nome no site 0" "Nome no site 1" ...   (mesma ordem do coletar.js; use "-" para pular um)
Precisa de: pip install pillow numpy"""
import sys, os, re, json, unicodedata
import numpy as np
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
im = Image.open(sys.argv[1]).convert('RGB'); W, H = im.size
arq = os.path.join(RAIZ, 'escudos.js'); t = open(arq, encoding='utf-8').read()
mapa = json.loads(t[t.index('{'):t.rindex('}') + 1])
sem = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c)).lower().strip()
for i, nome in enumerate(sys.argv[2:6]):
    if nome == '-': continue
    def cel(k):
        x, y = ((i % 2) * 2 + k) * W / 4, (i // 2) * H / 2
        return np.asarray(im.crop((round(x + W * .008), round(y + H * .015), round(x + W * .008) + int(W * .234), round(y + H * .015) + int(H * .47)))).astype(float)
    b, p = cel(0), cel(1)
    a = np.clip(1 - (b - p).mean(2) / 255, 0, 1); a[a < .06] = 0; a[a > .94] = 1        # transparência = diferença entre os dois fundos
    cor = np.where(a[..., None] > 0, p / np.maximum(a[..., None], .06), 0).clip(0, 255)
    ys, xs = np.where(a > .3)
    if len(ys) < 400: print('vazio, não gravei:', nome); continue
    r = Image.fromarray(np.dstack([cor, a * 255]).astype('uint8'), 'RGBA').crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    if (np.asarray(r)[..., 3] > 240).mean() > .995 and abs(r.width - r.height) > 3: print('ATENÇÃO, parece foto retangular, não gravei:', nome); continue
    r.thumbnail((64, 64), Image.LANCZOS); q = Image.new('RGBA', (64, 64)); q.paste(r, ((64 - r.width) // 2, (64 - r.height) // 2))
    f = re.sub(r'[^a-z0-9]+', '-', sem(nome)).strip('-') + '.png'
    q.save(os.path.join(RAIZ, 'escudos', 'outros', f)); mapa[sem(nome)] = f; print('ok', nome, '->', 'escudos/outros/' + f)
open(arq, 'w', encoding='utf-8').write(t[:t.index('{')] + json.dumps(dict(sorted(mapa.items())), ensure_ascii=False, indent=1) + ';\n')
