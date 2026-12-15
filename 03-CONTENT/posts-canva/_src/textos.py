"""Textos das peças montadas no Canva com as imagens Nano Banana (lote 2026-12).
Fonte única: gera ../TEXTOS_PARA_CANVA.md e ../textos_canva_criar_em_lote.csv.
Uso: python3 textos.py"""
import csv
from pathlib import Path

IMG = "07-ASSETS/imagens-geradas/nano-banana/2026-12/"
TAGS = "#zigrastudio #marketingdemoda #marcasdemoda"
FRENTE_TAG = {"THINKS": "#estrategiademarca", "CREATES": "#direcaodearte", "LAB": "#iacomcriterio",
              "CASES": "#projetoconceitual", "NOTE": "#dicasparaboutique", "ESTÚDIO": "#direcaodearte"}
IA = "Imagem conceitual gerada por IA"

# Cada tela: (modelo do template, imagem ou None, {camada: texto})
# Camadas usam os nomes dos objetos dos PPTX de 03-CONTENT/templates.
POSTS = [
 dict(n="18", tipo="Feed 4:5 · post único", frente="THINKS", titulo="Marca autoral não é nicho. É critério.",
  telas=[("02 THINKS capa + foto", "zigra_01-institucional_manifesto-concreto_v01.jpg",
          {"Rótulo": "ZIGRA / THINKS", "Título": "Marca autoral não é nicho. É critério.", "Rodapé": "Estratégia", "Crédito": IA})],
  pos="Título na metade superior (y 160–520), off-white. A figura fica livre embaixo, à direita.",
  legenda="Nicho é o público que você escolhe. Critério é o que você se recusa a fazer: a estampa que não conversa com a coleção, a promoção que desvaloriza a peça, o post feito só para cumprir tabela.\nÉ o critério que deixa uma marca autoral reconhecível.\n→ Salve para reler antes da próxima coleção.",
  alt="Pessoa de terno off-white caminhando sozinha em um galpão de concreto escuro, com um feixe de luz verde-limão no chão."),

 dict(n="19", tipo="Feed 4:5 · carrossel de 6 telas", frente="THINKS", titulo="Estar presente não é se destacar.",
  telas=[("02 THINKS capa + foto", "zigra_02-thinks_tecido-espinha-de-peixe_v01.jpg",
          {"Rótulo": "ZIGRA / THINKS", "Título": "Estar presente não é se destacar.", "Rodapé": "Estratégia", "Paginação": "01/06 →", "Crédito": IA}),
         ("03 Lâmina interna", None, {"Rótulo": "ZIGRA / THINKS", "Número": "02", "Subtítulo": "Frequência sem direção vira ruído.",
          "Corpo": "Postar todo dia ajuda o algoritmo a mostrar a sua marca. Mas, se cada post fala de uma coisa e tem uma cara, a cliente vê muito e lembra pouco.", "Rodapé": "Estratégia", "Paginação": "02/06 →"}),
         ("03 Lâmina interna", None, {"Rótulo": "ZIGRA / THINKS", "Número": "03", "Subtítulo": "O que diferencia: um ponto de vista.",
          "Corpo": "Do que a sua marca discorda? Conforto antes de tendência, peça feita para durar, moda sem idade. Uma opinião clara afasta quem não é sua cliente e aproxima quem é.", "Rodapé": "Estratégia", "Paginação": "03/06 →"}),
         ("03 Lâmina interna", None, {"Rótulo": "ZIGRA / THINKS", "Número": "04", "Subtítulo": "Uma imagem reconhecível.",
          "Corpo": "Escolha uma luz, um fundo e um jeito de enquadrar o produto. Repita por 30 dias. É isso que faz a cliente reconhecer o seu post antes de ler o nome.", "Rodapé": "Estratégia", "Paginação": "04/06 →"}),
         ("03 Lâmina interna", None, {"Rótulo": "ZIGRA / THINKS", "Número": "05", "Subtítulo": "Uma oferta clara.",
          "Corpo": "O que você vende, para quem e como comprar. Se a cliente precisa perguntar o preço ou o caminho no direct, a vitrine ainda não está trabalhando por você.", "Rodapé": "Estratégia", "Paginação": "05/06 →"}),
         ("10 Carrossel CTA", None, {"Rótulo": "ZIGRA / THINKS", "Título": "Se a cliente cobrisse o seu logo, ela reconheceria o seu perfil?",
          "Botão texto": "Salve este post ↗", "Instrução": "Quer uma leitura do seu perfil? Comente DIAGNÓSTICO."})],
  pos="Capa: título no centro-esquerda (y 520), off-white sobre o tecido. Telas 2–6: modelos tipográficos, sem foto.",
  legenda="Presença é frequência. Destaque é decisão.\nUm ponto de vista, uma imagem reconhecível e uma oferta clara fazem mais pela sua marca do que postar todo dia.\n→ Salve para revisar o seu feed com esse olhar.",
  alt="Close de tecido de lã cinza-chumbo em padrão espinha de peixe, com uma dobra em diagonal."),

 dict(n="20", tipo="Feed 4:5 · carrossel de 5 telas", frente="LAB", titulo="IA produz possibilidades. Direção escolhe.",
  telas=[("05 LAB capa + foto", "zigra_05-lab_bolsa-ecos_v01.jpg",
          {"Rótulo": "ZIGRA / LAB", "Título": "IA produz possibilidades. Direção escolhe.", "Rodapé": "Experimento", "Paginação": "01/05 →", "Crédito": IA}),
         ("03 Lâmina interna", None, {"Rótulo": "ZIGRA / LAB", "Número": "01", "Subtítulo": "Antes da máquina, a direção.",
          "Corpo": "A IA só é tão boa quanto o pedido. Primeiro definimos o objetivo da peça e as referências da marca. Depois, o prompt em 6 blocos: assunto, linguagem, luz, câmera, cor e formato.", "Rodapé": "Experimento", "Paginação": "02/05 →"}),
         ("03 Lâmina interna", None, {"Rótulo": "ZIGRA / LAB", "Número": "02", "Subtítulo": "A etapa mais importante é dizer não.",
          "Corpo": "Geramos várias versões e descartamos a maioria: produto diferente do pedido, mão deformada, cor fora da paleta, texto inventado. Só segue o que passa no checklist.", "Rodapé": "Experimento", "Paginação": "03/05 →"}),
         ("03 Lâmina interna", None, {"Rótulo": "ZIGRA / LAB", "Número": "03", "Subtítulo": "Sem identidade, a IA não entra.",
          "Corpo": "A imagem aprovada é recortada no formato certo e recebe tipografia, cores e rótulos da marca. E toda imagem gerada é identificada como IA na legenda.", "Rodapé": "Experimento", "Paginação": "04/05 →"}),
         ("10 Carrossel CTA", None, {"Rótulo": "ZIGRA / LAB", "Título": "IA com critério é escolha, não atalho.",
          "Botão texto": "Salve este processo ↗", "Instrução": "Quer ver o antes e depois? Comente IA."})],
  pos="Capa: título no topo (y 180), off-white. As três bolsas ficam livres na metade de baixo.",
  legenda="Por aqui, a IA não substitui a direção de arte; ela amplia as opções.\nObjetivo e referências → prompt → geração → curadoria → ajuste → aplicação na identidade da marca.\nNa curadoria, a maior parte do que a máquina faz fica de fora.\n→ Salve para consultar quando for usar IA na sua marca.",
  alt="Três bolsas estruturadas iguais, sobrepostas como ecos, em roxo, carvão e verde-limão, sobre fundo escuro."),

 dict(n="21", tipo="Feed 4:5 · carrossel de 5 telas", frente="CASES", titulo="Ateliê Nora: a vitrine antes do feed. (PROJETO CONCEITUAL)",
  telas=[("12 Projeto (foto + faixa off-white)", "zigra_06-cases_boutique-acento-bordo_v01.jpg",
          {"Rótulo": "ZIGRA / CASES", "Selo": "PROJETO CONCEITUAL", "Título": "Ateliê Nora: a vitrine antes do feed.", "Paginação": "01/05 →", "Crédito": IA}),
         ("03 Lâmina interna", None, {"Rótulo": "ZIGRA / CASES", "Número": "01", "Subtítulo": "O desafio.",
          "Corpo": "Uma boutique de bairro com peças de ateliê e um Instagram que parecia o de qualquer loja: fotos sem padrão e nada que lembrasse a experiência de entrar na loja.", "Rodapé": "Projeto conceitual", "Paginação": "02/05 →"}),
         ("03 Lâmina interna", None, {"Rótulo": "ZIGRA / CASES", "Número": "02", "Subtítulo": "O conceito.",
          "Corpo": "Levar a calma da loja física para o feed: muita luz natural, tipografia editorial e uma única cor de destaque, o bordô.", "Rodapé": "Projeto conceitual", "Paginação": "03/05 →"}),
         ("03 Lâmina interna", None, {"Rótulo": "ZIGRA / CASES", "Número": "03", "Subtítulo": "A entrega.",
          "Corpo": "Um sistema de posts que a dona consegue manter sozinha: modelos de capa, de produto e de dica, com a mesma luz e o mesmo enquadramento.", "Rodapé": "Projeto conceitual", "Paginação": "04/05 →"}),
         ("10 Carrossel CTA", None, {"Rótulo": "ZIGRA / CASES", "Título": "Projeto conceitual: marca fictícia, método real.",
          "Botão texto": "Ver portfólio ↗", "Instrução": "O portfólio completo está no link da bio."})],
  pos="Capa no modelo 12: a foto ocupa os 900 px de cima (ajuste o recorte para mostrar a arara e o vaso bordô). Rótulo, selo e título (72 px, carvão) ficam embaixo, sobre o off-white; apague a caixa \"Descrição\" ou escreva nela: Identidade e sistema de posts para uma boutique de ateliê.",
  legenda="Projeto conceitual criado pela ZIGRA para mostrar o método. Não é um cliente real.\nO desafio: uma boutique de bairro com peças de ateliê e um Instagram que parecia o de qualquer loja.\nA resposta: luz natural, tipografia editorial, uma paleta bordô e um sistema de posts que a dona consegue manter sozinha.\n→ O portfólio completo está no link da bio.",
  alt="Interior de boutique clara com arara de roupas em linho, provador com cortina e um vaso bordô na janela."),

 dict(n="22", tipo="Feed 4:5 · carrossel de 5 telas", frente="NOTE", titulo="3 ajustes rápidos na sua vitrine digital.",
  telas=[("08 Carrossel capa + foto", "zigra_08-thinks_flatlay-blusa-linho_v01.jpg",
          {"Rótulo": "ZIGRA / NOTE", "Título": "3 ajustes rápidos na sua vitrine digital.", "Paginação": "Arraste →", "Crédito": IA}),
         ("03 Lâmina interna", None, {"Rótulo": "ZIGRA / NOTE", "Número": "01", "Subtítulo": "A bio diz o que, para quem e onde.",
          "Corpo": "Em uma linha: o que você vende, para quem e como comprar. Ex.: \"Moda feminina em linho para o dia a dia · Entrega em todo o Brasil · Compre pelo WhatsApp ↓\".", "Rodapé": "Anotação", "Paginação": "02/05 →"}),
         ("03 Lâmina interna", None, {"Rótulo": "ZIGRA / NOTE", "Número": "02", "Subtítulo": "Os destaques respondem antes da pergunta.",
          "Corpo": "Preço, troca e entrega são as dúvidas mais comuns no direct. Crie destaques como Novidades, Provador e Como comprar, e a cliente encontra a resposta sozinha.", "Rodapé": "Anotação", "Paginação": "03/05 →"}),
         ("03 Lâmina interna", None, {"Rótulo": "ZIGRA / NOTE", "Número": "03", "Subtítulo": "Os 9 últimos posts conversam entre si.",
          "Corpo": "Escolha um elemento para repetir: a mesma cor de fundo, a mesma luz ou o mesmo enquadramento. A grade ganha cara de marca sem precisar de designer todo dia.", "Rodapé": "Anotação", "Paginação": "04/05 →"}),
         ("10 Carrossel CTA", None, {"Rótulo": "ZIGRA / NOTE", "Título": "Quer saber o que mais está travando o seu perfil?",
          "Botão texto": "Peça seu diagnóstico ↗", "Instrução": "Comente DIAGNÓSTICO ou chame no WhatsApp (link na bio)."})],
  pos="Capa: título no topo (y 170), carvão sobre o off-white. Os objetos ficam livres no terço de baixo.",
  legenda="Três ajustes que você faz hoje, sem contratar ninguém:\n1. A bio diz o que você vende, para quem e como comprar.\n2. Os destaques respondem preço, troca e entrega antes da cliente perguntar.\n3. Os 9 últimos posts repetem uma cor, uma luz ou um enquadramento.\n→ Salve e aplique ainda hoje.",
  alt="Flat lay em fundo off-white: celular com grade de fotos desfocada, blusa de linho bege dobrada e caneca coral."),

 dict(n="23", tipo="Feed 4:5 · carrossel de 2 telas", frente="ESTÚDIO", titulo="Diagnóstico de Vitrine Digital",
  telas=[("11 Serviço capa + foto", "zigra_11-servico_mesa-diagnostico_v01-provisoria.jpg",
          {"Rótulo": "ZIGRA / ESTÚDIO", "Kicker": "SERVIÇO", "Título": "Diagnóstico de Vitrine Digital", "Paginação": "01/02 →", "Crédito": IA}),
         ("11 Serviço (tipográfico)", None, {"Rótulo": "ZIGRA / ESTÚDIO", "Kicker": "O QUE VOCÊ RECEBE", "Título": "Em 5 dias úteis:",
          "Item 1": "→  Análise de Instagram, WhatsApp e link na bio", "Item 2": "→  Relatório com 10 ações priorizadas", "Item 3": "→  Bio reescrita + reunião online de 45 min",
          "Botão texto": "Quero o meu ↗"})],
  pos="Capa: kicker e título na coluna esquerda, com até 500 px de largura (o título encosta nos tecidos se passar disso). Imagem provisória: troque-a pela versão editada quando ela existir.",
  legenda="Antes de contratar um plano, entenda o que está travando a sua marca.\nNo Diagnóstico de Vitrine Digital, a ZIGRA analisa o seu Instagram, o WhatsApp e o link na bio, e entrega um relatório com 10 ações priorizadas, a bio reescrita e uma reunião de 45 minutos para explicar tudo. Prazo: 5 dias úteis.\nValor de lançamento: R$ 750. Se você contratar um projeto ou plano em até 30 dias, o valor é abatido.\n→ Chame no WhatsApp com a palavra DIAGNÓSTICO.",
  alt="Mãos de uma mulher anotando em um caderno e segurando o celular, ao lado de amostras de tecido e uma cartela de cores, sobre mesa escura."),
]

STORIES = [
 dict(n="S1", tipo="Stories 9:16 · sequência de abertura, tela 1 de 3", frente="ESTÚDIO", titulo="A ZIGRA abriu as portas.",
  telas=[("S1 Story institucional + foto", "zigra_S1-story_porta-feixe-lime_v01.jpg",
          {"Rótulo": "ZIGRA / ESTÚDIO", "Título": "A ZIGRA abriu as portas.", "Apoio": "Estúdio de marketing criativo para marcas de moda.", "Crédito": IA})],
  pos="Rótulo em y 270, título em y 330, off-white. Logo opcional acima da faixa de 340 px da base.",
  legenda="(Stories não têm legenda.) Figurinha opcional: \"Ativar lembrete\" ou \"Ver perfil\".", alt=""),
 dict(n="S2", tipo="Stories 9:16 · sequência de abertura, tela 2 de 3", frente="THINKS", titulo="Seu perfil vende ou só mostra?",
  telas=[("S2 Story interativo (tipográfico, sem foto)", None,
          {"Rótulo": "ZIGRA / THINKS", "Pergunta": "Seu perfil vende ou só mostra?", "Figurinha de enquete": "Vende · Só mostra"})],
  pos="Use o modelo S2 como está (off-white). Ponha a figurinha de enquete sobre o retângulo cinza e apague o texto \"[Figurinha de enquete aqui]\".",
  legenda="(Stories não têm legenda.) Responda no direct quem votar \"Só mostra\".", alt=""),
 dict(n="S3", tipo="Stories 9:16 · sequência de abertura, tela 3 de 3", frente="ESTÚDIO", titulo="10 ações para a sua vitrine digital, em 5 dias úteis.",
  telas=[("S3 Story de serviço + foto", "zigra_S3-story_lupa-fundo-lime_v01.jpg",
          {"Rótulo": "ZIGRA / ESTÚDIO", "Título": "10 ações para a sua vitrine digital, em 5 dias úteis.", "Serviço": "Diagnóstico de Vitrine Digital", "Botão / área do link": "Toque no link ↗"})],
  pos="Título em y 340, carvão sobre o lime. Figurinha de link sobre o botão. Link: https://wa.me/5562995531398?text=Quero%20o%20Diagn%C3%B3stico",
  legenda="(Stories não têm legenda.) Texto da figurinha de link: \"Quero o meu diagnóstico\".", alt=""),
 dict(n="S4", tipo="Stories 9:16 · enquete de projeto conceitual", frente="CREATES", titulo="Qual mensagem vende esta sandália?",
  telas=[("S4 Story de campanha + foto", "zigra_S4-story_sandalia-degrau-coral_v01.jpg",
          {"Selo": "PROJETO CONCEITUAL", "Título": "Qual mensagem vende esta sandália?", "Figurinha de enquete": "Conforto · Atitude · Ocasião", "Crédito": IA})],
  pos="Foto nos 1100 px de cima; título em y 1180, carvão sobre o coral. Ponha a enquete no lugar do botão do modelo (y 1460). Selo no topo, abaixo da faixa de 250 px.",
  legenda="(Stories não têm legenda.) Use o resultado como gancho do post CREATES PASSO, quando ele estiver pronto.", alt=""),
]

REELS = [
 dict(n="R1", tipo="Capa de Reels 9:16", frente="THINKS", titulo="Posicionamento, sem jargão.",
  telas=[("R1 Capa THINKS + foto", "zigra_R1-reels_retrato-brinco-lime_v01.jpg",
          {"Rótulo": "ZIGRA / THINKS", "Título da capa": "Posicionamento, sem jargão.", "Rodapé": "REELS"})],
  pos="Título no topo (y 360), no máximo 2 linhas, off-white. O feed mostra só o recorte 4:5 (y 285–1635).",
  legenda="Posicionamento é a resposta para: por que comprar de você e não da loja ao lado?\nSe a resposta é \"preço\" ou \"qualidade\", ainda não é posicionamento.\n→ Salve e responda nos comentários: por que a sua cliente compra de você?",
  roteiro="0–3 s: \"Posicionamento não é slogan.\" · 3–12 s: \"É a resposta para: por que comprar de você e não da loja ao lado?\" · 12–22 s: \"Preço e qualidade todo mundo diz. Posicionamento é o que só você pode dizer.\" · 22–30 s: \"Escreva a sua resposta nos comentários.\"",
  alt="Retrato de mulher de cerca de 35 anos, de camisa off-white e brinco verde-limão, olhando para o lado sobre fundo escuro."),
 dict(n="R2", tipo="Capa de Reels 9:16", frente="CREATES", titulo="Como fotografar o produto com o celular.",
  telas=[("R2 Capa CREATES + foto", "zigra_R2-reels_mesa-bolsa-lenco-lime_v02-sem-rebatedor.jpg",
          {"Rótulo": "ZIGRA / CREATES", "Título da capa": "Como fotografar o produto com o celular.", "Rodapé": "REELS"})],
  pos="Título no topo (y 300) em cerca de 70 px, 2 linhas, carvão. Embaixo não cabe: o lenço e os óculos ocupam até y ≈ 1500.",
  legenda="Cinco regras para fotos de produto melhores, só com o celular:\n1. Luz de janela, de lado.\n2. Fundo liso, de uma cor.\n3. Celular na altura do produto.\n4. Lente 1x, sem zoom digital.\n5. O mesmo enquadramento em toda a coleção.\n→ Salve para a próxima sessão de fotos.",
  roteiro="Um corte por regra, de 4 a 5 s cada, com o texto da regra na tela (fonte DM Sans, dentro da área segura). Abra com o produto mal fotografado e feche com o resultado.",
  alt="Bolsa preta estruturada, lenço verde-limão e óculos escuros sobre fundo coral, com sombras marcadas."),
 dict(n="R3", tipo="Capa de Reels 9:16", frente="LAB", titulo="Como evitar a \"cara de IA\".",
  telas=[("R3 Capa LAB + foto", "zigra_R3-reels_perfil-ecos_v01.jpg",
          {"Rótulo": "ZIGRA / LAB", "Título da capa": "Como evitar a \"cara de IA\".", "Rodapé": "REELS"})],
  pos="Título no topo (y 335) em cerca de 84 px, no máximo 2 linhas, off-white.",
  legenda="Três cuidados para imagens de IA não parecerem de IA:\n1. Peça fotografia real: textura de tecido e de pele, pequenas imperfeições.\n2. Nada de texto dentro da imagem: o texto entra depois, no template da marca.\n3. Compare com o produto real, lado a lado. Cor diferente = imagem reprovada.\n→ Salve antes de gerar a próxima imagem.",
  roteiro="0–3 s: capa. Depois, um corte por cuidado, mostrando uma imagem reprovada × uma aprovada (use as do lote 12/2026, com o rótulo de IA).",
  alt="Perfil de mulher fragmentado em faixas, com ecos em roxo e verde-limão sobre fundo escuro."),
]

EXTRA = [
 dict(n="P1", tipo="Apresentação / capa 16:9", frente="ESTÚDIO", titulo="Marcas em movimento.",
  telas=[("P1 Capa 16:9 + foto", "zigra_P1-apresentacao_alfaiataria-faixa-lime_v01.jpg",
          {"Rótulo": "ZIGRA / ESTÚDIO", "Título": "Marcas em movimento.", "Subtítulo": "Estúdio de marketing criativo para marcas de moda.",
           "Contatos": "@zigramarketing · WhatsApp (62) 99553-1398 · zigra-vert.vercel.app", "Crédito": IA})],
  pos="Texto nos dois terços da esquerda (x 120–1000), carvão. Uso: capa do deck comercial, capa de PDF ou banner.",
  legenda="", alt="Modelo em alfaiataria carvão caminhando em estúdio claro, com faixa de luz verde-limão na parede."),
]

def md_post(p):
    out = [f"### {p['n']} · {p['frente']} · {p['titulo']}", f"*{p['tipo']}*", ""]
    for i, (modelo, img, camadas) in enumerate(p["telas"], 1):
        out.append(f"**Tela {i}** · modelo `{modelo}`" + (f" · imagem `{img}`" if img else " · sem foto"))
        out.append("")
        out.append("| Camada | Texto |")
        out.append("|---|---|")
        out += [f"| {k} | {v} |" for k, v in camadas.items()]
        out.append("")
    out.append(f"**Posição:** {p['pos']}")
    out.append("")
    if p.get("roteiro"):
        out += [f"**Roteiro do vídeo:** {p['roteiro']}", ""]
    if p["legenda"]:
        tag = "" if p["legenda"].startswith("(") else f"\n{TAGS} {FRENTE_TAG[p['frente']]}"
        out += ["**Legenda**", "```", p["legenda"] + tag, "```", ""]
    if p["alt"]:
        out += [f"**Texto alternativo** (Instagram → Configurações avançadas → Escrever texto alternativo): {p['alt']}", ""]
    return out

if __name__ == "__main__":
    here = Path(__file__).resolve().parent.parent
    head = Path(__file__).with_name("cabecalho.md").read_text(encoding="utf-8")
    lines = [head.rstrip(), "", "## 3. Feed: posts 18 a 23", ""]
    for p in POSTS: lines += md_post(p)
    lines += ["## 4. Stories", ""]
    for p in STORIES: lines += md_post(p)
    lines += ["## 5. Capas de Reels", ""]
    for p in REELS: lines += md_post(p)
    lines += ["## 6. Apresentação", ""]
    for p in EXTRA: lines += md_post(p)
    lines += [Path(__file__).with_name("rodape.md").read_text(encoding="utf-8").rstrip(), ""]
    (here / "TEXTOS_PARA_CANVA.md").write_text("\n".join(lines), encoding="utf-8")

    cols = ["peca", "tela", "modelo", "imagem"]
    rows = []
    for p in POSTS + STORIES + REELS + EXTRA:
        for i, (modelo, img, camadas) in enumerate(p["telas"], 1):
            r = {"peca": p["n"], "tela": i, "modelo": modelo, "imagem": (IMG + img) if img else ""}
            for k, v in camadas.items():
                if k not in cols: cols.append(k)
                r[k] = v
            rows.append(r)
    with open(here / "textos_canva_criar_em_lote.csv", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=cols); w.writeheader(); w.writerows(rows)
    print("ok", len(rows), "telas")
