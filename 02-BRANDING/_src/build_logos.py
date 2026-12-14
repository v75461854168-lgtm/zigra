import os, json
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from symbol import BODY, zig, pts, C, VIEW

FD = "/tmp/claude-0/s/418666275917/scratchpad/"
def text_path(font_file, text, size, tracking=0.0):
    f = TTFont(font_file); gs = f.getGlyphSet(); cmap = f.getBestCmap(); upm = f["head"].unitsPerEm
    sc = size/upm; x = 0; d = []
    for ch in text:
        gn = cmap[ord(ch)]; g = gs[gn]
        pen = SVGPathPen(gs)
        g.draw(TransformPen(pen, (sc,0,0,-sc,x,0)))
        d.append(pen.getCommands())
        x += g.width*sc + tracking*size
    width = x - tracking*size
    bp = BoundsPen(gs); 
    return " ".join(d), width
WORD, WW = text_path(FD+"SpaceGrotesk-Bold.ttf", "ZIGRA", 100, -0.02)   # cap height ~70
SIG, SW = text_path(FD+"DMSans-Medium.ttf", "CREATIVE MARKETING STUDIO", 100, 0.14)
CAP = 70.0  # altura de caixa-alta de Space Grotesk a 100 (aprox.)

def symbol_group(mode, uid):
    dark = mode in ("color-dark","mono-paper")
    body = C["paper"] if dark else C["ink"]
    color = mode.startswith("color")
    v,c,l = (C["violet"],C["coral"],C["lime"]) if color else (body,body,body)
    M = 'maskUnits="userSpaceOnUse" x="-60" y="-60" width="260" height="220"'
    R = '<rect x="-60" y="-60" width="260" height="220" fill="#fff"/>'
    g = f'<mask id="gap{uid}" {M}>{R}<polygon points="{pts(BODY)}" fill="#000" stroke="#000" stroke-width="7" stroke-linejoin="miter"/></mask>'
    g += f'<mask id="cut{uid}" {M}>{R}<polyline points="{pts(zig(0,0))}" fill="none" stroke="#000" stroke-width="4" stroke-miterlimit="8"/></mask>'
    g += f'<g mask="url(#gap{uid})"><polyline points="{pts(zig(-24,0))}" fill="none" stroke="{v}" stroke-width="6" stroke-miterlimit="8"/><polyline points="{pts(zig(24,0))}" fill="none" stroke="{l}" stroke-width="6" stroke-miterlimit="8"/></g>'
    g += f'<polygon points="{pts(BODY)}" fill="{body}" mask="url(#cut{uid})"/>'
    if color:
        g += f'<polyline points="{pts(zig(0,0))}" fill="none" stroke="{c}" stroke-width="4" stroke-miterlimit="8"/>'
    return g

def svg(content, vb, bg=None, title="ZIGRA Studio"):
    x,y,w,h = vb
    bgr = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{bg}"/>' if bg else ""
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x:.1f} {y:.1f} {w:.1f} {h:.1f}" width="{w*4:.0f}" height="{h*4:.0f}" role="img" aria-label="{title}"><title>{title}</title>{bgr}{content}</svg>'

def colors(mode):
    dark = mode in ("color-dark","mono-paper")
    return (C["paper"] if dark else C["ink"])

# Medidas: X = altura do corpo do símbolo (80u). Área de proteção = 0,5X
def lockup(kind, mode, uid):
    ink = colors(mode)
    sx, sy, sw, sh = VIEW  # símbolo ocupa x -14..128, y -12..92 (com ecos)
    if kind == "simbolo":
        return symbol_group(mode, uid), (sx, sy, sw, sh)
    if kind == "vertical":
        # símbolo com 80u de altura centralizado sobre wordmark de largura W
        W = 300.0; ws = W/WW
        cx = W/2
        sym_scale = 1.0
        sym_cx = (0+100+0.25*80)/2  # centro óptico do corpo ≈ 60
        k = 1.45
        g = f'<g transform="translate({cx-sym_cx*k:.2f},0) scale({k})">{symbol_group(mode,uid)}</g>'
        wy = 80*k + 34 + CAP*ws  # baseline do wordmark
        g += f'<path d="{WORD}" fill="{ink}" transform="translate(0,{wy:.2f}) scale({ws:.4f})"/>'
        ss = W/SW
        sy2 = wy + 24*ws + 9
        g += f'<path d="{SIG}" fill="{ink}" transform="translate(0,{sy2:.2f}) scale({ss:.4f})"/>'
        return g, (-40, -60, W+80, sy2 + 60 + 40)
    if kind == "horizontal":
        g = symbol_group(mode, uid)
        x0 = 150; ws = 80/CAP  # wordmark com altura igual ao símbolo... reduzida
        ws = 58/CAP
        g += f'<path d="{WORD}" fill="{ink}" transform="translate({x0},{58:.2f}) scale({ws:.4f})"/>'
        wW = WW*ws; ss = wW/SW
        g += f'<path d="{SIG}" fill="{ink}" transform="translate({x0},{80:.2f}) scale({ss:.4f})"/>'
        return g, (-54, -52, x0 + wW + 54 + 54, 80+104)
    if kind == "wordmark":
        ws = 1.0
        g = f'<path d="{WORD}" fill="{ink}" transform="translate(0,{CAP}) scale(1)"/>'
        ss = WW/SW
        g += f'<path d="{SIG}" fill="{ink}" transform="translate(0,{CAP+24+ 9/ (300/WW)*1:.2f}) scale({ss:.4f})"/>'
        return g, (-35, -35, WW+70, CAP+24+12+70)
    if kind == "wordmark-solo":
        g = f'<path d="{WORD}" fill="{ink}" transform="translate(0,{CAP})"/>'
        return g, (-35, -35, WW+70, CAP+70)

OUT = "/home/user/zigra/02-BRANDING/logotipos"
os.makedirs(OUT+"/svg", exist_ok=True)
modes = {"color":"cor-fundo-claro","color-dark":"cor-fundo-escuro","mono-ink":"mono-carvao","mono-paper":"mono-offwhite"}
made = []
uid = 0
for kind in ["vertical","horizontal","simbolo","wordmark","wordmark-solo"]:
    for m, mn in modes.items():
        if kind.startswith("wordmark") and m in ("color",): mn2 = "carvao"
        uid += 1
        g, vb = lockup(kind, m, uid)
        if kind.startswith("wordmark") and m == "color-dark": continue  # wordmark não tem versão colorida
        if kind.startswith("wordmark"):
            name = f"zigra-{kind}-{'carvao' if m in ('color','mono-ink') else 'offwhite'}"
            if m == "mono-ink": continue
        else:
            name = f"zigra-{kind}-{mn}"
        path = f"{OUT}/svg/{name}.svg"
        open(path,"w").write(svg(g, vb))
        made.append((name, vb, m))
json.dump(made, open(FD+"logos.json","w"))
print(len(made)); print("\n".join(n for n,_,_ in made))
