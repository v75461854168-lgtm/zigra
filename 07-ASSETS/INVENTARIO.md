# Inventário de ativos — de onde veio, onde está, de quem é

Toda a reorganização foi feita com `git mv`: o histórico está preservado, e **nenhum arquivo original foi editado ou apagado**.

**Legenda de origem**
- **PRÓPRIO-VETOR:** criado neste projeto em vetor ou código (ZIGRA detém o uso).
- **PRÓPRIO-IA:** imagem gerada por IA para a ZIGRA. Uso próprio, mas não é fotografia; revisar os termos da ferramenta.
- **ORIGINAL-ZIGRA:** material anterior ao projeto, produzido pela ZIGRA (em geral com IA).
- **TERCEIROS:** referência de outras marcas ou autores. **Só inspiração; não publicar nem usar como ativo.**

## Mapa: caminho antigo → caminho novo

| Antigo (raiz) | Novo | Origem | Arquivos | Situação |
|---|---|---|---|---|
| `ZIGRA - LOGO/` | `07-ASSETS/arquivos-originais/ZIGRA - LOGO/` | ORIGINAL-ZIGRA (raster IA) | 10 + FAVICON/ | Substituído por `02-BRANDING/logotipos/` (D-01) |
| `ZIGRA - SISTEMA VISUAL/` | `07-ASSETS/arquivos-originais/ZIGRA - SISTEMA VISUAL/` | ORIGINAL-ZIGRA | 4 PNG | Consolidado no manual v2 |
| `ZIGRA - MANUAL IDENTIDADE/` | `07-ASSETS/arquivos-originais/ZIGRA - MANUAL IDENTIDADE/` | ORIGINAL-ZIGRA | 1 PDF | Substituído por `02-BRANDING/manual/ZIGRA_Manual_de_Identidade_v2.pdf` |
| `ZIGRA - PORTIFOLIO/` | `07-ASSETS/arquivos-originais/ZIGRA - PORTIFOLIO/` | ORIGINAL-ZIGRA | 2 PDF (duplicados, mesmo MD5) | Na prática, é uma apresentação de serviços; ver `04-COMERCIAL/apresentacao/` |
| `SISTEMA DE CONTEUDO DA INSTAGRAM/` | `07-ASSETS/arquivos-originais/…` | ORIGINAL-ZIGRA | 1 TXT | Base de `03-CONTENT/SISTEMA_EDITORIAL_E_PAUTAS.md` |
| `DIRETRIZES PARA PROCUÇÃO COM IA/` | `07-ASSETS/arquivos-originais/…` | ORIGINAL-ZIGRA | 1 TXT | Incorporado ao manual v2 (pág. IA) e ao conceito criativo |
| `Nova pasta/` | `07-ASSETS/imagens-geradas/pecas-gemini-originais/` | ORIGINAL-ZIGRA (Gemini) | 26 JPEG | **Não publicáveis**: grafias erradas e logo inconsistente (auditoria). `1–4.jpeg` provavelmente são as imagens `/1–4.jpeg` usadas pelo site publicado |
| `ARQUITETURA DO SITE INSTITUCIONAL/` | `05-CANAIS/website/site-atual-original/` | ORIGINAL-ZIGRA (`index.html`, `SECOES/`) + 19 JPG de referência de layout (origem a confirmar; tratar como TERCEIROS) | 50 | Intocado; a versão corrigida está em `site-v2/` |
| `APLICAÇÃO DA IDENTIDADE/` | `07-ASSETS/referencias/` | TERCEIROS | 20 | Referência |
| `CREATIVE COMMERCIAL/` | `07-ASSETS/referencias/` | TERCEIROS | 19 | Referência |
| `DIGITAL EXPERIMENTAL/` | `07-ASSETS/referencias/` | TERCEIROS | 19 | Referência |
| `DIRECAO CRIATIVA E FOTOGRAFIA/` | `07-ASSETS/referencias/` | TERCEIROS | 19 | Referência |
| `LINGUAGEM GRAFICA/` | `07-ASSETS/referencias/` | TERCEIROS | 22 | Referência |
| `MANUAL DA MARCA/` | `07-ASSETS/referencias/` | TERCEIROS (manual Oi 2016) | 1 | Referência de estrutura; **nunca** redistribuir |
| `ZIGRA PORTIFÓLIO/` | `07-ASSETS/referencias/` | TERCEIROS | 3 | Referência de layout |

## Ativos criados neste projeto

| Ativo | Caminho | Origem |
|---|---|---|
| Logotipos (16 SVG + 32 PNG), favicon, avatar | `02-BRANDING/logotipos/` | PRÓPRIO-VETOR |
| Elementos gráficos, grid e textura | `02-BRANDING/elementos-graficos/` | PRÓPRIO-VETOR |
| Fontes Space Grotesk e DM Sans | `02-BRANDING/tipografia/` | TERCEIROS sob licença **OFL** (uso comercial livre; licença incluída) |
| Imagens do portfólio conceitual (`ia-*.jpg`) | `04-COMERCIAL/portfolio/assets/` | PRÓPRIO-IA (`ia-boutique-recorte` = recorte de uma peça Gemini original, sem o logo antigo) |
| Fontes Instrument Serif e Anton (marcas fictícias do portfólio) | embutidas no PDF do portfólio | TERCEIROS sob OFL |

## Imagens novas (Nano Banana)

Salvar em `07-ASSETS/imagens-geradas/nano-banana/AAAA-MM/`, com o prompt ao lado (ver `03-CONTENT/lab/GUIA_NANO_BANANA.md`). Origem: PRÓPRIO-IA.

| Lote | Conteúdo | Status |
|---|---|---|
| `2026-12/` | 15 originais em `originais/` (sem alteração) + 14 recortes nos tamanhos dos templates, cada um com `_prompt.txt` | 10 aprovadas · 2 aprovadas com ajuste · 1 provisória (11 Serviço) · 2 reprovadas (04, 12), mantidas só como registro. Avaliação: `03-CONTENT/lab/avaliacao-2026-12/` |

## Pastas vazias reservadas

`07-ASSETS/fotografias/`: reservada para **fotos reais** (ensaios próprios ou de clientes com autorização de uso de imagem por escrito).

## Imagem externa ainda em uso

O hero do site (atual e v2) carrega uma foto do **Unsplash**, banco com licença de uso livre que, ainda assim, **não é ativo próprio**. Ver P4 em `05-CANAIS/website/CORRECOES_DO_SITE.md`.
