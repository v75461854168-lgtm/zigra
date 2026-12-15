# ZIGRA Studio — Creative Marketing Studio

> *Sua marca não precisa seguir a linha. Precisa criar a sua.* · Marcas em movimento.

Repositório da marca: estratégia, identidade, conteúdo, comercial, canais e lançamento.
**Comece por `STATUS_DO_PROJETO.md`.**

| Pasta | O que tem | Abra primeiro |
|---|---|---|
| `01-ESTRATEGIA/` | Auditoria, plano revisado, plataforma de marca, conceito criativo | `posicionamento/PLATAFORMA_DE_MARCA.pdf` |
| `02-BRANDING/` | Logos vetoriais, paleta, tipografia, elementos, tokens, manual v2, scripts-fonte | `manual/ZIGRA_Manual_de_Identidade_v2.pdf` |
| `03-CONTENT/` | Sistema editorial, pautas e templates editáveis (PPTX) | `SISTEMA_EDITORIAL_E_PAUTAS.pdf` |
| `04-COMERCIAL/` | Serviços, precificação, briefings, proposta, roteiros, apresentação, portfólio | `apresentacao/ZIGRA_Apresentacao_Comercial.pdf` |
| `05-CANAIS/` | Configuração de canais, assinatura de e-mail, site original e site v2 | `CONFIGURACAO_DE_CANAIS.md` |
| `06-LANCAMENTO/` | Plano de 30 dias, planilha (calendário, CRM, KPIs), `.ics` | `estrategia/PLANO_DE_LANCAMENTO_30_DIAS.pdf` |
| `07-ASSETS/` | Arquivos originais preservados, peças de IA antigas, referências de terceiros | `INVENTARIO.md` |
| `08-RELATORIOS/` | QA, pendências | `checklist/PENDENCIAS_E_VALIDACOES.md` |
| `09-PLATAFORMA/` | ZIGRA Studio, plataforma de gestão da agência (React + Supabase) | `README.md` |

## Natureza da informação

Os documentos marcam cada afirmação como **[FATO]**, **[DECISÃO]** (estabelecida pela marca), **[HIPÓTESE]** (a validar) ou **[RECOMENDAÇÃO]**. Preços, personas e metas são hipóteses. O portfólio é **conceitual**: as marcas são fictícias e estão rotuladas como tal.

## Regenerar arquivos

Requer Python 3 (python-pptx, python-docx, openpyxl, fonttools, markdown), Node com Playwright e LibreOffice.

```bash
python3 02-BRANDING/_src/build_logos.py            # logos SVG
python3 02-BRANDING/_src/build_manual.py           # manual v2
python3 03-CONTENT/templates/_src/build_templates.py
python3 04-COMERCIAL/apresentacao/_src/build_deck.py
python3 02-BRANDING/_src/md2pdf.py ARQUIVO.md ARQUIVO.pdf
```

`07-ASSETS/referencias/` contém material de **terceiros**, usado só como inspiração. Não publique.
