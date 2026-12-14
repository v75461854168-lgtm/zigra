"""Simulações (mockups) das imagens aprovadas com o texto dos templates ZIGRA.
Servem só para conferir espaço de texto e zonas seguras; não são peças finais.
Uso: python3 mockups.py  -> gera HTML em _src/html e JPG em ../mockups (via 02-BRANDING/_src/render.js)."""
import subprocess
from PIL import Image
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
IMG = ROOT / "07-ASSETS/imagens-geradas/nano-banana/2026-12"
HTML, OUT = Path("/tmp/zigra-mockups-html"), Path(__file__).parent.parent / "mockups"
HTML.mkdir(exist_ok=True); OUT.mkdir(exist_ok=True)
INK, PAPER, LIME, VIOLET, CORAL = "#171717", "#F5F2EB", "#B7F34A", "#6655F5", "#FF705D"
FONTS = "@font-face{font-family:SG;src:url(file:///root/.fonts/static/SpaceGrotesk-Bold.ttf)}@font-face{font-family:DM;src:url(file:///root/.fonts/static/DMSans-Regular.ttf)}@font-face{font-family:DMB;src:url(file:///root/.fonts/static/DMSans-Bold.ttf)}"

def page(w, h, body, safe=False):
    guides = ""
    if safe:  # áreas que a interface do Instagram cobre (250 px topo, 340 px base) + recorte 4:5 do feed
        guides = (f'<div style="position:absolute;left:0;top:0;width:{w}px;height:250px;background:rgba(255,0,0,.18);border-bottom:2px dashed red"></div>'
                  f'<div style="position:absolute;left:0;bottom:0;width:{w}px;height:340px;background:rgba(255,0,0,.18);border-top:2px dashed red"></div>'
                  f'<div style="position:absolute;left:0;top:285px;width:{w}px;height:1350px;outline:3px dashed #00C2FF"></div>')
    return (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{FONTS}*{{margin:0;box-sizing:border-box}}'
            f'body{{width:{w}px;height:{h}px;position:relative;overflow:hidden;background:{INK}}}'
            f'.t{{position:absolute;font-family:SG;line-height:.92;letter-spacing:-.02em}}.l{{position:absolute;font-family:DMB;font-size:26px;letter-spacing:.08em}}'
            f'.b{{position:absolute;height:54px;transform:rotate(-15deg);transform-origin:left center}}.c{{position:absolute;font-family:DM;font-size:20px}}</style></head>'
            f'<body>{body}{guides}</body></html>')

def bg(f, x=0, y=0, w=1080, h=1350):
    return f'<img src="file://{IMG / f}" style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;object-fit:cover">'

def t(x, y, w, text, size, color):
    return f'<div class="t" style="left:{x}px;top:{y}px;width:{w}px;font-size:{size}px;color:{color}">{text}</div>'

def lab(text, color, y=70, x=80):
    return f'<div class="l" style="left:{x}px;top:{y}px;color:{color}">ZIGRA / {text}</div>'

def credit(color, y):
    return f'<div class="c" style="left:80px;top:{y}px;color:{color}">Imagem conceitual gerada por IA</div>'

F, S = (1080, 1350), (1080, 1920)
MOCKS = {
 "01-manifesto": (F, False, bg("zigra_01-institucional_manifesto-concreto_v01.jpg") + lab("MANIFESTO", PAPER)
      + t(80, 160, 900, f'Sua marca não precisa seguir a linha. <span style="color:{LIME}">Precisa criar a sua.</span>', 92, PAPER) + credit(PAPER, 1290)),
 "02-thinks": (F, False, bg("zigra_02-thinks_tecido-espinha-de-peixe_v01.jpg") + lab("THINKS", PAPER)
      + t(80, 520, 920, "Estar presente não é se destacar.", 112, PAPER) + credit(PAPER, 1290)),
 "05-lab": (F, False, bg("zigra_05-lab_bolsa-ecos_v01.jpg") + lab("LAB", PAPER)
      + t(80, 180, 920, "IA produz possibilidades.", 112, PAPER) + credit(PAPER, 1290)),
 "06-cases": (F, False, bg("zigra_06-cases_boutique-acento-bordo_v01.jpg") + lab("CASES", INK)
      + f'<div class="l" style="left:80px;top:130px;background:{INK};color:{LIME};padding:10px 18px;border-radius:28px;font-size:22px">PROJETO CONCEITUAL</div>'
      + f'<div style="position:absolute;left:0;top:1000px;width:1080px;height:350px;background:{PAPER}"></div>'
      + t(80, 1050, 920, "Ateliê Nora: do desafio ao conceito.", 72, INK) + credit(INK, 1290)),
 "08-carrossel": (F, False, bg("zigra_08-thinks_flatlay-blusa-linho_v01.jpg") + lab("THINKS", INK)
      + t(80, 170, 920, "5 erros que enfraquecem o Instagram da sua loja.", 92, INK) + credit(INK, 1290)),
 "11-servico": (F, False, bg("zigra_11-servico_mesa-diagnostico_v01-provisoria.jpg") + lab("ESTÚDIO", PAPER)
      + f'<div class="l" style="left:80px;top:150px;color:{LIME}">SERVIÇO</div>'
      + t(80, 200, 500, "Diagnóstico de Vitrine Digital", 76, PAPER) + credit(PAPER, 1290)),
 "S1": (S, True, bg("zigra_S1-story_porta-feixe-lime_v01.jpg", h=1920) + lab("ESTÚDIO", PAPER, 270)
      + t(80, 330, 920, f'Sua marca não precisa seguir a linha. <span style="color:{LIME}">Precisa criar a sua.</span>', 84, PAPER)),
 "S3": (S, True, bg("zigra_S3-story_lupa-fundo-lime_v01.jpg", h=1920) + lab("ESTÚDIO", INK, 270)
      + t(80, 340, 920, "10 ações para a sua vitrine digital, em 5 dias.", 96, INK)),
 "S4": (S, True, f'<div style="position:absolute;inset:0;background:{CORAL}"></div>' + bg("zigra_S4-story_sandalia-degrau-coral_v01.jpg", h=1100)
      + t(80, 1180, 920, "Lista VIP abre sexta.", 104, INK)
      + f'<div class="l" style="left:80px;top:1460px;width:920px;height:110px;background:{INK};color:{LIME};border-radius:24px;font-size:38px;text-align:center;line-height:110px;letter-spacing:0">Entrar no WhatsApp ↗</div>'),
 "R1": (S, True, bg("zigra_R1-reels_retrato-brinco-lime_v01.jpg", h=1920) + lab("THINKS", PAPER, 300)
      + t(80, 360, 920, "Pense além do feed.", 112, PAPER)),
 "R2": (S, True, bg("zigra_R2-reels_mesa-bolsa-lenco-lime_v02-sem-rebatedor.jpg", h=1920) + lab("CREATES", INK, 262)
      + t(80, 300, 920, "Como fotografar o produto com o celular.", 70, INK)),
 "R3": (S, True, bg("zigra_R3-reels_perfil-ecos_v01.jpg", h=1920) + lab("LAB", PAPER, 290)
      + t(80, 335, 920, "Testamos IA numa campanha de moda.", 84, PAPER)),
 "P1": ((1920, 1080), False, bg("zigra_P1-apresentacao_alfaiataria-faixa-lime_v01.jpg", w=1920, h=1080) + lab("ESTÚDIO", INK, 90, 120)
      + t(120, 160, 900, "Marcas em movimento.", 120, INK) + f'<div class="c" style="left:120px;top:1010px;color:{INK}">Imagem conceitual gerada por IA</div>'),
}

if __name__ == "__main__":
    render = ROOT / "02-BRANDING/_src/render.js"
    for name, ((w, h), safe, body) in MOCKS.items():
        f = HTML / f"{name}.html"; f.write_text(page(w, h, body, safe), encoding="utf-8")
        png = HTML / f"mockup_{name}.png"
        subprocess.run(["node", str(render), str(f), str(png), str(w), str(h), "1"], check=True)
        Image.open(png).convert("RGB").save(OUT / f"mockup_{name}.jpg", quality=85, optimize=True)
        print(name)
