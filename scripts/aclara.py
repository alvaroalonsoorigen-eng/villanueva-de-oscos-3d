"""Aclara el arbolado lejano: junto a las casas se quedan todos; más lejos, uno de cada varios, para que el móvil vaya fluido."""
import json, math, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); P = R + '/public/data/pueblo.json'; d = json.load(open(P))
C = [(e['p'][0], e['p'][1]) for e in d['edificios'] if e['plantas']]; o = []; TOPE = 5000
q = sorted((min(math.hypot(a[0] - x, a[1] - z) for x, z in C), a) for a in d['arboles'])
def pasa(D, a, k): return D < 40 or (hash((a[0], a[1])) % 1000) / 1000 < min(1, (k / max(D, 1)) ** 1.2)
lo, hi = 1, 400
for _ in range(20):
    k = (lo + hi) / 2; n = sum(pasa(D, a, k) for D, a in q); lo, hi = (k, hi) if n < TOPE else (lo, k)
d['arboles'] = [a for D, a in q if pasa(D, a, lo)]; print('árboles', len(q), '->', len(d['arboles'])); json.dump(d, open(P, 'w'), ensure_ascii=False, separators=(',', ':'))
