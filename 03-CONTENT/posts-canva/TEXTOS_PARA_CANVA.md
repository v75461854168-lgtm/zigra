# ZIGRA: textos para montar os posts no Canva (imagens Nano Banana, lote 12/2026)

> **O que é:** o texto de cada camada de cada tela, pronto para colar no Canva, mais a legenda, as hashtags e o texto alternativo de cada post.
> **Imagens:** `07-ASSETS/imagens-geradas/nano-banana/2026-12/` (só as aprovadas na `03-CONTENT/lab/avaliacao-2026-12/AVALIACAO_IMAGENS_2026-12.md`).
> **Modelos:** `03-CONTENT/templates/ZIGRA_Templates_Feed_1080x1350.pptx` e `ZIGRA_Templates_Stories_Reels_1080x1920.pptx`. Os nomes da coluna "Camada" são os nomes dos objetos nesses arquivos.
> **Também em planilha:** `textos_canva_criar_em_lote.csv` (uma linha por tela), para copiar e colar ou para o "Criar em lote" do Canva.
> **Fonte única:** `_src/textos.py`. Para mudar um texto, edite ali e rode `python3 _src/textos.py`, que regera este arquivo e o CSV.

## 1. Onde estes posts entram

O perfil já tem 17 posts prontos com as artes do Gemini (`03-CONTENT/posts-instagram/`). Estes são os **próximos**: a numeração continua do 18 ao 23.
Para não repetir o que já está nos 17, os títulos "Sua marca não precisa seguir a linha", "Pense além do feed" e "5 erros que enfraquecem o Instagram" **não** foram reaproveitados. As imagens dessas pautas receberam outros temas do banco de pautas (`03-CONTENT/SISTEMA_EDITORIAL_E_PAUTAS.md`, seção 4):

| Post | Imagem | Tema | Por quê |
|---|---|---|---|
| 18 | Figura em concreto | THINKS · Marca autoral não é nicho, é critério | O manifesto já está no post 01 |
| 19 | Tecido | THINKS · Estar presente não é se destacar | Da grade inicial; não usado nos 17 |
| 20 | Bolsas em eco | LAB · IA produz possibilidades. Direção escolhe | Aprofunda o post 06 com o processo |
| 21 | Boutique | CASES · Ateliê Nora: a vitrine antes do feed | Continuação do case do post 07 ("Bastidor do Ateliê Nora") |
| 22 | Flat lay | NOTE · 3 ajustes rápidos na vitrine digital | Da grade inicial; o "5 erros" já está no post 05 |
| 23 | Mesa de trabalho | Serviço · Diagnóstico de Vitrine Digital | Os 17 não têm um post só do Diagnóstico |

**Ordem sugerida:** depois do post 17, siga do 18 ao 23 no ritmo de seg/qua/sex. A sequência de Stories S1 → S2 → S3 pode sair junto com o post 23 (Diagnóstico). Os Reels R1–R3 entram um por semana, quando os vídeos estiverem gravados.

## 2. Como montar no Canva (passo a passo)

1. **Fontes:** instale Space Grotesk e DM Sans no Canva (Brand Kit → Fontes → Enviar fonte; arquivos em `02-BRANDING/tipografia/`). Sem elas, o Canva troca a fonte ao importar.
2. **Importar o modelo:** Canva → Criar design → Importar arquivo → escolha o `.pptx` de feed ou de stories. Cada slide vira uma página editável.
3. **Duplicar a página** do modelo indicado em cada tela. No PPTX de feed, o número é a página (ex.: "03 Lâmina interna" = página 3). No PPTX de Stories/Reels, a ordem é: S1 = pág. 1, S2 = pág. 2, S3 = pág. 3, R1 = pág. 4, R2 = pág. 5, R3 = pág. 6, S4 = pág. 7. O P1 (16:9) não tem modelo: crie um design de 1920×1080 no Canva.
4. **Trocar a imagem:** envie a foto da pasta indicada, arraste-a sobre o objeto "IMAGEM" ou, nos modelos tipográficos, use-a como fundo (clique direito → Definir imagem como plano de fundo). Os recortes já estão no tamanho certo.
5. **Colar os textos:** clique em cada caixa e cole o texto da camada com o mesmo nome. Camadas que não existem no modelo (ex.: "Crédito", "Selo" e "Apoio" sobre foto) são caixas novas: use DM Sans de 20–26 px.
6. **Conferir:** título de capa em Space Grotesk Bold de 96–120 px (até 8 palavras); corpo em DM Sans de 32–36 px (mínimo 30); margem de 80 px; nos Stories, nada de texto nos 250 px do topo nem nos 340 px da base.
7. **Exportar:** Compartilhar → Baixar → PNG, todas as páginas, sem fundo transparente. Feed em 1080×1350 e Stories/Reels em 1080×1920.

**Criar em lote (opcional, Canva Pro):** monte uma página-modelo, vá em Apps → Criar em lote → Enviar CSV, escolha `textos_canva_criar_em_lote.csv`, ligue cada caixa de texto à coluna de mesmo nome e gere as páginas. Filtre as linhas pelo `modelo` antes, porque cada modelo tem camadas diferentes. As imagens não entram pelo CSV: troque-as à mão.

### Regras que valem para todas as peças

- **Crédito:** toda tela com imagem gerada leva a linha "Imagem conceitual gerada por IA" (DM Sans 20 px, na base, dentro da margem). A legenda também indica IA quando o post é de projeto conceitual.
- **Projeto conceitual:** o Ateliê Nora e o PASSO (sandália) são marcas fictícias. O selo "PROJETO CONCEITUAL" vai na arte e a frase vai na legenda.
- **Nada inventado:** nenhum texto cita cliente, número de resultado ou depoimento. O único valor citado é o do Diagnóstico (R$ 750, valor de lançamento), na legenda do post 23.
- **Uma ação por legenda:** salvar, comentar uma palavra ou chamar no WhatsApp.
- **Hashtags:** até 5, a base `#zigrastudio #marketingdemoda #marcasdemoda` + a da frente. Já estão nas legendas.

## 3. Feed: posts 18 a 23

### 18 · THINKS · Marca autoral não é nicho. É critério.
*Feed 4:5 · post único*

**Tela 1** · modelo `02 THINKS capa + foto` · imagem `zigra_01-institucional_manifesto-concreto_v01.jpg`

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / THINKS |
| Título | Marca autoral não é nicho. É critério. |
| Rodapé | Estratégia |
| Crédito | Imagem conceitual gerada por IA |

**Posição:** Título na metade superior (y 160–520), off-white. A figura fica livre embaixo, à direita.

**Legenda**
```
Nicho é o público que você escolhe. Critério é o que você se recusa a fazer: a estampa que não conversa com a coleção, a promoção que desvaloriza a peça, o post feito só para cumprir tabela.
É o critério que deixa uma marca autoral reconhecível.
→ Salve para reler antes da próxima coleção.
#zigrastudio #marketingdemoda #marcasdemoda #estrategiademarca
```

**Texto alternativo** (Instagram → Configurações avançadas → Escrever texto alternativo): Pessoa de terno off-white caminhando sozinha em um galpão de concreto escuro, com um feixe de luz verde-limão no chão.

### 19 · THINKS · Estar presente não é se destacar.
*Feed 4:5 · carrossel de 6 telas*

**Tela 1** · modelo `02 THINKS capa + foto` · imagem `zigra_02-thinks_tecido-espinha-de-peixe_v01.jpg`

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / THINKS |
| Título | Estar presente não é se destacar. |
| Rodapé | Estratégia |
| Paginação | 01/06 → |
| Crédito | Imagem conceitual gerada por IA |

**Tela 2** · modelo `03 Lâmina interna` · sem foto

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / THINKS |
| Número | 02 |
| Subtítulo | Frequência sem direção vira ruído. |
| Corpo | Postar todo dia ajuda o algoritmo a mostrar a sua marca. Mas, se cada post fala de uma coisa e tem uma cara, a cliente vê muito e lembra pouco. |
| Rodapé | Estratégia |
| Paginação | 02/06 → |

**Tela 3** · modelo `03 Lâmina interna` · sem foto

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / THINKS |
| Número | 03 |
| Subtítulo | O que diferencia: um ponto de vista. |
| Corpo | Do que a sua marca discorda? Conforto antes de tendência, peça feita para durar, moda sem idade. Uma opinião clara afasta quem não é sua cliente e aproxima quem é. |
| Rodapé | Estratégia |
| Paginação | 03/06 → |

**Tela 4** · modelo `03 Lâmina interna` · sem foto

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / THINKS |
| Número | 04 |
| Subtítulo | Uma imagem reconhecível. |
| Corpo | Escolha uma luz, um fundo e um jeito de enquadrar o produto. Repita por 30 dias. É isso que faz a cliente reconhecer o seu post antes de ler o nome. |
| Rodapé | Estratégia |
| Paginação | 04/06 → |

**Tela 5** · modelo `03 Lâmina interna` · sem foto

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / THINKS |
| Número | 05 |
| Subtítulo | Uma oferta clara. |
| Corpo | O que você vende, para quem e como comprar. Se a cliente precisa perguntar o preço ou o caminho no direct, a vitrine ainda não está trabalhando por você. |
| Rodapé | Estratégia |
| Paginação | 05/06 → |

**Tela 6** · modelo `10 Carrossel CTA` · sem foto

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / THINKS |
| Título | Se a cliente cobrisse o seu logo, ela reconheceria o seu perfil? |
| Botão texto | Salve este post ↗ |
| Instrução | Quer uma leitura do seu perfil? Comente DIAGNÓSTICO. |

**Posição:** Capa: título no centro-esquerda (y 520), off-white sobre o tecido. Telas 2–6: modelos tipográficos, sem foto.

**Legenda**
```
Presença é frequência. Destaque é decisão.
Um ponto de vista, uma imagem reconhecível e uma oferta clara fazem mais pela sua marca do que postar todo dia.
→ Salve para revisar o seu feed com esse olhar.
#zigrastudio #marketingdemoda #marcasdemoda #estrategiademarca
```

**Texto alternativo** (Instagram → Configurações avançadas → Escrever texto alternativo): Close de tecido de lã cinza-chumbo em padrão espinha de peixe, com uma dobra em diagonal.

### 20 · LAB · IA produz possibilidades. Direção escolhe.
*Feed 4:5 · carrossel de 5 telas*

**Tela 1** · modelo `05 LAB capa + foto` · imagem `zigra_05-lab_bolsa-ecos_v01.jpg`

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / LAB |
| Título | IA produz possibilidades. Direção escolhe. |
| Rodapé | Experimento |
| Paginação | 01/05 → |
| Crédito | Imagem conceitual gerada por IA |

**Tela 2** · modelo `03 Lâmina interna` · sem foto

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / LAB |
| Número | 01 |
| Subtítulo | Antes da máquina, a direção. |
| Corpo | A IA só é tão boa quanto o pedido. Primeiro definimos o objetivo da peça e as referências da marca. Depois, o prompt em 6 blocos: assunto, linguagem, luz, câmera, cor e formato. |
| Rodapé | Experimento |
| Paginação | 02/05 → |

**Tela 3** · modelo `03 Lâmina interna` · sem foto

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / LAB |
| Número | 02 |
| Subtítulo | A etapa mais importante é dizer não. |
| Corpo | Geramos várias versões e descartamos a maioria: produto diferente do pedido, mão deformada, cor fora da paleta, texto inventado. Só segue o que passa no checklist. |
| Rodapé | Experimento |
| Paginação | 03/05 → |

**Tela 4** · modelo `03 Lâmina interna` · sem foto

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / LAB |
| Número | 03 |
| Subtítulo | Sem identidade, a IA não entra. |
| Corpo | A imagem aprovada é recortada no formato certo e recebe tipografia, cores e rótulos da marca. E toda imagem gerada é identificada como IA na legenda. |
| Rodapé | Experimento |
| Paginação | 04/05 → |

**Tela 5** · modelo `10 Carrossel CTA` · sem foto

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / LAB |
| Título | IA com critério é escolha, não atalho. |
| Botão texto | Salve este processo ↗ |
| Instrução | Quer ver o antes e depois? Comente IA. |

**Posição:** Capa: título no topo (y 180), off-white. As três bolsas ficam livres na metade de baixo.

**Legenda**
```
Por aqui, a IA não substitui a direção de arte; ela amplia as opções.
Objetivo e referências → prompt → geração → curadoria → ajuste → aplicação na identidade da marca.
Na curadoria, a maior parte do que a máquina faz fica de fora.
→ Salve para consultar quando for usar IA na sua marca.
#zigrastudio #marketingdemoda #marcasdemoda #iacomcriterio
```

**Texto alternativo** (Instagram → Configurações avançadas → Escrever texto alternativo): Três bolsas estruturadas iguais, sobrepostas como ecos, em roxo, carvão e verde-limão, sobre fundo escuro.

### 21 · CASES · Ateliê Nora: a vitrine antes do feed. (PROJETO CONCEITUAL)
*Feed 4:5 · carrossel de 5 telas*

**Tela 1** · modelo `12 Projeto (foto + faixa off-white)` · imagem `zigra_06-cases_boutique-acento-bordo_v01.jpg`

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / CASES |
| Selo | PROJETO CONCEITUAL |
| Título | Ateliê Nora: a vitrine antes do feed. |
| Paginação | 01/05 → |
| Crédito | Imagem conceitual gerada por IA |

**Tela 2** · modelo `03 Lâmina interna` · sem foto

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / CASES |
| Número | 01 |
| Subtítulo | O desafio. |
| Corpo | Uma boutique de bairro com peças de ateliê e um Instagram que parecia o de qualquer loja: fotos sem padrão e nada que lembrasse a experiência de entrar na loja. |
| Rodapé | Projeto conceitual |
| Paginação | 02/05 → |

**Tela 3** · modelo `03 Lâmina interna` · sem foto

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / CASES |
| Número | 02 |
| Subtítulo | O conceito. |
| Corpo | Levar a calma da loja física para o feed: muita luz natural, tipografia editorial e uma única cor de destaque, o bordô. |
| Rodapé | Projeto conceitual |
| Paginação | 03/05 → |

**Tela 4** · modelo `03 Lâmina interna` · sem foto

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / CASES |
| Número | 03 |
| Subtítulo | A entrega. |
| Corpo | Um sistema de posts que a dona consegue manter sozinha: modelos de capa, de produto e de dica, com a mesma luz e o mesmo enquadramento. |
| Rodapé | Projeto conceitual |
| Paginação | 04/05 → |

**Tela 5** · modelo `10 Carrossel CTA` · sem foto

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / CASES |
| Título | Projeto conceitual: marca fictícia, método real. |
| Botão texto | Ver portfólio ↗ |
| Instrução | O portfólio completo está no link da bio. |

**Posição:** Capa no modelo 12: a foto ocupa os 900 px de cima (ajuste o recorte para mostrar a arara e o vaso bordô). Rótulo, selo e título (72 px, carvão) ficam embaixo, sobre o off-white; apague a caixa "Descrição" ou escreva nela: Identidade e sistema de posts para uma boutique de ateliê.

**Legenda**
```
Projeto conceitual criado pela ZIGRA para mostrar o método. Não é um cliente real.
O desafio: uma boutique de bairro com peças de ateliê e um Instagram que parecia o de qualquer loja.
A resposta: luz natural, tipografia editorial, uma paleta bordô e um sistema de posts que a dona consegue manter sozinha.
→ O portfólio completo está no link da bio.
#zigrastudio #marketingdemoda #marcasdemoda #projetoconceitual
```

**Texto alternativo** (Instagram → Configurações avançadas → Escrever texto alternativo): Interior de boutique clara com arara de roupas em linho, provador com cortina e um vaso bordô na janela.

### 22 · NOTE · 3 ajustes rápidos na sua vitrine digital.
*Feed 4:5 · carrossel de 5 telas*

**Tela 1** · modelo `08 Carrossel capa + foto` · imagem `zigra_08-thinks_flatlay-blusa-linho_v01.jpg`

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / NOTE |
| Título | 3 ajustes rápidos na sua vitrine digital. |
| Paginação | Arraste → |
| Crédito | Imagem conceitual gerada por IA |

**Tela 2** · modelo `03 Lâmina interna` · sem foto

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / NOTE |
| Número | 01 |
| Subtítulo | A bio diz o que, para quem e onde. |
| Corpo | Em uma linha: o que você vende, para quem e como comprar. Ex.: "Moda feminina em linho para o dia a dia · Entrega em todo o Brasil · Compre pelo WhatsApp ↓". |
| Rodapé | Anotação |
| Paginação | 02/05 → |

**Tela 3** · modelo `03 Lâmina interna` · sem foto

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / NOTE |
| Número | 02 |
| Subtítulo | Os destaques respondem antes da pergunta. |
| Corpo | Preço, troca e entrega são as dúvidas mais comuns no direct. Crie destaques como Novidades, Provador e Como comprar, e a cliente encontra a resposta sozinha. |
| Rodapé | Anotação |
| Paginação | 03/05 → |

**Tela 4** · modelo `03 Lâmina interna` · sem foto

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / NOTE |
| Número | 03 |
| Subtítulo | Os 9 últimos posts conversam entre si. |
| Corpo | Escolha um elemento para repetir: a mesma cor de fundo, a mesma luz ou o mesmo enquadramento. A grade ganha cara de marca sem precisar de designer todo dia. |
| Rodapé | Anotação |
| Paginação | 04/05 → |

**Tela 5** · modelo `10 Carrossel CTA` · sem foto

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / NOTE |
| Título | Quer saber o que mais está travando o seu perfil? |
| Botão texto | Peça seu diagnóstico ↗ |
| Instrução | Comente DIAGNÓSTICO ou chame no WhatsApp (link na bio). |

**Posição:** Capa: título no topo (y 170), carvão sobre o off-white. Os objetos ficam livres no terço de baixo.

**Legenda**
```
Três ajustes que você faz hoje, sem contratar ninguém:
1. A bio diz o que você vende, para quem e como comprar.
2. Os destaques respondem preço, troca e entrega antes da cliente perguntar.
3. Os 9 últimos posts repetem uma cor, uma luz ou um enquadramento.
→ Salve e aplique ainda hoje.
#zigrastudio #marketingdemoda #marcasdemoda #dicasparaboutique
```

**Texto alternativo** (Instagram → Configurações avançadas → Escrever texto alternativo): Flat lay em fundo off-white: celular com grade de fotos desfocada, blusa de linho bege dobrada e caneca coral.

### 23 · ESTÚDIO · Diagnóstico de Vitrine Digital
*Feed 4:5 · carrossel de 2 telas*

**Tela 1** · modelo `11 Serviço capa + foto` · imagem `zigra_11-servico_mesa-diagnostico_v01-provisoria.jpg`

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / ESTÚDIO |
| Kicker | SERVIÇO |
| Título | Diagnóstico de Vitrine Digital |
| Paginação | 01/02 → |
| Crédito | Imagem conceitual gerada por IA |

**Tela 2** · modelo `11 Serviço (tipográfico)` · sem foto

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / ESTÚDIO |
| Kicker | O QUE VOCÊ RECEBE |
| Título | Em 5 dias úteis: |
| Item 1 | →  Análise de Instagram, WhatsApp e link na bio |
| Item 2 | →  Relatório com 10 ações priorizadas |
| Item 3 | →  Bio reescrita + reunião online de 45 min |
| Botão texto | Quero o meu ↗ |

**Posição:** Capa: kicker e título na coluna esquerda, com até 500 px de largura (o título encosta nos tecidos se passar disso). Imagem provisória: troque-a pela versão editada quando ela existir.

**Legenda**
```
Antes de contratar um plano, entenda o que está travando a sua marca.
No Diagnóstico de Vitrine Digital, a ZIGRA analisa o seu Instagram, o WhatsApp e o link na bio, e entrega um relatório com 10 ações priorizadas, a bio reescrita e uma reunião de 45 minutos para explicar tudo. Prazo: 5 dias úteis.
Valor de lançamento: R$ 750. Se você contratar um projeto ou plano em até 30 dias, o valor é abatido.
→ Chame no WhatsApp com a palavra DIAGNÓSTICO.
#zigrastudio #marketingdemoda #marcasdemoda #direcaodearte
```

**Texto alternativo** (Instagram → Configurações avançadas → Escrever texto alternativo): Mãos de uma mulher anotando em um caderno e segurando o celular, ao lado de amostras de tecido e uma cartela de cores, sobre mesa escura.

## 4. Stories

### S1 · ESTÚDIO · A ZIGRA abriu as portas.
*Stories 9:16 · sequência de abertura, tela 1 de 3*

**Tela 1** · modelo `S1 Story institucional + foto` · imagem `zigra_S1-story_porta-feixe-lime_v01.jpg`

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / ESTÚDIO |
| Título | A ZIGRA abriu as portas. |
| Apoio | Estúdio de marketing criativo para marcas de moda. |
| Crédito | Imagem conceitual gerada por IA |

**Posição:** Rótulo em y 270, título em y 330, off-white. Logo opcional acima da faixa de 340 px da base.

**Legenda**
```
(Stories não têm legenda.) Figurinha opcional: "Ativar lembrete" ou "Ver perfil".
```

### S2 · THINKS · Seu perfil vende ou só mostra?
*Stories 9:16 · sequência de abertura, tela 2 de 3*

**Tela 1** · modelo `S2 Story interativo (tipográfico, sem foto)` · sem foto

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / THINKS |
| Pergunta | Seu perfil vende ou só mostra? |
| Figurinha de enquete | Vende · Só mostra |

**Posição:** Use o modelo S2 como está (off-white). Ponha a figurinha de enquete sobre o retângulo cinza e apague o texto "[Figurinha de enquete aqui]".

**Legenda**
```
(Stories não têm legenda.) Responda no direct quem votar "Só mostra".
```

### S3 · ESTÚDIO · 10 ações para a sua vitrine digital, em 5 dias úteis.
*Stories 9:16 · sequência de abertura, tela 3 de 3*

**Tela 1** · modelo `S3 Story de serviço + foto` · imagem `zigra_S3-story_lupa-fundo-lime_v01.jpg`

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / ESTÚDIO |
| Título | 10 ações para a sua vitrine digital, em 5 dias úteis. |
| Serviço | Diagnóstico de Vitrine Digital |
| Botão / área do link | Toque no link ↗ |

**Posição:** Título em y 340, carvão sobre o lime. Figurinha de link sobre o botão. Link: https://wa.me/5562995531398?text=Quero%20o%20Diagn%C3%B3stico

**Legenda**
```
(Stories não têm legenda.) Texto da figurinha de link: "Quero o meu diagnóstico".
```

### S4 · CREATES · Qual mensagem vende esta sandália?
*Stories 9:16 · enquete de projeto conceitual*

**Tela 1** · modelo `S4 Story de campanha + foto` · imagem `zigra_S4-story_sandalia-degrau-coral_v01.jpg`

| Camada | Texto |
|---|---|
| Selo | PROJETO CONCEITUAL |
| Título | Qual mensagem vende esta sandália? |
| Figurinha de enquete | Conforto · Atitude · Ocasião |
| Crédito | Imagem conceitual gerada por IA |

**Posição:** Foto nos 1100 px de cima; título em y 1180, carvão sobre o coral. Ponha a enquete no lugar do botão do modelo (y 1460). Selo no topo, abaixo da faixa de 250 px.

**Legenda**
```
(Stories não têm legenda.) Use o resultado como gancho do post CREATES PASSO, quando ele estiver pronto.
```

## 5. Capas de Reels

### R1 · THINKS · Posicionamento, sem jargão.
*Capa de Reels 9:16*

**Tela 1** · modelo `R1 Capa THINKS + foto` · imagem `zigra_R1-reels_retrato-brinco-lime_v01.jpg`

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / THINKS |
| Título da capa | Posicionamento, sem jargão. |
| Rodapé | REELS |

**Posição:** Título no topo (y 360), no máximo 2 linhas, off-white. O feed mostra só o recorte 4:5 (y 285–1635).

**Roteiro do vídeo:** 0–3 s: "Posicionamento não é slogan." · 3–12 s: "É a resposta para: por que comprar de você e não da loja ao lado?" · 12–22 s: "Preço e qualidade todo mundo diz. Posicionamento é o que só você pode dizer." · 22–30 s: "Escreva a sua resposta nos comentários."

**Legenda**
```
Posicionamento é a resposta para: por que comprar de você e não da loja ao lado?
Se a resposta é "preço" ou "qualidade", ainda não é posicionamento.
→ Salve e responda nos comentários: por que a sua cliente compra de você?
#zigrastudio #marketingdemoda #marcasdemoda #estrategiademarca
```

**Texto alternativo** (Instagram → Configurações avançadas → Escrever texto alternativo): Retrato de mulher de cerca de 35 anos, de camisa off-white e brinco verde-limão, olhando para o lado sobre fundo escuro.

### R2 · CREATES · Como fotografar o produto com o celular.
*Capa de Reels 9:16*

**Tela 1** · modelo `R2 Capa CREATES + foto` · imagem `zigra_R2-reels_mesa-bolsa-lenco-lime_v02-sem-rebatedor.jpg`

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / CREATES |
| Título da capa | Como fotografar o produto com o celular. |
| Rodapé | REELS |

**Posição:** Título no topo (y 300) em cerca de 70 px, 2 linhas, carvão. Embaixo não cabe: o lenço e os óculos ocupam até y ≈ 1500.

**Roteiro do vídeo:** Um corte por regra, de 4 a 5 s cada, com o texto da regra na tela (fonte DM Sans, dentro da área segura). Abra com o produto mal fotografado e feche com o resultado.

**Legenda**
```
Cinco regras para fotos de produto melhores, só com o celular:
1. Luz de janela, de lado.
2. Fundo liso, de uma cor.
3. Celular na altura do produto.
4. Lente 1x, sem zoom digital.
5. O mesmo enquadramento em toda a coleção.
→ Salve para a próxima sessão de fotos.
#zigrastudio #marketingdemoda #marcasdemoda #direcaodearte
```

**Texto alternativo** (Instagram → Configurações avançadas → Escrever texto alternativo): Bolsa preta estruturada, lenço verde-limão e óculos escuros sobre fundo coral, com sombras marcadas.

### R3 · LAB · Como evitar a "cara de IA".
*Capa de Reels 9:16*

**Tela 1** · modelo `R3 Capa LAB + foto` · imagem `zigra_R3-reels_perfil-ecos_v01.jpg`

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / LAB |
| Título da capa | Como evitar a "cara de IA". |
| Rodapé | REELS |

**Posição:** Título no topo (y 335) em cerca de 84 px, no máximo 2 linhas, off-white.

**Roteiro do vídeo:** 0–3 s: capa. Depois, um corte por cuidado, mostrando uma imagem reprovada × uma aprovada (use as do lote 12/2026, com o rótulo de IA).

**Legenda**
```
Três cuidados para imagens de IA não parecerem de IA:
1. Peça fotografia real: textura de tecido e de pele, pequenas imperfeições.
2. Nada de texto dentro da imagem: o texto entra depois, no template da marca.
3. Compare com o produto real, lado a lado. Cor diferente = imagem reprovada.
→ Salve antes de gerar a próxima imagem.
#zigrastudio #marketingdemoda #marcasdemoda #iacomcriterio
```

**Texto alternativo** (Instagram → Configurações avançadas → Escrever texto alternativo): Perfil de mulher fragmentado em faixas, com ecos em roxo e verde-limão sobre fundo escuro.

## 6. Apresentação

### P1 · ESTÚDIO · Marcas em movimento.
*Apresentação / capa 16:9*

**Tela 1** · modelo `P1 Capa 16:9 + foto` · imagem `zigra_P1-apresentacao_alfaiataria-faixa-lime_v01.jpg`

| Camada | Texto |
|---|---|
| Rótulo | ZIGRA / ESTÚDIO |
| Título | Marcas em movimento. |
| Subtítulo | Estúdio de marketing criativo para marcas de moda. |
| Contatos | @zigramarketing · WhatsApp (62) 99553-1398 · zigra-vert.vercel.app |
| Crédito | Imagem conceitual gerada por IA |

**Posição:** Texto nos dois terços da esquerda (x 120–1000), carvão. Uso: capa do deck comercial, capa de PDF ou banner.

**Texto alternativo** (Instagram → Configurações avançadas → Escrever texto alternativo): Modelo em alfaiataria carvão caminhando em estúdio claro, com faixa de luz verde-limão na parede.

## 7. O que ainda não tem texto (depende de imagem)

| Peça | Bloqueio | Quando tiver a imagem |
|---|---|---|
| CREATES · PASSO: 3 criativos, 3 mensagens (A/B/C) | Refazer o prompt 04 v2 (a imagem 3 foi reprovada) | Legenda pronta no `SISTEMA_EDITORIAL_E_PAUTAS.md`, grade, post 5 |
| CASES · LUME: Luz no detalhe | Refazer o prompt 12 v2 (a imagem 8 foi reprovada) | Legenda pronta no `SISTEMA_EDITORIAL_E_PAUTAS.md`, grade, post 9 · título da arte: "LUME · Luz no detalhe." |
| 14 · Campanha promocional | Imagem não gerada | O modelo 14 é para campanhas de clientes; no perfil da ZIGRA, só se houver uma campanha conceitual rotulada |
| Post 23, imagem definitiva | A imagem atual é provisória (cores fora da paleta) | Troque só a foto; os textos não mudam |

## 8. Checklist antes de publicar cada peça

- [ ] Texto revisado na arte exportada (acentos, cedilha, nada cortado)
- [ ] Linha "Imagem conceitual gerada por IA" presente
- [ ] Selo "PROJETO CONCEITUAL" nas peças do Ateliê Nora e do PASSO
- [ ] Legenda colada com hashtags e uma única ação
- [ ] Texto alternativo preenchido
- [ ] Link do WhatsApp testado (Stories S3)
