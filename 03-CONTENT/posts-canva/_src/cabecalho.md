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

