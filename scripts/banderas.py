"""Lámina de las banderas, el reloj y las placas del Ayuntamiento: src/mundo/ayuntamiento.webp (2048 x 2048).
Uso: uv run --no-project --with playwright --with pillow python scripts/banderas.py CARPETA
CARPETA lleva Flag_of_Asturias.svg, Flag_of_Spain.svg y Flag_of_Europe.svg, bajados de Wikimedia Commons (dominio público).
El escudo de la placa es src/escudo.webp (SanchoPanzaXXI, CC BY-SA 4.0). El reloj y las placas están redibujados a partir de foto."""
import base64, io, math, os, sys
from playwright.sync_api import sync_playwright
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = sys.argv[1]
def dato(p, t): return f'data:{t};base64,' + base64.b64encode(open(p, 'rb').read()).decode()
H = ''.join(f'<img src="{dato(f"{D}/Flag_of_{n}.svg", "image/svg+xml")}" style="left:2px;top:{2 + i * 682}px;width:1020px;height:680px">' for i, n in enumerate(('Asturias', 'Spain', 'Europe')))
# Reloj: esfera blanca, romanos, minutería y aguja en las 6:35, como en la foto de Commons. Sin la marca del relojero.
g = lambda a, r: (500 + r * math.sin(math.radians(a)), 500 - r * math.cos(math.radians(a)))
S = '<circle cx="500" cy="500" r="498" fill="#d9a583"/><circle cx="500" cy="500" r="436" fill="#23282c"/><circle cx="500" cy="500" r="412" fill="#eef1f5"/><circle cx="500" cy="500" r="258" fill="none" stroke="#59636e" stroke-width="4"/><circle cx="500" cy="500" r="392" fill="none" stroke="#59636e" stroke-width="3"/><circle cx="500" cy="500" r="374" fill="none" stroke="#59636e" stroke-width="3"/>'
for k in range(60): (a, b), (c, d) = g(k * 6, 374), g(k * 6, 392); S += f'<path d="M{a} {b}L{c} {d}" stroke="#39434d" stroke-width="{9 if k % 5 == 0 else 3}"/>'
for k, t in enumerate(('XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI')): S += f'<text transform="rotate({k * 30} 500 500) translate(500 226) scale(.72 1)" text-anchor="middle" font-family="Times New Roman" font-weight="700" font-size="112" fill="#2f3943">{t}</text>'
def aguja(a, l, w): return f'<path transform="rotate({a} 500 500)" d="M{500 - w * .4} 560L{500 - w * .4} {500 - l * .55}L{500 - w * 1.5} {500 - l * .62}L500 {500 - l}L{500 + w * 1.5} {500 - l * .62}L{500 + w * .4} {500 - l * .55}L{500 + w * .4} 560Z" fill="#1d2226"/>'
H += f'<svg viewBox="0 0 1000 1000" style="left:1036px;top:2px;width:1000px;height:1000px">{S}{aguja(197.5, 230, 17)}{aguja(210, 330, 13)}<circle cx="500" cy="500" r="24" fill="#1d2226"/></svg>'
# Placa de la puerta.
H += f'<div style="left:1036px;top:1010px;width:480px;height:690px;background:#f3f4f7"><img src="{dato(R + "/src/escudo.webp", "image/webp")}" style="left:167px;top:50px;width:146px;height:193px"><p style="top:320px;font-size:53px">AYUNTAMIENTO</p><p style="top:510px;font-size:46px;line-height:58px">VILLANUEVA<br>DE OSCOS</p>' + ''.join(f'<i style="left:{x}px;top:{y}px"></i>' for x in (28, 430) for y in (28, 640)) + '</div>'
# Lápida: letra en relieve sobre piedra clara. La primera línea está muy gastada y el año se lee 1955.
H += '<div style="left:1036px;top:1710px;width:480px;height:330px;background:#b9c0c9"><b style="left:16px;top:22px;width:448px;height:225px"></b><b style="left:85px;top:240px;width:310px;height:66px"></b>' + ''.join(f'<q style="top:{t}px;font-size:{s}px">{x}</q>' for t, s, x in ((28, 50, 'CASA CONSISTORIAL'), (88, 46, '= DE ='), (160, 47, 'VILLANUEVA <small>DE</small> OSCOS'), (243, 52, 'AÑO DE 1955'))) + '</div>'
C = '*{margin:0;box-sizing:border-box}body{width:2048px;height:2048px;background:#888;position:relative}body *:not(svg *){position:absolute}p{width:100%;text-align:center;font:700 50px Arial;color:#23272d}p br,small{position:static!important}i{width:22px;height:22px;border-radius:50%;background:#aeb4bb;border:2px solid #7f868e}b{background:#d3d8de}q{quotes:none;white-space:nowrap;width:100%;text-align:center;font-family:"Arial Narrow",Arial;font-weight:700;color:#98a1ac;transform:scaleX(.86)}q::before,q::after{content:none}'
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome'); g = b.new_page(viewport={'width': 2048, 'height': 2048}); g.set_content(f'<style>{C}</style>{H}'); g.wait_for_timeout(1500)
    Image.open(io.BytesIO(g.screenshot())).convert('RGB').save(R + '/src/mundo/ayuntamiento.webp', quality=86, method=6); b.close()
print(os.path.getsize(R + '/src/mundo/ayuntamiento.webp') // 1024, 'KB')
