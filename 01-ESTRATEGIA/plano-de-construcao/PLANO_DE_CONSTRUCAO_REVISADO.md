# Plano de construção da identidade — versão revisada

## 1. Análise do plano original

O plano recebido numerava as entregas de 01 a 10, mas a numeração herdada dos materiais anteriores tinha lacunas: o manual v1 citava "21 capítulos", e a apresentação misturava etapas. **Não inventamos o significado de itens que faltavam.** Em vez disso, verificamos quais etapas **logicamente necessárias** não estavam formalizadas em nenhuma das 10 entregas e as incluímos de forma explícita, com justificativa.

### Etapas que faltavam e foram formalizadas

| Nova etapa | Por que é necessária | Onde entra |
|---|---|---|
| **00 — Auditoria e inventário** | Sem saber o que existe, duplica-se trabalho ou se aprova material com erro. O briefing exige a auditoria antes da produção. | Antes da 01 |
| **03.1 — Vetorização e arquivos-mestre** | Todo o sistema (manual, templates, apresentação, site) depende de um logotipo vetorial. Não havia nenhum. | Dentro da 03, como pré-requisito da 04 em diante |
| **03.2 — Tokens de design** | Cores, fontes e espaçamentos em formato reutilizável (CSS/JSON) garantem a consistência entre site, apresentações e templates. | Dentro da 03 |
| **07.1 — Precificação e capacidade** | O briefing pede que os preços sejam tratados como hipóteses validadas por custo, horas, impostos e margem. Isso exige uma ferramenta de cálculo. | Dentro da 07, antes de publicar preços |
| **07.2 — Kit de operação (briefing, proposta, onboarding, contrato)** | Sem esses modelos, o primeiro cliente fecha sem escopo formal. | Dentro da 07 |
| **11 — Controle de qualidade e governança** | O briefing pede notas de 0 a 5 e um registro de pendências. Formalizar evita aprovação automática. | Após a 10, contínuo |

## 2. Estrutura final (12 etapas)

| # | Entrega | Depende de | Pasta | Prioridade comercial |
|---|---|---|---|---|
| 00 | Auditoria e inventário | — | `01-ESTRATEGIA/auditoria`, `07-ASSETS/INVENTARIO.md` | Fundamento |
| 01 | Plataforma estratégica de marca | 00 | `01-ESTRATEGIA/posicionamento` | Alta |
| 02 | Conceito criativo e direção de arte | 01 | `01-ESTRATEGIA/conceito-criativo` | Média |
| 03 | Sistema visual (+ 03.1 vetores, 03.2 tokens) | 02 | `02-BRANDING/*` | Alta (bloqueia tudo) |
| 04 | Manual de identidade v2 | 03 | `02-BRANDING/manual` | Média |
| 05 | Templates para redes sociais | 03 | `03-CONTENT/templates` | Alta |
| 06 | Apresentação comercial | 01, 03, 07 | `04-COMERCIAL/apresentacao` | **Máxima** |
| 07 | Serviços e operação (+ 07.1 preço/capacidade, 07.2 kit) | 01 | `04-COMERCIAL/servicos`, `propostas`, `briefings`, `atendimento` | **Máxima** |
| 08 | Portfólio conceitual | 02, 03 | `04-COMERCIAL/portfolio` | **Máxima** (prova de capacidade) |
| 09 | Canais comerciais | 01, 03, 07 | `05-CANAIS` | Alta |
| 10 | Lançamento (30 dias) | 05–09 | `06-LANCAMENTO` | Alta |
| 11 | Qualidade e governança | todas | `08-RELATORIOS`, `STATUS_DO_PROJETO.md` | Contínua |

## 3. Reorganizações feitas e por quê

1. **Serviços (07) antes da apresentação (06) na execução.** A apresentação vende o que a 07 define; produzir a apresentação antes geraria retrabalho. A numeração foi mantida para respeitar o plano original.
2. **Portfólio (08) como prioridade máxima.** A nota original do sistema de conteúdo diz: "a agência precisa mostrar trabalho, não apenas falar sobre o que sabe fazer". Sem clientes, os projetos conceituais são a única prova de capacidade.
3. **Frentes editoriais separadas do método.** A apresentação v1 usava THINKS/CREATES/LAB como etapas. Agora as frentes organizam o conteúdo (05) e o método organiza a operação (07).

## 4. Ordem de execução adotada nesta rodada

00 → 01 → 02 → 03 → 07 → 06 → 08 → 05 → 04 → 09 → 10 → 11
