# Site institucional — correções

**Original preservado:** `site-atual-original/index.html`
**Versão corrigida:** `site-v2/index.html` (+ `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`)

> Não foi feito nenhum deploy. Para publicar, substitua o `index.html` no projeto da Vercel e envie também os arquivos de favicon. As imagens `/1.jpeg` a `/4.jpeg` usadas pelo site existem no deploy atual e **não estão** nesta pasta (provavelmente as mesmas de `07-ASSETS/imagens-geradas/pecas-gemini-originais/1–4.jpeg`).

## Aplicadas na v2

| # | Correção | Motivo |
|---|---|---|
| 1 | "Growth & Intelligence" substituído por **Diagnóstico de Vitrine Digital** (oferta de entrada) | Serviço sem capacidade de entrega hoje (C-12); falta porta de entrada de baixo risco |
| 2 | Nomes dos serviços alinhados à arquitetura v2 (Identidade de Marca, Gestão Criativa de Conteúdo, Campanha de Coleção, Landing Page e Site, Gestão de Anúncios) | Contradição site × apresentação (C-07) |
| 3 | Rótulos do método sem termos em inglês (DISCOVER/CREATE…) | Método único em PT: Entender → Criar → Ativar → Evoluir (C-06) |
| 4 | Fashion Start: "Stories comerciais" → "4 sequências de Stories" | Escopo verificável (C-08) |
| 5 | Favicon vetorial novo vinculado no `<head>` | O antigo embutia PNG (C-03) |
| 6 | Letreiro: "Performance" → "Brand identity" | Coerência com a oferta ativa |

## Pendentes (dependem de você)

| # | Pendência | Onde no código | Decisão |
|---|---|---|---|
| P1 | Número oficial do WhatsApp (`5500000000000`) | `const whatsappNumber` (linha 462) | D-04 |
| P2 | Links do Instagram e do LinkedIn (`href="#"`) | rodapé, "Conecte-se" | D-04 |
| P3 | Preços dos planos | seção `#planos` | D-02 (manter "valores de referência" até validar) |
| P4 | Imagem do hero vem do Unsplash (banco de imagens, licença permite uso, mas não é ativo próprio) | `<img src="https://images.unsplash.com/...">` | Recomendação: trocar por `ia-editorial.jpg` com crédito "imagem conceitual gerada por IA" |
| P5 | Página/seção de Projetos com o portfólio conceitual | seção `#projetos` | Recomendação: linkar o PDF `04-COMERCIAL/portfolio/ZIGRA_Portfolio_Conceitual.pdf` |
| P6 | Aviso de demonstração do formulário | `.form-hint` | Remover depois de configurar o número |
| P7 | Domínio próprio (hoje em `vercel.app`) | DNS | D-04 |
