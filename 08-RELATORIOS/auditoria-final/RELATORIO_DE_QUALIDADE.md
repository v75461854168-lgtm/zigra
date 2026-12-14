# Relatório de qualidade (QA), Fase 5

**Data:** 14/12/2026 · **Escala:** 0 = inexistente · 1 = esboço · 2 = incompleto · 3 = utilizável com ajustes · 4 = pronto, pendente de validação · 5 = validado e em uso.
**Regra:** nenhuma nota 5 foi dada. Uma entrega só chega a 5 depois da validação humana (D-01 a D-06) e de uso real com clientes.

## 1. Notas por dimensão

| Dimensão | Antes | Depois | Justificativa |
|---|---|---|---|
| **Consistência de marca** | 2 | **4** | Antes: logo raster com 3 desenhos diferentes, NOTE/NOTES, LAB/LABS, nomes de serviço divergentes (C-01 a C-07). Depois: um logo vetorial, nomenclatura única e tokens únicos. Falta aprovar o logo (D-01) |
| **Estratégica** | 3 | **4** | Antes: o essencial existia (manifesto, paleta, frentes, público), mas espalhado. Depois: plataforma consolidada, persona, proposta de valor e objeções. As personas são hipóteses sem entrevista real |
| **Visual** | 2 | **4** | Sistema vetorial completo, contraste WCAG verificado (corrigiu o erro do roxo), manual v2 e templates. Falta: prova de impressão (CMYK/Pantone) e teste do símbolo pequeno em telas reais |
| **Operacional** | 1 | **3** | Processo, briefings, relatório mensal e planilha de capacidade criados. A planilha mostra que **os planos atuais não cabem** em 5 h/semana; até decidir D-02/D-03, a operação é utilizável só para projetos e Diagnóstico |
| **Comercial** | 2 | **3** | Apresentação, proposta, roteiros e oferta de entrada existem. Mas os preços são hipótese, não há case real nem depoimento, e os contatos são placeholders (D-04). Não dá para vender sem fechar D-02 e D-04 |

**Média:** antes 2,0 · depois **3,6**.

## 2. Notas por entrega

| # | Entrega | Nota | Bloqueio para chegar a 5 |
|---|---|---|---|
| 00 | Auditoria | 4 | Site publicado não acessado (proxy); conferir se o deploy = `index.html` |
| 01 | Plataforma estratégica | 4 | Validar persona com 3–5 conversas reais |
| 02 | Conceito criativo | 4 | Aprovação |
| 03 | Sistema visual | 4 | D-01; prova de impressão |
| 04 | Manual (PDF) | 4 | D-01; páginas de aplicação física serão mockups até haver produção real |
| 05 | Templates sociais | 4 | Testar no Canva (importação de PPTX) e usar em 2 ciclos |
| 06 | Apresentação comercial | 3 | D-02 (slide de planos), D-04 (contato); sem case real |
| 07 | Serviços e operação | 3 | D-02, D-03, D-05 |
| 08 | Portfólio conceitual | 4 | Substituir projetos conceituais por reais à medida que surgirem |
| 09 | Canais | 3 | D-04, D-06; nada foi configurado externamente (sem autorização) |
| 10 | Lançamento 30 dias | 4 | Definir o Dia 1; executar |
| 11 | QA e governança | 4 | Revisão mensal deste relatório |

## 3. Verificações técnicas executadas

| Verificação | Resultado |
|---|---|
| SVGs dos logos renderizam em 4 modos e 5 lockups | OK (renderizados via Chromium) |
| Favicon legível em 16/32 px | OK com a versão simplificada; a completa só a partir de 48 px |
| Contraste WCAG de todas as combinações da paleta | OK; Off-white sobre Roxo = 4,49:1 → só para títulos (≥ 24 px) |
| Planilha de precificação: fórmulas sem erro após recálculo | OK (0 erros) |
| Planilha de lançamento: fórmulas sem erro; horas por semana ≤ 5 | OK (S1 5 h · S2 4,25 h · S3 5 h · S4 4,5 h) |
| PPTX abre e converte para PDF (LibreOffice) | OK: deck com 15 slides, feed com 14 e stories com 7 |
| Textos editáveis nos PPTX (não imagem) | OK: títulos e textos são caixas de texto |
| Portfólio: todo projeto fictício rotulado como CONCEITUAL | OK (capa, cada projeto e rodapé) |
| Nenhuma métrica, cliente ou depoimento inventado | OK (busca por "%", "clientes atendidos" e "depoimento" revisada manualmente) |
| Imagens de terceiros não usadas como ativo | OK. Exceção registrada: hero do site via Unsplash (P4) |
| `.ics` válido (RFC 5545, CRLF) | OK: 16 eventos |

## 4. Riscos remanescentes

1. **Capacidade × preço** (alto): *(atualizado em 14/12: 14 h/semana e preços revisados)* os planos rendem ~R$ 52–58/h, contra ~R$ 182/h necessários para a meta de R$ 5.000. Os projetos fechados rendem ~R$ 91–228/h. As premissas são editáveis e precisam ser preenchidas com números reais.
2. **Site publicado** (médio, *atualizado*): contatos já inseridos nos materiais. Falta confirmar se o site publicado tem o WhatsApp real e os preços novos (`CORRECOES_DO_SITE.md`).
3. **Portfólio só conceitual** (médio): é honesto, mas convence menos. Priorizar o 1º case real com autorização.
4. **Peças antigas de IA circulando** (médio): as 26 imagens Gemini têm erros de grafia; não reutilizar.
5. **Fontes de IA divergentes** (baixo): imagens com texto embutido não seguem a tipografia; sempre compor o texto no template.

## 5. Governança recomendada

- **Mensal (30 min):** atualizar `STATUS_DO_PROJETO.md`, a aba KPIs e a seção 2 deste relatório.
- **Mudança de marca:** qualquer alteração em logo, paleta ou nomes passa por `02-BRANDING/sistema-visual/zigra-tokens.json` primeiro e depois regenera os arquivos via `_src/`.
- **Versão:** manual v2 → v2.1 após D-01.

## 6. Atualização de 14/12/2026 (decisões do usuário)

| Item | Efeito |
|---|---|
| D-01 aprovado | Sistema visual e manual: 4 → **5 (validado)**. Manual passa a v2.1 |
| D-04 (Instagram, WhatsApp, site mantido) | Contatos inseridos em: apresentação, portfólio, proposta, manual, assinatura, site (`site-atual-contatos/`). Comercial: 3 → **3,5** (falta D-02) |
| D-06 Brasil, remoto | Google Business despriorizado; prospecção sem critério geográfico |
| Nano Banana | Guia de produção criado; regras de "imagem sem texto" e fidelidade de produto mantidas |
| Planilha revisada pelo usuário | **Erro encontrado e corrigido:** a linha "Cabe na capacidade?" apontava para uma célula vazia (`Premissas!B14`) e mostrava "NÃO" para todos os planos. Corrigido para `B16`: o Start (~25,8 h) cabe nas ~36,4 h faturáveis; Growth e Performance não |
| 14 h/semana e preços revisados | **Propagados** (confirmação do usuário): arquitetura de serviços, apresentação (slides 8–10), roteiros de atendimento, plano de lançamento, cronograma, `.ics`, sistema editorial, canais e cópias do site. Operacional: 3 → **3,5**. Comercial: 3,5 → **4** |
| Risco que permanece | Carteira máxima que cabe (1 Start + 2 Diagnósticos) ≈ R$ 2.990/mês contra ≈ R$ 6.600 necessários para a meta. A meta depende de projetos fechados e do ajuste de escopo do Start (D-03) |
