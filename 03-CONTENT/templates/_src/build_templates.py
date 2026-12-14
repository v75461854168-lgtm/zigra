# ZIGRA — Templates editáveis para redes sociais (PPTX em pixels reais)
# Feed 1080x1350 · Stories/Reels 1080x1920. Unidade de trabalho: px (1 px = 9525 EMU, a 96 dpi)
from pptx import Presentation
from pptx.util import Emu, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR

ROOT = "/home/user/zigra"
A = ROOT + "/04-COMERCIAL/portfolio/assets/"
LG = ROOT + "/02-BRANDING/logotipos/png/"
INK = RGBColor(0x17, 0x17, 0x17); PAPER = RGBColor(0xF5, 0xF2, 0xEB); LIME = RGBColor(0xB7, 0xF3, 0x4A)
VIOLET = RGBColor(0x66, 0x55, 0xF5); CORAL = RGBColor(0xFF, 0x70, 0x5D); MUTED = RGBColor(0x77, 0x76, 0x6F)
GRAY = RGBColor(0xD8, 0xD4, 0xCB)
DISP, TEXT = "Space Grotesk", "DM Sans"
px = lambda v: Emu(int(v * 9525))
MG = 80  # margem

def deck(w, h):
    p = Presentation(); p.slide_width, p.slide_height = px(w), px(h); return p

def slide(p, color):
    s = p.slides.add_slide(p.slide_layouts[6]); f = s.background.fill; f.solid(); f.fore_color.rgb = color; return s

def rect(s, x, y, w, h, color, rot=0, line=None, shape=MSO_SHAPE.RECTANGLE, name=None):
    r = s.shapes.add_shape(shape, px(x), px(y), px(w), px(h)); r.fill.solid(); r.fill.fore_color.rgb = color
    if line: r.line.color.rgb = line; r.line.width = Pt(2)
    else: r.line.fill.background()
    r.rotation = rot; r.shadow.inherit = False
    if name: r.name = name
    return r

def txt(s, x, y, w, h, paras, size=28, font=TEXT, color=INK, bold=False, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP, line=None, name=None, space=0):
    tb = s.shapes.add_textbox(px(x), px(y), px(w), px(h)); tf = tb.text_frame; tf.word_wrap = True
    for m in ("margin_left", "margin_right", "margin_top", "margin_bottom"): setattr(tf, m, 0)
    tf.vertical_anchor = anchor
    if name: tb.name = name
    paras = paras if isinstance(paras, list) else [paras]
    for i, para in enumerate(paras):
        pp = tf.paragraphs[0] if i == 0 else tf.add_paragraph(); pp.alignment = align
        if line: pp.line_spacing = line
        pp.space_after = Pt(space)
        for t, st in (para if isinstance(para, list) else [(para, {})]):
            r = pp.add_run(); r.text = t; f = r.font
            f.name = st.get("font", font); f.size = Pt(st.get("size", size) * 0.75)  # px -> pt
            f.bold = st.get("bold", bold); f.color.rgb = st.get("color", color)
    return tb

def bar(s, x, y, w, color, t=54):  # barra diagonal oficial: -15°, espessura = 1/20 da largura
    return rect(s, x, y, w, t, color, rot=-15, name="Barra diagonal (-15°)")

def label(s, front, color, y=MG - 10):
    txt(s, MG, y, 600, 40, [[("ZIGRA ", {"bold": True}), ("/ " + front, {})]], size=26, color=color, name="Rótulo da frente")

def pager(s, t, color, H):
    txt(s, 1080 - MG - 300, H - MG - 30, 300, 40, t, size=26, color=color, align=PP_ALIGN.RIGHT, name="Paginação")

def foot(s, t, color, H):
    txt(s, MG, H - MG - 30, 600, 40, t, size=24, color=color, name="Rodapé")

def logo(s, file, x, y, h):
    return s.shapes.add_picture(LG + file, px(x), px(y), height=px(h))

def picture(s, f, x, y, w, h):
    pic = s.shapes.add_picture(A + f, px(x), px(y), px(w), px(h)); pic.name = "IMAGEM — clique direito > Alterar imagem"
    # recorte central para preencher sem distorcer
    from PIL import Image
    iw, ih = Image.open(A + f).size; tr = w / h; ir = iw / ih
    if ir > tr:
        c = (1 - tr / ir) / 2; pic.crop_left = pic.crop_right = c
    else:
        c = (1 - ir / tr) / 2; pic.crop_top = pic.crop_bottom = c
    return pic

def note(s, t): s.notes_slide.notes_text_frame.text = t

H = 1350
fd = deck(1080, H)

# 01 INSTITUCIONAL — manifesto
s = slide(fd, INK); bar(s, 560, 200, 760, LIME)
logo(s, "zigra-horizontal-cor-fundo-escuro-600px.png", MG, MG - 10, 56)
txt(s, MG, 430, 920, 600, [[("Sua marca não precisa seguir a linha. ", {})], [("Precisa criar a sua.", {"color": LIME})]], size=104, font=DISP, bold=True, color=PAPER, line=0.92, name="Título")
foot(s, "Marcas em movimento.", PAPER, H)
note(s, "01 · INSTITUCIONAL. Uso: manifesto, datas da marca, fixados no perfil. Título até 12 palavras. Cores: Carvão + Off-white + 1 destaque Lime.")

# 02 THINKS — capa de carrossel
s = slide(fd, INK); bar(s, 600, 170, 700, PAPER); label(s, "THINKS", PAPER)
txt(s, MG, 520, 920, 500, "Estar presente não é se destacar.", size=112, font=DISP, bold=True, color=PAPER, line=0.92, name="Título")
foot(s, "Estratégia", PAPER, H); pager(s, "01/06 →", PAPER, H)
note(s, "02 · THINKS (capa). Ideias e estratégia. Tipográfico. Título até 8 palavras, 96–120 px. Carvão + Off-white.")

# 03 THINKS — lâmina interna
s = slide(fd, PAPER); label(s, "THINKS", INK)
txt(s, MG, 220, 200, 120, "02", size=120, font=DISP, bold=True, color=CORAL, name="Número")
txt(s, MG, 400, 920, 260, "Presença é postar. Destaque é ser reconhecida sem ver o logo.", size=64, font=DISP, bold=True, line=1.0, name="Subtítulo")
txt(s, MG, 760, 860, 380, "Texto de apoio com até 45 palavras. Explique a ideia com um exemplo concreto do varejo de moda: vitrine, provador, coleção ou atendimento no WhatsApp.", size=34, line=1.3, name="Corpo")
rect(s, MG, 1170, 920, 2, INK); foot(s, "Estratégia", INK, H); pager(s, "02/06 →", INK, H)
note(s, "03 · LÂMINA INTERNA (qualquer frente). Número + ideia + corpo ≤45 palavras. Corpo mínimo 30 px.")

# 04 CREATES — capa com imagem
s = slide(fd, CORAL); picture(s, "ia-sandalia.jpg", 0, 430, 1080, 920)
bar(s, 560, 470, 700, INK); label(s, "CREATES", INK)
txt(s, MG, 170, 920, 260, "Produto bom, imagem à altura.", size=96, font=DISP, bold=True, line=0.92, name="Título")
txt(s, MG, H - 60, 800, 30, "Imagem conceitual gerada por IA (substitua)", size=20, color=PAPER, name="Crédito")
note(s, "04 · CREATES. Campanhas e direção de arte. Imagem ocupa ≥ 60% da área. Coral + Carvão. Sempre creditar imagem gerada por IA.")

# 05 LAB — capa
s = slide(fd, INK); rect(s, 760, 0, 320, H, VIOLET, name="Bloco roxo"); bar(s, 380, 230, 820, LIME); label(s, "LAB", PAPER)
txt(s, MG, 560, 900, 420, "IA produz possibilidades.", size=120, font=DISP, bold=True, color=PAPER, line=0.9, name="Título")
foot(s, "Experimento", PAPER, H); pager(s, "01/06 →", PAPER, H)
note(s, "05 · LAB. Tecnologia e IA. Roxo + Lime sobre Carvão. Texto pequeno NUNCA sobre roxo (contraste 4,49:1); use texto ≥ 48 px sobre roxo.")

# 06 CASES — capa
s = slide(fd, LIME); bar(s, 600, 170, 700, INK); label(s, "CASES", INK)
rect(s, MG, 300, 340, 56, INK, shape=MSO_SHAPE.ROUNDED_RECTANGLE, name="Selo")
txt(s, MG, 310, 340, 40, "PROJETO CONCEITUAL", size=24, bold=True, color=LIME, align=PP_ALIGN.CENTER, name="Selo texto")
txt(s, MG, 520, 920, 420, "[MARCA]: do desafio ao conceito.", size=112, font=DISP, bold=True, line=0.92, name="Título")
foot(s, "Projeto", INK, H); pager(s, "01/08 →", INK, H)
note(s, "06 · CASES. Estrutura desafio → conceito → entrega. Selo 'PROJETO CONCEITUAL' obrigatório enquanto não houver cliente real. Nunca inventar métricas.")

# 07 NOTE — lista
s = slide(fd, PAPER); rect(s, 24, 24, 1032, H - 48, PAPER, line=INK, name="Moldura"); bar(s, 640, 180, 620, CORAL, t=44); label(s, "NOTE", INK)
txt(s, MG, 300, 920, 260, "3 ajustes rápidos na sua vitrine digital.", size=84, font=DISP, bold=True, line=0.95, name="Título")
for i, t in enumerate(["Bio com o que você vende, para quem e onde.", "Destaques com: Novidades · Provador · Como comprar.", "Link direto para o WhatsApp com mensagem pronta."]):
    y = 660 + i * 170
    txt(s, MG, y, 90, 80, f"{i+1:02d}", size=48, font=DISP, bold=True, color=CORAL, name=f"Número {i+1}")
    txt(s, MG + 120, y + 6, 800, 140, t, size=36, line=1.2, name=f"Item {i+1}")
foot(s, "Anotação", INK, H); pager(s, "Salve ↗", INK, H)
note(s, "07 · NOTE. Dicas e referências rápidas. Até 5 itens numerados. Off-white + borda Carvão + Coral. Objetivo: salvamento.")

# 08–10 CARROSSEL EDUCATIVO
s = slide(fd, PAPER); bar(s, 560, 160, 760, VIOLET); label(s, "THINKS", INK)
txt(s, MG, 440, 920, 520, "5 erros que enfraquecem o Instagram da sua loja.", size=100, font=DISP, bold=True, line=0.92, name="Título")
txt(s, MG, 1020, 800, 100, "Pequenos ajustes. Uma percepção de marca muito melhor.", size=34, color=MUTED, name="Subtítulo")
pager(s, "Arraste →", INK, H)
note(s, "08 · CARROSSEL EDUCATIVO — capa. Promessa clara + número. Revise a ortografia do título (erro de IA detectado na auditoria).")
s = slide(fd, INK); label(s, "THINKS", PAPER)
txt(s, MG, 240, 300, 220, "1", size=240, font=DISP, bold=True, color=LIME, name="Número")
txt(s, MG, 560, 920, 200, "Cada post com uma cara diferente.", size=72, font=DISP, bold=True, color=PAPER, line=0.95, name="Erro")
rect(s, MG, 800, 920, 2, LIME)
txt(s, MG, 840, 920, 300, [[("Faça assim: ", {"bold": True, "color": LIME}), ("escolha 2 fontes, 3 cores e 1 forma de enquadrar o produto. Repita por 30 dias.", {})]], size=36, color=PAPER, line=1.3, name="Solução")
pager(s, "02/07 →", PAPER, H)
note(s, "09 · CARROSSEL — interna. Estrutura erro → solução. Uma ideia por lâmina.")
s = slide(fd, LIME); label(s, "THINKS", INK)
txt(s, MG, 380, 920, 420, "Quer saber quais erros estão no seu perfil?", size=96, font=DISP, bold=True, line=0.92, name="Título")
rect(s, MG, 900, 620, 110, INK, shape=MSO_SHAPE.ROUNDED_RECTANGLE, name="Botão")
txt(s, MG, 935, 620, 50, "Peça seu diagnóstico ↗", size=38, bold=True, color=LIME, align=PP_ALIGN.CENTER, name="Botão texto")
txt(s, MG, 1060, 900, 80, "Comente DIAGNÓSTICO ou chame no WhatsApp (link na bio).", size=30, name="Instrução")
logo(s, "zigra-horizontal-mono-carvao-600px.png", MG, H - MG - 50, 50)
note(s, "10 · CARROSSEL — CTA final. Sempre uma única ação. Lime + Carvão. Logo monocromático sobre Lime.")

# 11 DIVULGAÇÃO DE SERVIÇO
s = slide(fd, INK); bar(s, 600, 150, 700, LIME); label(s, "ESTÚDIO", PAPER)
txt(s, MG, 300, 900, 60, "SERVIÇO", size=26, bold=True, color=LIME, name="Kicker")
txt(s, MG, 360, 920, 330, "Diagnóstico de Vitrine Digital", size=100, font=DISP, bold=True, color=PAPER, line=0.92, name="Título")
for i, t in enumerate(["Análise de Instagram, WhatsApp e link", "10 ações priorizadas", "Bio reescrita + reunião de 45 min"]):
    txt(s, MG, 760 + i * 80, 920, 60, [[("→  ", {"color": LIME, "bold": True}), (t, {})]], size=38, color=PAPER, name=f"Item {i+1}")
rect(s, MG, 1080, 540, 100, LIME, shape=MSO_SHAPE.ROUNDED_RECTANGLE, name="Botão")
txt(s, MG, 1110, 540, 50, "Quero o meu ↗", size=38, bold=True, align=PP_ALIGN.CENTER, name="Botão texto")
note(s, "11 · SERVIÇO. Nome do serviço + 3 entregas + 1 CTA. Não publique preço antes de validar (D-02).")

# 12 APRESENTAÇÃO DE PROJETO
s = slide(fd, PAPER); picture(s, "ia-bolsa.jpg", 0, 0, 1080, 900); label(s, "CASES", INK, y=950)
txt(s, MG, 1010, 920, 120, "LUME · Luz no detalhe.", size=72, font=DISP, bold=True, name="Título")
txt(s, MG, 1110, 920, 120, "Estratégia de conteúdo e landing page para marca de acessórios.", size=32, color=MUTED, name="Descrição")
rect(s, 1080 - MG - 330, 950, 330, 48, INK, shape=MSO_SHAPE.ROUNDED_RECTANGLE); txt(s, 1080 - MG - 330, 957, 330, 36, "PROJETO CONCEITUAL", size=22, bold=True, color=PAPER, align=PP_ALIGN.CENTER)
note(s, "12 · APRESENTAÇÃO DE PROJETO. Imagem 2/3 superior + legenda. Em projeto real, troque o selo por 'CLIENTE' somente com autorização.")

# 13 DEPOIMENTO
s = slide(fd, VIOLET); label(s, "CASES", PAPER)
txt(s, MG, 230, 200, 200, "“", size=260, font=DISP, bold=True, color=LIME, name="Aspas")
txt(s, MG, 470, 920, 460, "[Depoimento real do cliente, com até 30 palavras, autorizado por escrito.]", size=60, font=DISP, bold=True, color=PAPER, line=1.0, name="Depoimento")
rect(s, MG, 1040, 120, 6, LIME)
txt(s, MG, 1070, 900, 100, [[("[Nome da pessoa]", {"bold": True})], "[Cargo] · [Marca]"], size=34, color=PAPER, name="Autoria")
note(s, "13 · DEPOIMENTO. REGRA: só publique depoimentos reais e autorizados. Nunca invente. Texto ≥ 48 px sobre Roxo (acessibilidade).")

# 14 CAMPANHA PROMOCIONAL
s = slide(fd, CORAL); picture(s, "ia-editorial.jpg", 540, 0, 540, H); bar(s, 300, 600, 700, LIME)
txt(s, MG, 120, 460, 60, "LANÇAMENTO", size=28, bold=True, name="Kicker")
txt(s, MG, 200, 520, 520, "Nova coleção. Sai da linha.", size=96, font=DISP, bold=True, line=0.92, name="Título")
txt(s, MG, 820, 440, 160, "[Condição: frete, brinde ou lista VIP, sem exagero de selos]", size=32, line=1.2, name="Oferta")
rect(s, MG, 1080, 420, 100, INK, shape=MSO_SHAPE.ROUNDED_RECTANGLE, name="Botão")
txt(s, MG, 1110, 420, 50, "Garantir ↗", size=38, bold=True, color=CORAL, align=PP_ALIGN.CENTER, name="Botão texto")
note(s, "14 · CAMPANHA PROMOCIONAL (linguagem Creative Commercial). Produto/benefício → condição → CTA. Preço e CTA sempre legíveis.")

fd.save(ROOT + "/03-CONTENT/templates/ZIGRA_Templates_Feed_1080x1350.pptx")

# ---------------- STORIES / REELS ----------------
H = 1920
st = deck(1080, H); SAFE_T, SAFE_B = 250, 340
def safe(s):
    pass  # áreas seguras documentadas nas notas e no README

s = slide(st, INK); bar(s, 560, 360, 760, LIME); label(s, "ESTÚDIO", PAPER, y=SAFE_T)
txt(s, MG, 760, 920, 600, [[("Sua marca não precisa seguir a linha. ", {})], [("Precisa criar a sua.", {"color": LIME})]], size=100, font=DISP, bold=True, color=PAPER, line=0.92, name="Título")
logo(s, "zigra-horizontal-cor-fundo-escuro-600px.png", MG, H - SAFE_B - 60, 60)
note(s, "S1 · STORY INSTITUCIONAL. Área segura: 250 px no topo e 340 px na base livres de texto.")

s = slide(st, PAPER); label(s, "THINKS", INK, y=SAFE_T)
txt(s, MG, 420, 920, 400, "Seu perfil vende ou só mostra?", size=104, font=DISP, bold=True, line=0.92, name="Pergunta")
rect(s, MG, 980, 920, 360, GRAY, name="Espaço para figurinha de enquete/caixa de pergunta")
txt(s, MG, 1130, 920, 60, "[Figurinha de enquete aqui]", size=30, color=MUTED, align=PP_ALIGN.CENTER)
note(s, "S2 · STORY INTERATIVO. Pergunta + espaço reservado para enquete/caixa. Ideal para gerar respostas no direct.")

s = slide(st, LIME); label(s, "ESTÚDIO", INK, y=SAFE_T)
txt(s, MG, 520, 920, 600, "10 ações para a sua vitrine digital, em 5 dias.", size=100, font=DISP, bold=True, line=0.92, name="Título")
txt(s, MG, 1160, 920, 120, "Diagnóstico de Vitrine Digital", size=40, bold=True, name="Serviço")
rect(s, MG, 1360, 920, 120, INK, shape=MSO_SHAPE.ROUNDED_RECTANGLE, name="Botão / área do link")
txt(s, MG, 1395, 920, 60, "Toque no link ↗", size=40, bold=True, color=LIME, align=PP_ALIGN.CENTER)
note(s, "S3 · STORY DE SERVIÇO / CTA. Posicione a figurinha de link sobre o botão.")

for front, bgc, barc, tc, title in [("THINKS", INK, PAPER, PAPER, "Pense além do feed."), ("CREATES", CORAL, INK, INK, "Como fotografar o produto com o celular."), ("LAB", INK, LIME, PAPER, "Testamos IA numa campanha de moda.")]:
    s = slide(st, bgc)
    if front == "LAB": rect(s, 0, 1100, 1080, 820, VIOLET)
    bar(s, 520, 520, 800, barc); label(s, front, tc, y=SAFE_T)
    txt(s, MG, 700, 920, 600, title, size=112, font=DISP, bold=True, color=tc, line=0.9, name="Título da capa")
    txt(s, MG, H - SAFE_B - 40, 600, 40, "REELS", size=26, bold=True, color=tc)
    note(s, f"CAPA DE REELS · {front}. Título de 2 a 6 palavras dentro do recorte central 1080×1350 (o feed mostra só o miolo 4:5: mantenha o texto entre y=285 e y=1635).")

s = slide(st, CORAL); picture(s, "ia-sandalia.jpg", 0, 0, 1080, 1100); bar(s, 520, 1080, 760, LIME)
txt(s, MG, 1180, 920, 300, "Lista VIP abre sexta.", size=104, font=DISP, bold=True, line=0.92, name="Título")
rect(s, MG, 1460, 920, 110, INK, shape=MSO_SHAPE.ROUNDED_RECTANGLE); txt(s, MG, 1492, 920, 50, "Entrar no WhatsApp ↗", size=38, bold=True, color=LIME, align=PP_ALIGN.CENTER)
note(s, "S-CAMPANHA. Imagem de produto + chamada + CTA. Linguagem Creative Commercial.")
st.save(ROOT + "/03-CONTENT/templates/ZIGRA_Templates_Stories_Reels_1080x1920.pptx")
print("ok")
