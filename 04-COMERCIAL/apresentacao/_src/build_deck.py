# ZIGRA Studio — Apresentação comercial v2 (PPTX editável)
# Gera: ../ZIGRA_Apresentacao_Comercial.pptx
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
import os

ROOT = "/home/user/zigra"
A = ROOT + "/04-COMERCIAL/portfolio/assets/"
LOGO_D = ROOT + "/02-BRANDING/logotipos/png/zigra-horizontal-cor-fundo-escuro-2000px.png"
LOGO_L = ROOT + "/02-BRANDING/logotipos/png/zigra-horizontal-cor-fundo-claro-2000px.png"
PORT = ROOT + "/04-COMERCIAL/portfolio/previews/"

INK = RGBColor(0x17, 0x17, 0x17); PAPER = RGBColor(0xF5, 0xF2, 0xEB)
LIME = RGBColor(0xB7, 0xF3, 0x4A); VIOLET = RGBColor(0x66, 0x55, 0xF5)
CORAL = RGBColor(0xFF, 0x70, 0x5D); MUTED = RGBColor(0x77, 0x76, 0x6F); MUTED_D = RGBColor(0xA9, 0xA6, 0x9D)
DISP, TEXT = "Space Grotesk", "DM Sans"

prs = Presentation()
prs.slide_width, prs.slide_height = Inches(13.333), Inches(7.5)
BL = prs.slide_layouts[6]
W, H = prs.slide_width, prs.slide_height
M = Inches(0.6)

def bg(s, color):
    f = s.background.fill; f.solid(); f.fore_color.rgb = color

def box(s, x, y, w, h, color, shape=MSO_SHAPE.RECTANGLE, rot=0):
    r = s.shapes.add_shape(shape, x, y, w, h)
    r.fill.solid(); r.fill.fore_color.rgb = color; r.line.fill.background(); r.rotation = rot
    r.shadow.inherit = False
    return r

def text(s, x, y, w, h, runs, size=16, font=TEXT, color=INK, bold=False, align=PP_ALIGN.LEFT,
         anchor=MSO_ANCHOR.TOP, spacing=None, line=None):
    """runs: str ou lista de parágrafos; cada parágrafo str ou lista de (texto, dict)"""
    tb = s.shapes.add_textbox(x, y, w, h); tf = tb.text_frame; tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = anchor
    paras = runs if isinstance(runs, list) else [runs]
    for i, para in enumerate(paras):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        if line: p.line_spacing = line
        if spacing is not None: p.space_after = Pt(spacing)
        parts = para if isinstance(para, list) else [(para, {})]
        for t, st in parts:
            r = p.add_run(); r.text = t
            r.font.name = st.get("font", font); r.font.size = Pt(st.get("size", size))
            r.font.bold = st.get("bold", bold); r.font.color.rgb = st.get("color", color)
            r.font.italic = st.get("italic", False)
    return tb

def kicker(s, x, y, t, color=INK, w=Inches(6)):
    return text(s, x, y, w, Inches(0.3), t.upper(), size=10, bold=True, color=color)

MONO_D = ROOT + "/02-BRANDING/logotipos/png/zigra-horizontal-mono-offwhite-2000px.png"
MONO_L = ROOT + "/02-BRANDING/logotipos/png/zigra-horizontal-mono-carvao-2000px.png"
def header(s, label, n, dark=False, mono=False):
    c = PAPER if dark else INK
    logo = (MONO_D if dark else MONO_L) if mono else (LOGO_D if dark else LOGO_L)
    s.shapes.add_picture(logo, M, Inches(0.42), height=Inches(0.36))
    text(s, W - M - Inches(5), Inches(0.48), Inches(5), Inches(0.3),
         [[(label.upper() + "   ", {"bold": True}), (f"{n:02d}", {"bold": True, "color": LIME if dark else MUTED})]],
         size=10, color=c, align=PP_ALIGN.RIGHT)

def title(s, t, y=Inches(1.25), size=40, color=INK, w=Inches(11.5)):
    return text(s, M, y, w, Inches(1.6), t, size=size, font=DISP, bold=True, color=color, line=0.95)

def notes(s, t): s.notes_slide.notes_text_frame.text = t

def diag_bar(s, x, y, w, color, h=Inches(0.32)):
    return box(s, x, y, w, h, color, rot=-15)

n = 0
def new(color=PAPER):
    global n; n += 1
    s = prs.slides.add_slide(BL); bg(s, color); return s

# ---------- 01 CAPA ----------
s = new(INK)
s.shapes.add_picture(A + "ia-editorial.jpg", Inches(8.4), 0, height=H)
diag_bar(s, Inches(5.6), Inches(4.7), Inches(6), LIME)
s.shapes.add_picture(LOGO_D, M, Inches(0.55), height=Inches(0.5))
text(s, M, Inches(2.0), Inches(7.6), Inches(3.2),
     [[("Sua marca não precisa seguir a linha. ", {})], [("Precisa criar a sua.", {"color": LIME})]],
     size=50, font=DISP, bold=True, color=PAPER, line=0.95)
text(s, M, Inches(5.9), Inches(7), Inches(0.9),
     ["Estratégia, criatividade e tecnologia para marcas de moda que querem crescer no digital.",
      [("Apresentação comercial · Creative Marketing Studio", {"color": MUTED_D, "size": 12})]],
     size=15, color=PAPER, spacing=6)
text(s, Inches(8.55), Inches(7.05), Inches(4.5), Inches(0.3), "Imagem conceitual gerada por IA", size=9, color=PAPER)
notes(s, "Abertura: apresente-se em 1 frase. 'A ZIGRA é um estúdio de marketing criativo para marcas de moda.' Pergunte sobre o momento da marca antes de seguir.")

# ---------- 02 O ESTÚDIO ----------
s = new()
header(s, "O estúdio", n)
title(s, "Um estúdio criativo para marcas de moda que querem ser lembradas.", size=34, w=Inches(11.5))
text(s, M, Inches(3.0), Inches(5.8), Inches(2.6),
     ["A ZIGRA combina estratégia, criatividade, design e tecnologia para que boutiques, lojas e marcas independentes "
      "fortaleçam a presença digital, comuniquem melhor o seu valor e cresçam.",
      [("Não somos uma fábrica de posts: entregamos um sistema de comunicação com identidade.", {"bold": True})]],
     size=16, spacing=12, line=1.2)
items = [("Estratégia", "Entender o negócio antes de propor.", INK, PAPER),
         ("Criatividade", "Conceitos e narrativas com personalidade.", CORAL, INK),
         ("Design", "Estratégia transformada em sistema visual.", PAPER, INK),
         ("Tecnologia", "IA e digital ampliando o que é possível.", VIOLET, PAPER)]
for i, (a, b, c, tc) in enumerate(items):
    x = Inches(6.9) + (i % 2) * Inches(2.95); y = Inches(3.0) + (i // 2) * Inches(1.95)
    r = box(s, x, y, Inches(2.8), Inches(1.8), c)
    if c == PAPER: r.line.color.rgb = INK; r.line.width = Pt(1)
    text(s, x + Inches(0.22), y + Inches(0.22), Inches(2.4), Inches(0.5), a, size=20, font=DISP, bold=True, color=tc)
    text(s, x + Inches(0.22), y + Inches(0.85), Inches(2.4), Inches(0.8), b, size=12, color=tc)
text(s, M, Inches(6.75), Inches(9), Inches(0.3), "Para quem: boutiques · moda feminina · calçados · acessórios · marcas independentes",
     size=11, bold=True, color=MUTED)
notes(s, "Reforce o recorte em moda: a ZIGRA fala a língua de coleção, vitrine e provador.")

# ---------- 03 MANIFESTO ----------
s = new(INK)
header(s, "Manifesto", n, dark=True)
diag_bar(s, Inches(-0.6), Inches(6.3), Inches(6.2), LIME)
text(s, M, Inches(1.4), Inches(11), Inches(2.6),
     [[("Sua marca não precisa seguir a linha.", {})], [("Precisa criar a sua.", {"color": LIME})]],
     size=60, font=DISP, bold=True, color=PAPER, line=0.95)
text(s, Inches(6.6), Inches(4.55), Inches(6.1), Inches(2.5),
     ["O mercado muda. As marcas também precisam mudar.",
      "O digital abriu espaço para que pequenos negócios competissem com marcas maiores. Mas estar presente não é o mesmo que se destacar.",
      "Acreditamos em ideias que fazem sentido, imagens que despertam interesse e estratégias que conectam marcas às pessoas."],
     size=15, color=PAPER, spacing=10, line=1.2)
notes(s, "Leia o título em voz alta e pare. O manifesto é a promessa emocional; o resto da apresentação prova como cumprimos.")

# ---------- 04 CENÁRIO ----------
s = new()
header(s, "O cenário", n)
title(s, "O que costuma travar o crescimento de uma marca de moda.", size=34, w=Inches(10))
probs = [("Marca sem posição clara", "A cliente não entende por que escolher você, e a conversa vira preço."),
         ("Redes sem constância", "Posts soltos, sem linha editorial nem identidade reconhecível."),
         ("Produto bom, imagem fraca", "Fotos e campanhas que não mostram o valor do que é vendido."),
         ("Anúncios sem método", "Impulsionar sem objetivo, sem teste e sem leitura de dados."),
         ("Interesse que se perde", "Quem quer comprar não encontra um caminho simples até o WhatsApp.")]
for i, (a, b) in enumerate(probs):
    y = Inches(2.55) + i * Inches(0.88)
    box(s, M, y, W - 2 * M, Emu(9525), RGBColor(0xD8, 0xD5, 0xCE))
    text(s, M, y + Inches(0.18), Inches(0.6), Inches(0.5), f"{i+1:02d}", size=14, font=DISP, bold=True, color=CORAL)
    text(s, M + Inches(0.7), y + Inches(0.15), Inches(4.2), Inches(0.5), a, size=19, font=DISP, bold=True)
    text(s, Inches(5.6), y + Inches(0.2), Inches(7.1), Inches(0.6), b, size=14)
notes(s, "Pergunte: 'Qual destes você mais reconhece hoje?' Anote. É a base do diagnóstico.")

# ---------- 05 POSICIONAMENTO ----------
s = new(LIME)
header(s, "Proposta de valor", n, mono=True)
text(s, M, Inches(1.3), Inches(11.8), Inches(2.2),
     "Sua marca com imagem à altura do seu produto. E um sistema para manter isso todo mês.",
     size=42, font=DISP, bold=True, line=0.95)
vals = [("Ser reconhecida", "Identidade e linha editorial próprias."),
        ("Valorizar o produto", "Direção de arte de moda: editorial e comercial."),
        ("Vender pelo digital", "Conteúdo com intenção e caminho até o WhatsApp."),
        ("Ganhar tempo", "Planejamento mensal e aprovação simples."),
        ("Saber o que funciona", "Relatório com leitura e próximos passos.")]
for i, (a, b) in enumerate(vals):
    x = M + i * Inches(2.45)
    box(s, x, Inches(4.15), Inches(2.3), Emu(19050), INK)
    text(s, x, Inches(4.35), Inches(2.25), Inches(0.5), a, size=17, font=DISP, bold=True)
    text(s, x, Inches(4.95), Inches(2.2), Inches(1.2), b, size=13)
text(s, M, Inches(6.6), Inches(12), Inches(0.4), "Estúdio criativo, não agência de posts: começamos pela estratégia e entregamos um sistema visual, não peças soltas.",
     size=12, bold=True)
notes(s, "Conecte cada ganho à dor citada pela cliente no slide anterior.")

# ---------- 06 DIFERENCIAIS ----------
s = new(INK)
header(s, "Diferenciais", n, dark=True)
title(s, "Por que a ZIGRA.", color=PAPER)
difs = [("Especialistas em moda", "Repertório, linguagem e oferta desenhados para boutiques, calçados, acessórios e marcas autorais.", LIME),
        ("Estratégia antes da estética", "Todo trabalho começa por diagnóstico: para quem, para quê e qual próxima ação.", PAPER),
        ("IA com critério", "Mais ideias e variações, com uma regra: o produto continua sendo o seu.", VIOLET),
        ("Sistema, não peças soltas", "Linha editorial, templates e guia que a marca mantém mesmo depois do projeto.", CORAL),
        ("Do tamanho do seu negócio", "Escopo enxuto, limites claros e início por um diagnóstico de baixo risco.", LIME)]
for i, (a, b, c) in enumerate(difs):
    x = M + i * Inches(2.45)
    box(s, x, Inches(2.6), Inches(0.5), Inches(0.08), c)
    text(s, x, Inches(2.9), Inches(2.25), Inches(0.9), a, size=19, font=DISP, bold=True, color=PAPER, line=0.95)
    text(s, x, Inches(3.95), Inches(2.2), Inches(2), b, size=13, color=MUTED_D, line=1.15)
notes(s, "Não use 'anos de experiência' nem 'resultados comprovados'. Sem dados reais, o diferencial se prova pelo portfólio conceitual e pelo diagnóstico.")

# ---------- 07 SERVIÇOS (escada) ----------
s = new()
header(s, "Serviços", n)
title(s, "Três formas de começar, do tamanho do seu momento.", size=34, w=Inches(11))
cols = [("01 · Entrada", "Diagnóstico de Vitrine Digital", "Análise do Instagram, WhatsApp e link na bio com 10 ações priorizadas. Baixo risco, decisão com dados.", INK, PAPER, LIME),
        ("02 · Projetos", "Identidade · Campanha de Coleção · Landing Page · Setup de Anúncios", "Entregas fechadas, com escopo, prazo e investimento definidos.", CORAL, INK, INK),
        ("03 · Recorrência", "Gestão Criativa de Conteúdo", "Planejamento, criação, publicação e relatório todo mês, com planos Start, Growth e Performance.", VIOLET, PAPER, LIME)]
for i, (k, a, b, c, tc, kc) in enumerate(cols):
    x = M + i * Inches(4.1); y = Inches(2.55) + (2 - i) * Inches(0.35)
    hgt = Inches(4.1) - (2 - i) * Inches(0.35) + i * Inches(0.0)
    box(s, x, y, Inches(3.95), Inches(6.95) - y, c)
    text(s, x + Inches(0.3), y + Inches(0.3), Inches(3.4), Inches(0.3), k.upper(), size=10, bold=True, color=kc)
    text(s, x + Inches(0.3), y + Inches(0.75), Inches(3.4), Inches(1.6), a, size=21, font=DISP, bold=True, color=tc, line=0.98)
    text(s, x + Inches(0.3), Inches(5.2), Inches(3.4), Inches(1.5), b, size=13, color=tc)
notes(s, "A escada reduz o risco: a cliente não precisa decidir por um contrato mensal no primeiro contato.")

# ---------- 08 DIAGNÓSTICO ----------
s = new(INK)
header(s, "Comece por aqui", n, dark=True)
kicker(s, M, Inches(1.3), "Oferta de entrada", LIME)
text(s, M, Inches(1.65), Inches(6.2), Inches(1.8), "Diagnóstico de Vitrine Digital", size=46, font=DISP, bold=True, color=PAPER, line=0.95)
text(s, M, Inches(3.6), Inches(5.6), Inches(1.4),
     "Para quem sabe que o perfil não está bom, mas não sabe o que mudar primeiro.", size=17, color=MUTED_D)
text(s, M, Inches(5.0), Inches(5.6), Inches(1.6),
     [[("Prazo: ", {"bold": True, "color": LIME}), ("5 dias úteis", {})],
      [("Investimento: ", {"bold": True, "color": LIME}), ("a partir de R$ 750", {})],
      [("Bônus: ", {"bold": True, "color": LIME}), ("valor abatido se você contratar um projeto ou plano em até 30 dias", {})]],
     size=14, color=PAPER, spacing=8)
deliv = ["Nota por área: bio, destaques, feed, Stories, WhatsApp e link", "10 ações priorizadas por impacto e esforço",
         "Proposta de linha editorial", "3 referências de direção de arte para a sua marca", "Bio reescrita, pronta para usar",
         "Reunião de 45 min para apresentar e tirar dúvidas"]
box(s, Inches(7.1), Inches(1.3), Inches(5.6), Inches(5.6), RGBColor(0x22, 0x22, 0x22))
kicker(s, Inches(7.45), Inches(1.6), "Você recebe", LIME)
text(s, Inches(7.45), Inches(2.05), Inches(5.0), Inches(4.6), [[("→  ", {"color": LIME, "bold": True}), (d, {})] for d in deliv],
     size=15, color=PAPER, spacing=14)
notes(s, "Oferta de entrada. Faixa de referência: R$ 750–1.200 (planilha revisada 2026). R$ 750 é o valor de lançamento. Não prometa resultados; prometa clareza.")

# ---------- 09 PLANOS ----------
s = new()
header(s, "Gestão criativa de conteúdo", n)
title(s, "Planos mensais", size=36)
plans = [("Fashion Start", "R$ 1.490", "Para profissionalizar a presença e criar consistência.",
          ["8 publicações de feed", "4 sequências de Stories", "2 vídeos curtos", "Calendário e legendas", "Agendamento", "Relatório + 1 reunião"], PAPER, INK, None),
         ("Fashion Growth", "R$ 2.490", "Para ampliar o alcance e atrair novas clientes.",
          ["12 publicações de feed", "8 sequências de Stories", "4 vídeos curtos", "Planejamento de campanha", "Gestão de Meta Ads", "Otimização semanal e relatório"], INK, PAPER, "Crescimento"),
         ("Fashion Performance", "R$ 3.990", "Para integrar conteúdo, mídia e conversão.",
          ["16 publicações de feed", "12 sequências de Stories", "6 vídeos curtos", "Gestão de Meta Ads", "1 landing page por trimestre", "Análise de conversão · reuniões quinzenais"], PAPER, INK, None)]
for i, (a, p, d, its, c, tc, tag) in enumerate(plans):
    x = M + i * Inches(4.1); y = Inches(2.2)
    r = box(s, x, y, Inches(3.95), Inches(4.45), c)
    if c == PAPER: r.line.color.rgb = INK; r.line.width = Pt(1)
    if tag:
        b = box(s, x + Inches(2.35), y - Inches(0.18), Inches(1.4), Inches(0.36), LIME, MSO_SHAPE.ROUNDED_RECTANGLE)
        text(s, x + Inches(2.35), y - Inches(0.12), Inches(1.4), Inches(0.3), tag.upper(), size=9, bold=True, align=PP_ALIGN.CENTER)
    text(s, x + Inches(0.3), y + Inches(0.3), Inches(3.4), Inches(0.4), a, size=20, font=DISP, bold=True, color=tc)
    text(s, x + Inches(0.3), y + Inches(0.8), Inches(3.4), Inches(0.6), [[(p, {"size": 30, "font": DISP, "bold": True}), (" /mês", {"size": 12})]], color=tc)
    text(s, x + Inches(0.3), y + Inches(1.5), Inches(3.4), Inches(0.6), d, size=12, color=MUTED_D if c == INK else MUTED)
    text(s, x + Inches(0.3), y + Inches(2.2), Inches(3.4), Inches(2.2), ["• " + t for t in its], size=12.5, color=tc, spacing=3)
text(s, M, Inches(6.85), Inches(12.2), Inches(0.5),
     "Valores de referência, confirmados em proposta após diagnóstico. Não incluem verba de mídia, produção presencial ou e-commerce. Implantação inicial cobrada à parte. Resultados não são garantidos.",
     size=10, color=MUTED)
notes(s, "Preços de referência da planilha revisada 2026. Capacidade: 14 h/semana (~36 h faturáveis/mês) comporta 1 cliente Start. Growth e Performance só com parceiro ou mais horas (D-03). Se o cliente não tem capacidade de investir em recorrência, conduza para o Diagnóstico ou um projeto.")

# ---------- 10 PROJETOS ----------
s = new(CORAL)
header(s, "Projetos sob demanda", n, mono=True)
title(s, "Entregas fechadas, com começo, meio e fim.", size=34, w=Inches(11))
projs = [("Identidade de Marca", "Posicionamento, logotipo, paleta, tipografia, tom de voz, mini-manual e templates.", "3–4 semanas", "R$ 2.500 – 5.000"),
         ("Campanha de Coleção", "Conceito, direção de arte, imagens (fotos e/ou IA preservando o produto), carrossel, Stories, Reel e criativos.", "2 semanas", "R$ 1.200 – 2.500"),
         ("Landing Page", "Página de coleção ou captação, integrada ao WhatsApp, com analytics básico.", "2–3 semanas", "R$ 1.800 – 3.500"),
         ("Setup de Meta Ads", "Conta, pixel, públicos, 1 campanha e 3 criativos, com guia de leitura.", "1 semana", "R$ 500 – 1.000")]
for i, (a, b, pz, v) in enumerate(projs):
    x = M + (i % 2) * Inches(6.1); y = Inches(2.4) + (i // 2) * Inches(2.2)
    box(s, x, y, Inches(5.95), Emu(19050), INK)
    text(s, x, y + Inches(0.18), Inches(3.8), Inches(0.5), a, size=22, font=DISP, bold=True)
    text(s, x + Inches(3.9), y + Inches(0.22), Inches(2.05), Inches(0.5), v, size=13, bold=True, align=PP_ALIGN.RIGHT)
    text(s, x, y + Inches(0.75), Inches(5.6), Inches(0.9), b, size=13)
    text(s, x, y + Inches(1.55), Inches(4), Inches(0.3), "Prazo: " + pz, size=11, bold=True)
text(s, M, Inches(6.85), Inches(12.2), Inches(0.4), "Faixas de referência, confirmadas em proposta. Site institucional, e-commerce e automação de WhatsApp sob consulta.", size=10)
notes(s, "Faixas de referência da planilha revisada 2026 (fontes públicas brasileiras). O valor final depende do escopo e vai na proposta.")

# ---------- 11 PROCESSO ----------
s = new()
header(s, "Como trabalhamos", n)
title(s, "Criatividade com processo. Estratégia com movimento.", size=34, w=Inches(11))
steps = [("01", "Entender", "Diagnóstico da marca, do público, do mercado e dos canais.", INK),
         ("02", "Criar", "Estratégia, conceito, identidade, conteúdo e campanhas.", CORAL),
         ("03", "Ativar", "Publicação, anúncios e caminho até o WhatsApp.", VIOLET),
         ("04", "Evoluir", "Leitura mensal dos indicadores e ajustes contínuos.", LIME)]
for i, (k, a, b, c) in enumerate(steps):
    x = M + i * Inches(3.07)
    box(s, x, Inches(2.6), Inches(2.9), Inches(0.12), c)
    text(s, x, Inches(2.9), Inches(2.9), Inches(0.4), k, size=14, font=DISP, bold=True, color=MUTED)
    text(s, x, Inches(3.3), Inches(2.9), Inches(0.6), a, size=28, font=DISP, bold=True)
    text(s, x, Inches(4.05), Inches(2.7), Inches(1.0), b, size=13)
box(s, M, Inches(5.35), W - 2 * M, Inches(1.45), INK)
text(s, M + Inches(0.3), Inches(5.55), Inches(3), Inches(0.3), "PRIMEIRO MÊS", size=10, bold=True, color=LIME)
text(s, M + Inches(0.3), Inches(5.9), Inches(11.6), Inches(0.8),
     "Semana 1: briefing e acessos  →  Semana 2: linha editorial e templates  →  Semana 3: primeiro lote aprovado  →  Semana 4: publicação e primeira leitura",
     size=14, color=PAPER)
notes(s, "Método unificado (resolve a contradição entre site e apresentação v1). Frentes editoriais (THINKS, CREATES...) são conteúdo, não etapas.")

# ---------- 12 APLICAÇÕES / PORTFÓLIO ----------
s = new(INK)
header(s, "Exemplos de aplicação", n, dark=True)
title(s, "Como pensamos, em projetos conceituais.", color=PAPER, size=34)
pics = [("pagina-03.jpg", "Ateliê Nora", "Reposicionamento de boutique"),
        ("pagina-09.jpg", "PASSO", "Campanha de calçados · teste A/B/C"),
        ("pagina-13.jpg", "LUME", "Conteúdo + landing page de acessórios")]
for i, (f, a, b) in enumerate(pics):
    x = M + i * Inches(4.1)
    s.shapes.add_picture(PORT + f, x, Inches(2.3), width=Inches(3.95))
    text(s, x, Inches(4.65), Inches(3.9), Inches(0.4), a, size=18, font=DISP, bold=True, color=PAPER)
    text(s, x, Inches(5.05), Inches(3.9), Inches(0.4), b, size=12, color=MUTED_D)
box(s, M, Inches(5.85), W - 2 * M, Inches(0.85), RGBColor(0x22, 0x22, 0x22))
text(s, M + Inches(0.3), Inches(6.0), Inches(11.8), Inches(0.6),
     [[("Projetos conceituais: ", {"bold": True, "color": LIME}),
       ("marcas fictícias criadas pela ZIGRA para demonstrar método e direção de arte. Não são clientes reais nem exibem resultados. Imagens geradas com IA. Portfólio completo em PDF.", {})]],
     size=12, color=PAPER)
notes(s, "Seja transparente: 'São projetos conceituais, feitos para mostrar como pensamos. Quer ver um aplicado à sua marca? O diagnóstico é o primeiro passo.'")

# ---------- 13 IA ----------
s = new(VIOLET)
header(s, "Tecnologia", n, dark=True, mono=True)
text(s, M, Inches(1.4), Inches(7.6), Inches(2.4),
     [[("IA produz possibilidades. ", {})], [("Direção criativa transforma possibilidades em campanhas.", {"color": LIME})]],
     size=40, font=DISP, bold=True, color=PAPER, line=0.95)
text(s, M, Inches(4.3), Inches(6.8), Inches(1.6),
     "Usamos inteligência artificial para gerar cenários, variações e testes com velocidade de marca grande, e revisamos cada imagem com um critério fixo.",
     size=16, color=PAPER)
box(s, Inches(8.6), Inches(1.4), Inches(4.13), Inches(5.3), INK)
text(s, Inches(8.9), Inches(1.7), Inches(3.6), Inches(0.3), "O PRODUTO CONTINUA SENDO O SEU", size=10, bold=True, color=LIME)
text(s, Inches(8.9), Inches(2.15), Inches(3.6), Inches(4.4),
     ["✓  Cor, textura e proporção preservadas", "✓  Caimento, estampa e costura revisados", "✓  Sem texto gerado pela IA na imagem",
      "✓  Sem mãos ou objetos deformados", "✓  Você aprova antes de publicar"], size=14, color=PAPER, spacing=14)
notes(s, "Diferencial LAB. Se a cliente tiver receio de IA, mostre que ela é opcional e sempre aprovada.")

# ---------- 14 PRÓXIMOS PASSOS ----------
s = new()
header(s, "Próximos passos", n)
title(s, "Como começar.", size=40)
nx = [("1", "Conversa", "20–30 min para entender o momento da sua marca."),
      ("2", "Diagnóstico ou proposta", "Você recebe o diagnóstico ou uma proposta com escopo, prazos e investimento."),
      ("3", "Implantação", "Briefing, acessos, linha editorial e templates."),
      ("4", "Movimento", "Publicação, leitura dos resultados e ajustes todo mês.")]
for i, (k, a, b) in enumerate(nx):
    y = Inches(2.4) + i * Inches(1.05)
    c = box(s, M, y, Inches(0.7), Inches(0.7), LIME if i == 0 else INK, MSO_SHAPE.OVAL)
    text(s, M, y + Inches(0.14), Inches(0.7), Inches(0.5), k, size=18, font=DISP, bold=True, color=INK if i == 0 else PAPER, align=PP_ALIGN.CENTER)
    text(s, M + Inches(1.0), y + Inches(0.02), Inches(4.5), Inches(0.4), a, size=20, font=DISP, bold=True)
    text(s, M + Inches(1.0), y + Inches(0.45), Inches(6.2), Inches(0.5), b, size=13, color=MUTED)
box(s, Inches(8.3), Inches(2.4), Inches(4.43), Inches(4.0), INK)
text(s, Inches(8.6), Inches(2.7), Inches(3.9), Inches(2), "Vamos colocar sua marca em movimento?", size=30, font=DISP, bold=True, color=PAPER, line=0.95)
b = box(s, Inches(8.6), Inches(5.3), Inches(3.4), Inches(0.6), LIME, MSO_SHAPE.ROUNDED_RECTANGLE)
b.adjustments[0] = 0.5
text(s, Inches(8.6), Inches(5.42), Inches(3.4), Inches(0.4), "Agendar conversa ↗", size=15, bold=True, align=PP_ALIGN.CENTER)
notes(s, "Feche com uma pergunta de agenda: 'Podemos marcar a conversa de 20 minutos para quinta ou sexta?'")

# ---------- 15 CONTATO ----------
s = new(INK)
s.shapes.add_picture(ROOT + "/02-BRANDING/logotipos/png/zigra-vertical-cor-fundo-escuro-2000px.png", Inches(4.9), Inches(1.2), height=Inches(3.2))
diag_bar(s, Inches(8.8), Inches(1.0), Inches(5), LIME)
contacts = [("WhatsApp", "(62) 99553-1398"), ("Instagram", "@zigramarketing"), ("Site", "zigra-vert.vercel.app")]
for i, (a, b) in enumerate(contacts):
    x = M + i * Inches(4.1)
    box(s, x, Inches(5.3), Inches(3.8), Emu(12700), LIME)
    text(s, x, Inches(5.45), Inches(3.8), Inches(0.3), a.upper(), size=10, bold=True, color=LIME)
    text(s, x, Inches(5.8), Inches(3.8), Inches(0.4), b, size=15, color=PAPER)
text(s, M, Inches(6.75), Inches(12), Inches(0.4), "Marcas em movimento.", size=16, font=DISP, bold=True, color=PAPER)
notes(s, "Contatos oficiais (D-04). O WhatsApp é o canal principal de fechamento. Inclua o e-mail profissional quando for criado.")

out = ROOT + "/04-COMERCIAL/apresentacao/ZIGRA_Apresentacao_Comercial.pptx"
prs.save(out); print("ok", n, "slides")
