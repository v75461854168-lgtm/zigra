# ZIGRA — Sistema de templates para redes sociais

## O que existe (arquivos efetivamente editáveis)

| Arquivo | Formato | Conteúdo |
|---|---|---|
| `ZIGRA_Templates_Feed_1080x1350.pptx` | PPTX editável, slide de 1080×1350 px | 14 modelos de feed |
| `ZIGRA_Templates_Stories_Reels_1080x1920.pptx` | PPTX editável, slide de 1080×1920 px | 7 modelos de Stories e capas de Reels |
| `*.pdf` e `previews/*.png` | Somente visualização | Prévia de cada modelo (**não editável**) |
| `_src/build_templates.py` | Código-fonte | Regenera os arquivos |

**Onde editar:** PowerPoint, Keynote, Google Slides ou **Canva** (Canva → Criar design → Importar arquivo → `.pptx`). Textos, cores, formas e imagens são objetos separados e nomeados ("Título", "Rótulo da frente", "Barra diagonal (−15°)", "IMAGEM — clique direito > Alterar imagem").
**Exportar:** Arquivo → Exportar → PNG/JPG, **um slide por arquivo** (1080×1350 ou 1080×1920).
**Fontes:** instale Space Grotesk e DM Sans (`02-BRANDING/tipografia/`) antes de abrir; sem elas, o programa substitui a fonte.

> **Limitação registrada:** não foram criados arquivos nativos de Figma ou Canva neste ambiente. O PPTX é o formato editável e universal entregue. Se você autorizar, os modelos podem ser importados para a sua conta do Canva como designs nativos em uma próxima etapa.

## Catálogo

| # | Modelo | Frente | Linguagem | Cores |
|---|---|---|---|---|
| 01 | Institucional / manifesto | — | Editorial | Carvão + Off-white + Lime |
| 02 | Capa de carrossel | THINKS | Editorial tipográfico | Carvão + Off-white |
| 03 | Lâmina interna (número + ideia + corpo) | qualquer | Editorial | Off-white + Carvão + Coral |
| 04 | Capa com imagem | CREATES | Commercial | Coral + Carvão |
| 05 | Capa experimental | LAB | Digital Experimental | Carvão + Roxo + Lime |
| 06 | Capa de estudo de caso | CASES | Editorial | Lime + Carvão |
| 07 | Lista de dicas | NOTE | Editorial leve | Off-white + Carvão + Coral |
| 08–10 | Carrossel educativo (capa → interna → CTA) | THINKS | Editorial | Off-white / Carvão / Lime |
| 11 | Divulgação de serviço | Institucional | Commercial | Carvão + Lime |
| 12 | Apresentação de projeto | CASES | Editorial | Off-white + foto |
| 13 | Depoimento (somente real e autorizado) | CASES | — | Roxo + Off-white + Lime |
| 14 | Campanha promocional | — | Commercial | Coral + Carvão + Lime |
| S1 | Story institucional | — | — | Carvão + Lime |
| S2 | Story interativo (enquete/pergunta) | THINKS | — | Off-white |
| S3 | Story de serviço com link | — | Commercial | Lime + Carvão |
| R1–R3 | Capas de Reels THINKS · CREATES · LAB | — | — | por frente |
| S4 | Story de campanha | — | Commercial | Coral + foto |

## Grid e margens

**Feed 1080×1350**
- Margem de segurança: **80 px** em todos os lados.
- Grid de 6 colunas, gutter de 24 px (molde em `02-BRANDING/elementos-graficos/grid-editorial-feed-*.svg`).
- Zonas: **topo** (80–140 px) = rótulo `ZIGRA / FRENTE` ou logotipo; **miolo** = título e imagem; **base** (1240–1270 px) = rodapé à esquerda + paginação `01/06 →` à direita.

**Stories/Reels 1080×1920**
- Margem lateral: 80 px. **250 px no topo e 340 px na base livres de texto** (interface do Instagram).
- Capa de Reels: o feed mostra apenas o recorte central 4:5. Mantenha o título entre **y = 285 e y = 1635**.

## Hierarquia tipográfica (px no arquivo de 1080)

| Nível | Fonte | Tamanho | Uso |
|---|---|---|---|
| Título de capa | Space Grotesk Bold | 96–120 | até 8 palavras |
| Título interno | Space Grotesk Bold | 64–72 | uma ideia |
| Número | Space Grotesk Bold | 120–240 | sequência |
| Corpo | DM Sans Regular | 32–36 (mín. 30) | até 45 palavras |
| Rótulo/rodapé | DM Sans | 24–26 | frente, categoria, página |

## Regras de consistência e de variação

**Fixos (o que torna a peça reconhecível):** fontes · paleta · margem de 80 px · rótulo de frente · paginação com seta · barra diagonal a −15° (no máximo 1 por peça).
**Variáveis (o que dá diversidade):** posição da barra · proporção imagem/texto · escolha da linguagem (Editorial, Commercial, Experimental) · cor dominante por frente · escala do número.

**Ritmo de feed sugerido (grade 3×3):** alternar fundo claro/escuro/cor; nunca 3 peças da mesma cor lado a lado; ao menos 1 em cada 3 com imagem.

**Proibido:** texto gerado por IA dentro da imagem · fontes fora do sistema · 3 cores vibrantes juntas sem intenção · texto pequeno (< 48 px) sobre Roxo ou Coral · depoimentos, clientes ou métricas inventados.

## Checklist antes de publicar
- [ ] A peça pertence a uma frente e mostra o rótulo?
- [ ] Ortografia revisada (lida em voz alta)?
- [ ] Máx. 2–3 cores, 1 neutra dominante?
- [ ] Texto dentro das margens e das áreas seguras?
- [ ] Imagem de IA identificada quando conceitual?
- [ ] Uma única chamada para ação?
