# Pendências que dependem de validação humana

Ordem = prioridade. Itens **bloqueantes** impedem o lançamento.

## Decisões

| ID | Decisão | Bloqueia | O que já está pronto para decidir | Onde aplicar depois |
|---|---|---|---|---|
| **D-01** 🔴 | Aprovar símbolo + wordmark vetoriais (ou pedir ajustes) | Tudo que é público | `02-BRANDING/logotipos/`, manual, seções 03–07 (págs. 5–9) | Se houver ajuste: `02-BRANDING/_src/symbol.py` → `build_logos.py` → `build_manual.py` |
| **D-04** 🔴 | Contatos oficiais: WhatsApp, @ do Instagram, e-mail, domínio | Site, deck, portfólio, proposta, assinatura | Placeholders identificados | site-v2 linha 462 e rodapé; deck slide 15; portfólio última pág.; `assinatura-email.html`; proposta |
| **D-02** 🔴 | Preços (Diagnóstico, projetos, planos) | Proposta, slide de planos, post de serviço | Planilha `ZIGRA_precificacao_e_capacidade.xlsx` (preencher premissas reais) | `ARQUITETURA_DE_SERVICOS.md`, deck slides 8–9, site `#planos` |
| **D-03** 🟠 | Limite de clientes recorrentes (recomendação: no máximo 1 Start, com 5 h/semana) | Venda de planos | Aba Capacidade | Arquitetura de serviços §capacidade |
| **D-05** 🟠 | Contrato, enquadramento fiscal (MEI ou não), fidelidade mínima de 3 meses | Fechamento | `CHECKLIST_CONTRATO.md` | Revisão com advogado e contador |
| **D-06** 🟡 | Cidade/área de atuação | Google Business, prospecção local | — | `CONFIGURACAO_DE_CANAIS.md` |

## Validações

- [ ] Prova de impressão: conferir CMYK/Pantone indicados no manual (são conversões aproximadas)
- [ ] Ver o favicon numa aba real de navegador e o avatar no app do Instagram
- [ ] Importar os PPTX de templates no Canva e conferir fontes (instalar Space Grotesk e DM Sans no Canva Brand Kit)
- [ ] Ler a plataforma de marca e marcar o que for **falso** sobre o estúdio (persona e diferenciais são hipóteses)
- [ ] Conferir se o `index.html` do repositório é o que está publicado na Vercel
- [ ] Confirmar a origem dos 19 JPG em `05-CANAIS/website/site-atual-original/`
- [ ] Revisar os termos de uso da ferramenta de IA usada nas imagens `ia-*.jpg` do portfólio

## Ações externas NÃO executadas (exigem sua autorização)

Nada foi criado, publicado ou enviado. Ficam com você:
- Criar ou editar o perfil do Instagram, o WhatsApp Business, o Google Business e o LinkedIn
- Deploy do site v2 na Vercel e configuração de domínio
- Envio de qualquer mensagem de prospecção
- Importar o `.ics` na sua agenda
- **Push do branch para o GitHub:** falhou por falta de permissão do app Claude no repositório; os commits estão salvos localmente na sessão
