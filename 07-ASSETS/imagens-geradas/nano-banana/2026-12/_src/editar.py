"""Recorta as imagens Nano Banana aprovadas nos tamanhos exatos dos templates ZIGRA.
Uso: python3 editar.py  (lê ../originais, grava em ..)
Só recorte e redimensionamento: nenhuma alteração de conteúdo da imagem."""
from pathlib import Path
from PIL import Image

BASE = Path(__file__).resolve().parent.parent
ORIG, OUT = BASE / "originais", BASE

def fit(im, w, h, cx=0.5, cy=0.5):
    """Recorte na proporção w:h centrado em (cx, cy) e redimensionado para w×h."""
    W, H = im.size
    r = w / h
    cw, ch = (W, round(W / r)) if W / H < r else (round(H * r), H)
    x = min(max(round(cx * W - cw / 2), 0), W - cw)
    y = min(max(round(cy * H - ch / 2), 0), H - ch)
    return im.crop((x, y, x + cw, y + ch)).resize((w, h), Image.LANCZOS)

# (arquivo original, nome final, largura, altura, pré-recorte opcional, cx, cy)
JOBS = [
    ("01_manifesto.jpg",        "zigra_01-institucional_manifesto-concreto_v01.jpg", 1080, 1350, None, .5, .5),
    ("02_thinks-tecido.jpg",    "zigra_02-thinks_tecido-espinha-de-peixe_v01.jpg",   1080, 1350, None, .5, .5),
    ("05_lab-bolsa-ecos.jpg",   "zigra_05-lab_bolsa-ecos_v01.jpg",                    1080, 1350, None, .5, .5),
    ("06_cases-boutique.jpg",   "zigra_06-cases_boutique-acento-bordo_v01.jpg",       1080, 1350, None, .5, .5),
    ("08_carrossel-flatlay.jpg","zigra_08-thinks_flatlay-blusa-linho_v01.jpg",        1080, 1350, None, .5, .5),
    ("11_servico-mesa.jpg",     "zigra_11-servico_mesa-diagnostico_v01-provisoria.jpg",1080, 1350, None, .5, .5),
    ("S1_porta-feixe.jpg",      "zigra_S1-story_porta-feixe-lime_v01.jpg",            1080, 1920, None, .5, .5),
    ("S3_lupa-fotos.jpg",       "zigra_S3-story_lupa-fundo-lime_v01.jpg",             1080, 1920, None, .5, .5),
    # S4: área de imagem do template = 1080×1100 no topo
    ("S4_sandalia-degrau.jpg",  "zigra_S4-story_sandalia-degrau-coral_v01.jpg",       1080, 1100, None, .5, .5),
    ("R1_retrato-thinks.jpg",   "zigra_R1-reels_retrato-brinco-lime_v01.jpg",         1080, 1920, None, .5, .5),
    # R2: remove o rebatedor da borda direita (x > 925 no original de 1125 px). A sombra suave do rebatedor permanece; versão limpa: edição no Nano Banana
    ("R2_mesa-creates.jpg",     "zigra_R2-reels_mesa-bolsa-lenco-lime_v02-sem-rebatedor.jpg", 1080, 1920, (0, 0, 925, 2000), .5, .5),
    # R2 v01: versão com o rebatedor, como o prompt pediu ("bastidor")
    ("R2_mesa-creates.jpg",     "zigra_R2-reels_mesa-bolsa-lenco-lime_v01-com-rebatedor.jpg", 1080, 1920, None, .5, .5),
    ("R3_perfil-ecos.jpg",      "zigra_R3-reels_perfil-ecos_v01.jpg",                 1080, 1920, None, .5, .5),
    ("P1_alfaiataria.jpg",      "zigra_P1-apresentacao_alfaiataria-faixa-lime_v01.jpg",1920, 1080, None, .5, .5),
]

if __name__ == "__main__":
    for src, dst, w, h, pre, cx, cy in JOBS:
        im = Image.open(ORIG / src).convert("RGB")
        if pre: im = im.crop(pre)
        fit(im, w, h, cx, cy).save(OUT / dst, quality=92, optimize=True, subsampling=0)
        print(f"{dst}  {w}×{h}")
