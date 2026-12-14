# ZIGRA Studio — Auditoria completa do estado atual

> **Registro histórico (14/12/2026).** Esta auditoria reflete o estado antes da construção, com a capacidade de 5 h/semana do briefing. Depois dela, o usuário definiu **14 h/semana**, novos preços de referência e as decisões D-01, D-04 e D-06. O estado atual está em `STATUS_DO_PROJETO.md`.

**Data:** 14/12/2026 · **Escopo:** todos os 205 arquivos do repositório `zigra` (branch de origem, 7 commits "adicionando referencias") e o código do site de referência.
**Método:** leitura integral de todos os `.txt`, extração de texto dos 4 PDFs, renderização visual de PDFs e imagens (folhas de contato), inspeção do `index.html`, comparação de hashes para duplicatas e verificação técnica dos arquivos de logotipo.

> **Legenda de natureza da informação** — usada em todo o projeto:
> **[FATO]** verificado nos arquivos · **[DECISÃO]** estabelecida pela marca (briefing) · **[HIPÓTESE]** premissa a validar · **[RECOMENDAÇÃO]** proposta técnica do time.

> **Limitação registrada:** o site publicado `zigra-vert.vercel.app` não pôde ser acessado a partir deste ambiente (rede bloqueada pelo proxy). A auditoria do site foi feita sobre o `index.html` presente no repositório, que o próprio manual existente indica ser o código do site.

---

## 1. Resumo executivo

| Indicador | Resultado |
|---|---|
| Arquivos inspecionados | 205 (≈130 MB) |
| Materiais próprios da ZIGRA | ~45 (logos, pranchas, manual, apresentação, site, 26 peças geradas com IA, notas de diretriz) |
| Referências de terceiros | ~150 imagens + 1 brandbook (Oi, 2016) |
| Duplicatas exatas | 2 (`ZIGRA Studio Portfolio(1).pdf` = `Portfolio.pdf`; `CATALOGO RESUMIDO.png` = `PROPOSTA COMERCIAL.png`) + 2 peças repetidas em `Nova pasta` |
| Arquivos vetoriais de logotipo | **0** (o `favicon.svg` só embute um PNG) |
| Contradições de marca encontradas | 14 (seção 4) |

**Diagnóstico em uma frase:** a ZIGRA tem uma base estratégica e cromático-tipográfica **boa e coerente**, mas **não tinha** logotipo vetorial, templates editáveis, portfólio de projetos, estrutura de operação comercial, configuração de canais nem plano de lançamento. Além disso, os planos comerciais não cabem na capacidade operacional declarada (5 h/semana).

---

## 2. Inventário e avaliação por material

### 2.1 Estratégia e conceito

| Material | Onde estava (original) | Onde está agora | Status | O que está correto | O que precisa melhorar / falta | Ação executada |
|---|---|---|---|---|---|---|
| Notas de sistema de conteúdo | `SISTEMA DE CONTEUDO DA INSTAGRAM/*.txt` | `07-ASSETS/arquivos-originais/…` | PRECISA DE AJUSTES | 5 frentes e regra "mostrar trabalho, não só falar" | Usa **NOTES** (plural) contra a decisão **NOTE** | Consolidado na Plataforma e no Sistema Editorial com nome NOTE |
| Diretriz de produção com IA | `DIRETRIZES PARA PROCUÇÃO COM IA/*.txt` | `07-ASSETS/arquivos-originais/…` | APROVADO (conteúdo) | Fluxo de 7 etapas e princípio "IA produz possibilidades…" | Nome da pasta com erro ("PROCUÇÃO"); sem critérios de aprovação | Incorporado ao Conceito Criativo e ao Manual v2 com checklist |
| Notas das linguagens visuais | `.txt` em `DIGITAL EXPERIMENTAL`, `CREATIVE COMMERCIAL`, `DIRECAO CRIATIVA E FOTOGRAFIA`, `LINGUAGEM GRAFICA`, `APLICAÇÃO DA IDENTIDADE` | `07-ASSETS/referencias/…` | APROVADO (conteúdo) | Três linguagens bem definidas; elementos recorrentes; aplicações por canal | Estavam espalhadas em pastas de referência; não eram documento | Consolidadas no Conceito Criativo |
| Plataforma de marca | Inexistente como documento único | — | INCOMPLETO | Manifesto, posicionamento, personalidade e tom existiam espalhados (manual, site, apresentação) | Faltavam propósito, proposta de valor formal, persona, diferenciais validáveis, pilares de mensagem, provas, objeções | **Criada** `01-ESTRATEGIA/posicionamento/PLATAFORMA_DE_MARCA.md` |
| Texto de manifesto do site | `ARQUITETURA DO SITE…/SECOES/MANIFESTO/MANIFESTO.txt` | `05-CANAIS/website/site-atual-original/…` | PRECISA DE AJUSTES | Texto bom e alinhado ao posicionamento | Título "O mercado muda…" concorre com o manifesto oficial | Definido como **texto de apoio** do manifesto oficial |

### 2.2 Identidade visual

| Material | Local atual | Status | Achados | Ação |
|---|---|---|---|---|
| Logotipos (10 arquivos JPEG/PNG) | `07-ASSETS/arquivos-originais/ZIGRA - LOGO/` | PRECISA DE AJUSTES | [FATO] Todos raster, gerados por IA (metadados C2PA Google). O símbolo Z é **desenhado diferente em cada arquivo**. O wordmark usa um grotesco pesado/expandido que **não é Space Grotesk**, enquanto a prancha `01 Fundamentos.png` usa Space Grotesk. Os nomes `58x528-*.png` não correspondem ao tamanho real (1024×1024). `LOGO-PRETA` e `LOGO-BRANCA` são coloridos (não monocromáticos). JPEG não tem transparência. | **Reconstrução vetorial** (SVG) com construção geométrica, versões e monocromias — marcada como DEPENDE DE VALIDAÇÃO (decisão D-01) |
| Favicon (pacote) | `ZIGRA - LOGO/FAVICON/` + `favicon.zip` | PRECISA DE AJUSTES | `favicon.svg` embute PNG de 1024 px em base64 (não é vetor, ~400 KB) | Novo favicon SVG vetorial gerado |
| Pranchas 01–04 do sistema visual | `07-ASSETS/arquivos-originais/ZIGRA - SISTEMA VISUAL/` | APROVADO (como base) | Paleta, tipografia, 3 linguagens, frentes e capas 4:5 coerentes e bem compostas | Prancha 03/04 usam **NOTES**; corrigido nos novos materiais. Mantidas como referência histórica |
| Manual de identidade v1 (16 p., A4) | `07-ASSETS/arquivos-originais/ZIGRA - MANUAL IDENTIDADE/` | PRECISA DE AJUSTES | Conteúdo amplo e majoritariamente correto. Problemas: anuncia "21 capítulos" em 16 páginas (capítulos fundidos); texto **transborda** da p.2 para a p.3; usa capturas raster dos logos; sem construção do logo, sem grid de composição, sem fotografia aplicada nem exemplos certo/errado visuais; e-mail `contato@zigra.studio` e domínio **não validados** | **Manual v2** reescrito em `02-BRANDING/manual/` |
| Peças geradas com IA (26 JPEG) | `07-ASSETS/imagens-geradas/pecas-gemini-originais/` (antes `Nova pasta`) | PRECISA DE AJUSTES | Ótimo repertório de direção de arte (fotos 1–4, composições de frentes). **Não publicáveis**: erros de texto de IA ("ENFRAQUÊCEM", "INSTÃGRAM", "DEIAS EM ERIÊNCIAS", lista numerada duplicada "4. EXPANSÃO"), fontes fora do sistema (condensadas e serifadas), assinatura em PT ("Estúdio de Marketing Criativo"), logotipo com variações, 2 peças duplicadas | Mantidas como **moodboard/direção de arte**. As fotos 1–4 são usadas, identificadas como "imagem conceitual gerada por IA" |
| Referências visuais (~150 imagens) | `07-ASSETS/referencias/` | APROVADO (como referência) | Bom repertório e coerente com a direção. São trabalhos **de terceiros** (agências, marcas, fotógrafos) | Nunca usadas como ativo próprio. Documentado |
| Brandbook Oi 2016 | `07-ASSETS/referencias/MANUAL DA MARCA/` | APROVADO (como referência) | Referência de estrutura de manual. Marca de terceiros | Somente referência |

### 2.3 Comercial

| Material | Local atual | Status | Achados | Ação |
|---|---|---|---|---|
| "ZIGRA Studio Portfolio.pdf" (17 slides) | `07-ASSETS/arquivos-originais/ZIGRA - PORTIFOLIO/` | PRECISA DE AJUSTES | [FATO] É uma **apresentação de serviços e planos**, não um portfólio (não há nenhum projeto). Visual bom e coerente. Problemas: capa "Thinks. Creates. Lab." omite CASES e NOTE e mistura frentes editoriais com metodologia; mesma imagem usada 3 vezes; contato "[a preencher]"; incoerência de Stories (Start = 4/semana ≈ 16/mês, maior que Growth = 8/mês); nomes de serviço diferentes do site; não existe PPTX editável | Substituída pela **Apresentação Comercial v2** (PPTX + PDF) e por um **Portfólio Conceitual** separado |
| Planos e preços | Site + apresentação | DEPENDE DE VALIDAÇÃO | Valores sem base de custo/hora/imposto. **Capacidade:** o plano Start (8 posts + Stories + 2 vídeos + relatório) exige ~18–24 h/mês; com 5 h/semana (~21 h/mês) totais, a operação comporta **no máximo 1 cliente recorrente** sem espaço para prospecção | Arquitetura de serviços revista + **planilha de precificação e capacidade** com fórmulas |
| Referências comerciais (pricing guide, propostas) | `07-ASSETS/referencias/ZIGRA PORTIFÓLIO/` | APROVADO (referência) | Imagens de terceiros; 2 arquivos idênticos | Mantidas como referência |
| Proposta comercial, briefing, onboarding, contrato | — | NÃO EXISTE | — | **Criados** modelos editáveis (DOCX/MD) |

### 2.4 Canais e site

| Material | Local atual | Status | Achados | Ação |
|---|---|---|---|---|
| `index.html` (site) | `05-CANAIS/website/site-atual-original/` | PRECISA DE AJUSTES | Excelente base: tokens corretos, fontes corretas, CTA para WhatsApp, aviso honesto sobre imagens ilustrativas. Problemas: WhatsApp `5500000000000` (placeholder), links de Instagram/LinkedIn vazios; 6 serviços (inclui "Growth & Intelligence", hoje sem capacidade de entrega); método diferente da apresentação; imagem do hero é banco de imagens (Unsplash — licença permite uso, mas não é ativo próprio); sem página de projetos/portfólio | Lista de correções + textos revisados em `05-CANAIS/website/` |
| Especificações de seções (HERO, PROJETOS) | `…/SECOES/*/ESPECIFICACAO.txt` | APROVADO | Boas regras (inclusive "resultado somente com dados reais") | Aplicadas ao portfólio |
| Instagram, WhatsApp, e-mail, Google, LinkedIn | — | NÃO EXISTE | Nenhuma bio, mensagem, assinatura ou checklist | **Criados** em `05-CANAIS/` |
| Plano de lançamento | — | NÃO EXISTE | — | **Criado** em `06-LANCAMENTO/` |

---

## 3. Duplicatas e problemas de organização

- `ZIGRA Studio Portfolio(1).pdf` é idêntico a `ZIGRA Studio Portfolio.pdf` (MD5 `89ea18a2…`).
- `CATALOGO RESUMIDO.png` é idêntico a `PROPOSTA COMERCIAL.png`.
- `Nova pasta/ZIGRA-NOTE*.jpeg` e duas peças Gemini repetem a mesma arte ("5 erros…" e "O bom design…").
- Pastas com nomes genéricos ou com erro ("Nova pasta", "PROCUÇÃO", "PORTIFÓLIO", "Novo(a) Documento de Texto.txt").
- Originais de marca misturados a referências de terceiros.

**Ação:** nada foi apagado. Tudo foi movido com `git mv` (histórico preservado) para `07-ASSETS/`, separando **arquivos-originais** (próprios), **imagens-geradas** (IA, próprias) e **referencias** (terceiros). O mapa completo está em `07-ASSETS/INVENTARIO.md`.

---

## 4. Contradições de marca encontradas e resolução

| # | Contradição | Fontes | Resolução | Natureza |
|---|---|---|---|---|
| C-01 | NOTE × NOTES; LAB × LABS | Briefing × pranchas 03/04, `.txt`, `ZIGRA-LABS.jpeg` | **NOTE** e **LAB** (singular) | DECISÃO do briefing |
| C-02 | Wordmark em grotesco pesado × Space Grotesk | Logos × prancha 01 | Wordmark redesenhado a partir de Space Grotesk Bold | RECOMENDAÇÃO — validar (D-01) |
| C-03 | Símbolo Z com desenho diferente em cada arquivo | Logos | Símbolo único reconstruído em vetor e grid | RECOMENDAÇÃO — validar (D-01) |
| C-04 | Assinatura "Estúdio de Marketing Criativo" × "Creative Marketing Studio" | `ZIGRA-THINKS.jpeg` × briefing | **Creative Marketing Studio** | DECISÃO |
| C-05 | Frentes editoriais usadas como etapas do método (Thinks/Creates/Lab) | Apresentação v1 p.1 e p.6 | Frentes = **conteúdo**; método = **Entender → Criar → Ativar → Evoluir** | RECOMENDAÇÃO |
| C-06 | Dois métodos diferentes (DISCOVER/CREATE/ACTIVATE/EVOLVE × THINK/STRATEGY/CREATE/OPTIMIZE) | Site × apresentação | Adotado o do site (em PT, com rótulos EN opcionais) | RECOMENDAÇÃO |
| C-07 | 6 serviços (site) × 5 serviços (apresentação), com nomes diferentes | Site × apresentação | Arquitetura única: 1 oferta principal + 4 frentes de projeto + adicionais | RECOMENDAÇÃO |
| C-08 | Stories: Start "4 por semana" × Growth "8 por mês" | Apresentação v1 p.12–13 | Start 4 sequências/mês · Growth 8 · Performance 12 | RECOMENDAÇÃO — validar |
| C-09 | Planos exigem mais horas que a disponibilidade (5 h/semana) | Planos × briefing | Oferta de entrada enxuta + limite de clientes + planilha de capacidade | HIPÓTESE — validar (D-03) |
| C-10 | Manifesto do site com outro título | `MANIFESTO.txt` × briefing | Manifesto oficial como título; texto do site como apoio | DECISÃO + RECOMENDAÇÃO |
| C-11 | E-mail `contato@zigra.studio` e domínio citados como reais | Manual v1 | Tratado como **placeholder** até registro | DEPENDE DE VALIDAÇÃO (D-04) |
| C-12 | "Growth & Intelligence" e "E-commerce R$ 3.500–7.000+" | Site/apresentação | Retirados da oferta principal até haver capacidade; ficam "sob consulta" | RECOMENDAÇÃO |
| C-13 | Peças de IA com fontes serifadas e condensadas | `Nova pasta` | Somente Space Grotesk + DM Sans nos materiais finais | DECISÃO |
| C-14 | Público "pequenas marcas" × "pequenas empresas e marcas independentes" | Briefing × manual | Compatíveis: foco declarado em **moda** (boutiques, femininas, calçados, acessórios, marcas independentes) | DECISÃO |

---

## 5. Status por entrega do plano (antes do trabalho)

| Entrega | Status encontrado |
|---|---|
| 00 Auditoria e inventário | NÃO EXISTE (o manual v1 tinha uma página de diagnóstico) |
| 01 Estrutura estratégica | INCOMPLETO |
| 02 Conceito criativo e direção de arte | INCOMPLETO (conteúdo bom, disperso) |
| 03 Sistema visual | PRECISA DE AJUSTES (sem vetor, logo inconsistente) |
| 04 Manual de identidade | PRECISA DE AJUSTES |
| 05 Templates sociais | INCOMPLETO (5 capas em PNG estático; nenhum editável) |
| 06 Apresentação comercial | PRECISA DE AJUSTES (PDF bom; sem PPTX; contradições) |
| 07 Serviços e operação | INCOMPLETO (planos sem escopo/limites/processo) |
| 08 Portfólio conceitual | NÃO EXISTE |
| 09 Canais comerciais | NÃO EXISTE |
| 10 Lançamento | NÃO EXISTE |

O status **após** o trabalho está em `STATUS_DO_PROJETO.md` (raiz) e no relatório de qualidade em `08-RELATORIOS/`.
