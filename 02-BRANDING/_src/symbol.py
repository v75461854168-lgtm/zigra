# ZIGRA — construção geométrica do símbolo "Z em deslocamento"
# Grid de 100 x 80 unidades. Inclinação 1:4 (~14°). Barras de 22u. Ecos com espessura de 6u.
C = dict(ink="#171717", paper="#F5F2EB", lime="#B7F34A", violet="#6655F5", coral="#FF705D")
S = 0.25
def lean(p): x, y = p; return (x + S*(80 - y), y)   # inclina para a direita, base fixa
BODY_RAW = [(14,0),(86,0),(86,22),(46,58),(86,58),(86,80),(14,80),(14,58),(54,22),(14,22)]
BODY = [lean(p) for p in BODY_RAW]
def pts(p): return " ".join(f"{x:.2f},{y:.2f}" for x,y in p)
def zig(dx, dy):
    base = [(14,11),(70,11),(30,69),(86,69)]  # linha central da letra
    return [lean((x+dx, y+dy)) for x,y in base]
def symbol_svg(mode="color", bg="#F5F2EB"):
    """mode: color (fundo claro) | color-dark (fundo escuro) | mono-ink | mono-paper"""
    dark = mode in ("color-dark", "mono-paper")
    body = C["paper"] if dark else C["ink"]
    if mode.startswith("color"):
        v, c, l = C["violet"], C["coral"], C["lime"]
    else:
        v = c = l = body
    out = []
    # ecos atrás do corpo
    out.append(f'<polyline points="{pts(zig(-24,0))}" fill="none" stroke="{v}" stroke-width="6" stroke-linejoin="miter" stroke-miterlimit="8"/>')
    out.append(f'<polyline points="{pts(zig(24,0))}" fill="none" stroke="{l}" stroke-width="6" stroke-linejoin="miter" stroke-miterlimit="8"/>')
    # vão (cor do fundo) separando ecos do corpo
    out.append(f'<polygon points="{pts(BODY)}" fill="{bg}" stroke="{bg}" stroke-width="7" stroke-linejoin="miter"/>')
    out.append(f'<polygon points="{pts(BODY)}" fill="{body}"/>')
    # corte coral: o deslocamento atravessa a letra
    out.append(f'<polyline points="{pts(zig(0,0))}" fill="none" stroke="{c}" stroke-width="4" stroke-linejoin="miter" stroke-miterlimit="8"/>')
    return "\n".join(out)
VIEW = (-14, -12, 142, 104)  # caixa do símbolo com ecos
