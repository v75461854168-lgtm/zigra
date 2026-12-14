#!/usr/bin/env python3
"""Corrige os textos das artes geradas no Gemini e exporta os posts em 1080x1350.

As imagens originais ficam intactas em _src/originais/. Cada post recebe
"remendos" (áreas de fundo que cobrem o texto com erro: cor amostrada do
entorno ou clone de um trecho vizinho da própria imagem) e textos novos
compostos em HTML. A renderização é feita com Playwright (render.js).

uso: FONTS_DIR=/caminho/das/fontes python3 build_posts.py [saida]
Fontes (Google Fonts, OFL): Anton, DM Serif Display, Cinzel, Cormorant
Garamond, Fira Sans, Archivo Narrow, Oswald, Playfair Display, Libre Caslon.
"""
import json, os, subprocess, sys
from statistics import median
from PIL import Image, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ORIG = os.path.join(HERE, 'originais')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', 'png')
FONTS = os.environ['FONTS_DIR']

# ascendente, descendente, altura de maiúscula (fração do corpo) e arquivo p/ medir largura
M = {
    'Anton':    (1.176, .329, .859, 'Anton-Regular.ttf'),
    'DMSerif':  (1.036, .335, .660, 'DMSerifDisplay-Regular.ttf'),
    'Cinzel':   (.976, .372, .700, 'Cinzel[wght].ttf'),
    'Cormorant': (.924, .287, .625, 'CormorantGaramond[wght].ttf'),
    'Fira':     (.935, .265, .689, 'FiraSans-Regular.ttf'),
    'ArchivoN': (1.035, .312, .686, 'ArchivoNarrow[wght].ttf'),
    'Playfair': (1.082, .251, .708, 'PlayfairDisplay[wght].ttf'),
    'Inter':    (.969, .241, .7275, '/usr/share/fonts/opentype/inter/Inter-Regular.otf'),
}


def width(fam, text, size, weight=400):
    f = M[fam][3]
    f = f if f.startswith('/') else os.path.join(FONTS, f)
    ft = ImageFont.truetype(f, 200)
    if '[wght]' in f:
        ft.set_variation_by_axes([weight])
    return ft.getlength(text) * size / 200


def T(fam, text, x, cap_top, cap_h=None, color='#171717', size=None, fitw=None,
      right=None, weight=400, css=''):
    """Texto de uma linha posicionado pela linha de topo das maiúsculas."""
    a, d, c, _ = M[fam]
    if fitw:
        size = fitw / width(fam, text, 1, weight)
    elif size is None:
        size = cap_h / c
    top = cap_top - ((1 - (a + d)) / 2 + a - c) * size
    if right is not None:
        x = right - width(fam, text, size, weight)
    return (f'<div class="t" style="left:{x:.1f}px;top:{top:.1f}px;font-family:{fam};'
            f'font-size:{size:.2f}px;font-weight:{weight};color:{color};{css}">{text}</div>')


def auto_fill(img, x, y, w, h, ring=6):
    """Mediana das cores numa faixa em volta do retângulo."""
    px = img.load(); W, H = img.size; cs = []
    for xx in range(max(0, x - ring), min(W, x + w + ring), 2):
        for yy in (max(0, y - ring), min(H - 1, y + h + ring - 1)):
            cs.append(px[xx, yy])
    for yy in range(max(0, y - ring), min(H, y + h + ring), 2):
        for xx in (max(0, x - ring), min(W - 1, x + w + ring - 1)):
            cs.append(px[xx, yy])
    r, g, b = (int(median(c[i] for c in cs)) for i in range(3))
    return f'rgb({r},{g},{b})'


def P(x, y, w, h, fill='auto', clone=None, css=''):
    return dict(x=x, y=y, w=w, h=h, fill=fill, clone=clone, css=css)


INK = '#1a1917'
GRAIN = ("background-image:url('file://%s');background-size:256px;"
         % os.path.abspath(os.path.join(HERE, '..', '..', '..', '02-BRANDING', 'elementos-graficos', 'textura-grao-4pct.png')))
POSTS = []


def post(out, src, patches=(), texts=(), css='', caption=''):
    POSTS.append(dict(out=out, srcname=src, patches=list(patches), html=''.join(texts), css=css))


# ---------------------------------------------------------------- 01 manifesto
post('01_manifesto_sua-marca-nao-precisa-seguir-a-linha', '7.jpg',
     [P(138, 149, 56, 8, fill=(120, 165))])

# ---------------------------------------------------------------- 02 thinks capa
post('02_thinks_capa-pense-alem-do-feed', '19.jpg')

# ---------------------------------------------------------------- 03 serviços
svc = [(634, 'Branding'), (696, 'Social Media'), (758, 'Campanhas Criativas'), (820, 'Experiências Digitais'),
       (884, 'Conteúdo com IA'), (946, 'Estratégia Digital')]
SVC_CAP = min(27.5, min(282 / width('ArchivoN', t, 1) * .686 for _, t in svc))
post('03_servicos_estrategia-criatividade-tecnologia', '3.jpg',
     [P(598, y - 2, 296, 44) for y, _ in svc],
     [T('ArchivoN', t, 607, y + 6 + (27.5 - SVC_CAP), SVC_CAP, INK) for y, t in svc])

# ---------------------------------------------------------------- 04 creates (Z)
post('04_creates_torne-sua-marca-impossivel-de-ignorar', '15.jpg',
     [P(700, 1022, 195, 36)],
     [T('Inter', 'Estúdio de marketing criativo', 0, 1033, 14.5, INK, right=886)])

# ---------------------------------------------------------------- 05 note 5 erros
CORAL = '#ef7660'
post('05_note_5-erros-que-enfraquecem-o-instagram', '1.jpg',
     [P(566, 232, 62, 25, fill=(640, 240)), P(404, 342, 70, 24, fill=(520, 352))],
     ['<svg style="position:absolute;left:0;top:0" width="928" height="1152">'
      '<path d="M428 336 L440 336 Q452 346 468 350 L466 354 Q446 352 428 336Z" fill="%s"/></svg>' % INK])

# ---------------------------------------------------------------- 06 lab imaginação
LIGHT = '#e9e5dc'
post('06_lab_a-imaginacao-encontra-a-tecnologia', '2.jpg',
     [P(808, 100, 90, 960)],
     ['<div style="position:absolute;left:818px;top:112px;writing-mode:vertical-rl;'
      'font-family:Inter;font-size:27px;line-height:1.25;color:%s;white-space:nowrap">'
      'Experimentos em IA.<br>Novas possibilidades criativas.</div>' % LIGHT])

# ---------------------------------------------------------------- 07 cases ateliê nora
cap = 'font-family:Inter;font-size:16.5px;line-height:1.3;color:#2a2622;position:absolute;'
mut = 'color:#8a7f72'
caps12 = [
    (50, 612, 'Logotipo e sacola', 'Assinatura da boutique'),
    (284, 612, 'Tags e embalagem', '<span style="%s">Areia #D2B48C</span>' % mut),
    (469, 612, 'Caixa e cartão de visita', '<span style="%s">Café #4B3621</span>' % mut),
    (674, 612, 'Fachada da loja', 'Letreiro e vitrine'),
    (50, 1035, 'Layout do feed e dos stories', 'Grade editorial no Instagram'),
    (469, 1035, 'Fotografia de campanha', '<b>ZIGRA</b> Studio · direção de arte'),
]
post('07_cases_construindo-uma-marca-atelie-nora', '12.jpg',
     [P(44, 606, 850, 62), P(44, 1030, 850, 44), P(96, 732, 56, 16, fill='#fff')],
     ['<div style="%sleft:%dpx;top:%dpx">%s<br>%s</div>' % (cap, x, y, a, b) for x, y, a, b in caps12] +
     ['<div style="position:absolute;left:600px;top:46px;width:278px;text-align:right;font-family:Inter;'
      'font-size:12px;letter-spacing:.14em;font-weight:600;color:#6b6157">PROJETO CONCEITUAL</div>',
      '<div style="position:absolute;left:98px;top:733px;font-family:Inter;font-size:10px;font-weight:600;color:#222">ateliê.nora</div>'])

# ---------------------------------------------------------------- 08 lab futuro
post('08_lab_o-futuro-e-um-parque-de-diversoes-criativo', '16.jpg')

# ---------------------------------------------------------------- 09 thinks pense além
post('09_thinks_pense-alem-do-feed', '13.jpg',
     [P(40, 913, 484, 161)],
     [T('Inter', 'Estratégia antes da estética.', 58, 1002, 21, INK, weight=500),
      T('Inter', 'Salve e revise o seu feed com esse olhar.', 58, 1036, 14, '#55534e')])

# ---------------------------------------------------------------- 10 feito para marcas
CREAM5 = '#f2efe9'
post('10_creates_feito-para-marcas-que-querem-se-destacar', '5.jpg',
     [P(398, 158, 86, 54), P(484, 158, 124, 52),
      P(484, 210, 124, 56, clone=(0, 64)), P(398, 212, 86, 54, clone=(0, 70)),
      P(238, 458, 660, 134, fill=CREAM5, css='box-shadow:0 6px 18px rgba(0,0,0,.18);transform:rotate(-1deg)')],
     [T('Anton', 'QUE QUEREM SE', 0, 476, None, INK, fitw=610, right=876)])

# ---------------------------------------------------------------- 11 cases transformando
post('11_cases_transformando-ideias-em-experiencias-de-marca', '14.jpg',
     [P(190, 684, 406, 332, fill='rgb(25,27,26)', css=GRAIN + 'background-blend-mode:soft-light;box-shadow:0 0 6px 3px rgb(25,27,26)')],
     [T('Anton', 'IDEIAS EM', 206, 706, None, '#ff705d', fitw=300),
      T('Anton', 'EXPERIÊNCIAS', 206, 812, None, '#ff705d', fitw=378),
      T('Anton', 'DE MARCA.', 206, 908, None, '#6f5cf6', fitw=300)])

# ---------------------------------------------------------------- 12 note vitrine
post('12_note_3-passos-para-valorizar-a-vitrine', '8.jpg')

# ---------------------------------------------------------------- 13 lab torne sua marca
post('13_lab_torne-sua-marca-impossivel-de-ignorar', '4.jpg',
     [P(304, 184, 28, 15, fill=(25, 150))],
     ['<div style="position:absolute;left:311px;top:187px;width:18px;height:10px;background:#e4e0d8;'
      'clip-path:polygon(40% 0,100% 0,60% 100%,0 100%)"></div>'])

# ---------------------------------------------------------------- 14 cases luz
BORDO = '#6b1a2c'
post('14_cases_cada-passo-deixa-sua-marca-luz', '9.jpg',
     [P(110, 733, 152, 34), P(110, 955, 152, 38), P(636, 796, 84, 40), P(744, 1010, 30, 88)],
     [T('Cinzel', 'LUZ', 0, 740, 12, '#f3ece2', weight=600, css='width:152px;text-align:center;left:110px!important'),
      T('Cinzel', 'NOVA COLEÇÃO', 0, 756, 7.5, '#e7dccd', weight=500, css='width:152px;text-align:center;left:110px!important;letter-spacing:.12em'),
      T('Cinzel', 'COMPRE AGORA', 0, 962, 9.5, '#f3ece2', weight=600, css='width:152px;text-align:center;left:110px!important'),
      T('Cinzel', 'LINK NA BIO', 0, 979, 7, '#e7dccd', weight=500, css='width:152px;text-align:center;left:110px!important;letter-spacing:.12em'),
      T('Cinzel', 'VERNIZ', 642, 802, 11, BORDO, weight=700),
      T('Cinzel', 'BORDÔ', 642, 818, 11, BORDO, weight=700),
      '<div style="position:absolute;left:746px;top:1012px;height:84px;writing-mode:vertical-rl;transform:rotate(180deg);'
      'font-family:Inter;font-size:9.5px;line-height:1.25;letter-spacing:.12em;color:#efe7dc;text-align:center">SHOWROOM<br>VIRTUAL</div>',
      '<div style="position:absolute;left:562px;top:76px;font-family:Inter;font-size:12px;font-weight:600;'
      'letter-spacing:.14em;color:%s">PROJETO CONCEITUAL · MARCA FICTÍCIA</div>' % BORDO])

# ---------------------------------------------------------------- 15 creates conteúdo
post('15_creates_conteudo-que-gera-desejo', '6.jpg',
     [P(556, 866, 352, 44, clone=(0, 52))],
     [T('Inter', 'Campanhas de Produto', 563, 876, 21.5, '#1d1c1a')])

# ---------------------------------------------------------------- 16 note bom design
FS = 'font-family:Fira;color:#1d1c1a;position:absolute;line-height:1.22;'
items = [
    (40, 474, 780, 'IDENTIDADE DA MARCA:', 'Defina sua linguagem visual e os valores que constroem uma comunidade leal.', 'A consistência é fundamental.'),
    (40, 610, 780, 'MARKETING ESTRATÉGICO:', 'Use dados e insights para contar a sua história com eficácia.', 'Conheça o seu público.'),
    (40, 746, 520, 'CRESCIMENTO CRIATIVO:', 'Experimente novas tecnologias, como IA, em produtos e conteúdo.', 'Inove continuamente.'),
    (40, 900, 520, 'EXPANSÃO DE NEGÓCIOS:', 'Amplie sua presença com novas ofertas e parcerias estratégicas.', 'Mantenha-se ágil.'),
]
txt16 = []
for i, (x, y, w, h, b, n) in enumerate(items, 1):
    txt16.append(f'<div style="{FS}left:{x}px;top:{y}px;width:{w}px;font-size:26px">'
                 f'<span style="font-weight:500">{i}. {h}</span> {b}<br>'
                 f'<span style="font-style:italic;color:#6d6a63;font-size:23px">* {n}</span></div>')
post('16_note_o-bom-design-e-uma-ferramenta-de-negocios', '11.jpg',
     [P(465, 287, 22, 21), P(34, 462, 790, 360), P(34, 822, 540, 230), P(800, 690, 100, 34)],
     txt16)

# ---------------------------------------------------------------- 17 creates torne (mulher)
post('17_creates_torne-sua-marca-impossivel-de-ignorar', '10.jpg',
     [P(368, 213, 36, 28, fill=(450, 236))],
     ['<div style="position:absolute;left:386px;top:229px;width:20px;height:9px;background:%s;'
      'clip-path:polygon(35%% 0,100%% 0,65%% 100%%,0 100%%)"></div>' % INK,
      T('Anton', 'DE', 0, 878, 107, '#F5F2EB', right=478)])


def main():
    specs = []
    for p in POSTS:
        src = os.path.join(ORIG, p['srcname'])
        img = Image.open(src).convert('RGB')
        for q in p['patches']:
            if q['clone']:
                continue
            if q['fill'] == 'auto':
                q['fill'] = auto_fill(img, q['x'], q['y'], q['w'], q['h'])
            elif isinstance(q['fill'], tuple):  # amostra 5x5 num ponto de fundo
                sx, sy = q['fill']; px = img.load()
                cs = [px[sx + i, sy + j] for i in range(-2, 3) for j in range(-2, 3)]
                q['fill'] = 'rgb(%d,%d,%d)' % tuple(int(median(c[k] for c in cs)) for k in range(3))
        specs.append(dict(out=p['out'], src=src, w=img.width, h=img.height,
                          patches=p['patches'], html=p['html'], css=p['css']))
    sj = os.path.join(HERE, 'specs.json')
    json.dump(specs, open(sj, 'w'), ensure_ascii=False, indent=1)
    subprocess.run(['node', os.path.join(HERE, 'render.js'), sj, OUT], check=True,
                   env={**os.environ, 'FONTS_DIR': FONTS})


if __name__ == '__main__':
    main()
