from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import CellIsRule
import datetime as dt, os

OUT = os.path.join(os.path.dirname(__file__), '..', 'ZIGRA_Lancamento_30_dias.xlsx')
INK='171717'; PAPER='F5F2EB'; LIME='B7F34A'; INPUT='FFF2B3'
hf = Font(name='Arial', bold=True, color=PAPER); hfill = PatternFill('solid', fgColor=INK)
base = Font(name='Arial', size=10); thin = Side(style='thin', color='D0CCC2')
bd = Border(bottom=thin)
wb = Workbook()

def header(ws, cols, widths):
    for i,(c,w) in enumerate(zip(cols,widths),1):
        cell = ws.cell(row=1,column=i,value=c); cell.font=hf; cell.fill=hfill
        cell.alignment=Alignment(vertical='center', wrap_text=True)
        ws.column_dimensions[cell.column_letter].width=w
    ws.row_dimensions[1].height=28; ws.freeze_panes='A2'

# --- Leia-me
ws = wb.active; ws.title='Leia-me'
rows = [('ZIGRA — Lançamento 30 dias',), ('',),
 ('Célula amarela = entrada (edite). Demais células = fórmulas ou texto de referência.',),
 ('Defina o Dia 1 em Calendário!B1; todas as datas se ajustam.',),
 ('Metas de KPIs são HIPÓTESES de planejamento — substituir por dados reais no dia 30.',),
 ('Plano completo: 06-LANCAMENTO/estrategia/PLANO_DE_LANCAMENTO_30_DIAS.md',)]
for r in rows: ws.append(r)
ws['A1'].font=Font(name='Arial', bold=True, size=14); ws.column_dimensions['A'].width=100
for r in range(2,7): ws.cell(row=r,column=1).font=base

# --- Calendário
ws = wb.create_sheet('Calendário')
ws['A1']='Dia 1 (data de início):'; ws['A1'].font=Font(name='Arial', bold=True)
ws['B1']=dt.date(2027,1,4); ws['B1'].number_format='dd/mm/yyyy'; ws['B1'].fill=PatternFill('solid', fgColor=INPUT)
cols=['Dia','Data','Semana','Canal','Frente / tipo','Tarefa','Template / arquivo','Tempo (h)','Feito?']
for i,c in enumerate(cols,1):
    cell=ws.cell(row=3,column=i,value=c); cell.font=hf; cell.fill=hfill
for col,w in zip('ABCDEFGHI',[6,12,8,12,16,58,30,9,8]): ws.column_dimensions[col].width=w
ws.freeze_panes='A4'
tasks = [
 (1,'Setup','—','Configurar perfil do Instagram @zigramarketing: avatar, nome, bio, link do WhatsApp','CONFIGURACAO_DE_CANAIS.md',1),
 (1,'Setup','—','WhatsApp Business (62) 99553-1398: perfil, saudação, ausência, respostas rápidas, catálogo','ROTEIROS_DE_ATENDIMENTO.md',1),
 (2,'Setup','—','Assinatura de e-mail + revisar apresentação e portfólio','assinatura-email.html',0.5),
 (2,'Site','—','Testar formulário e Instagram no site publicado (ver CORRECOES_DO_SITE.md)','CORRECOES_DO_SITE.md',0.5),
 (3,'Instagram','Lote','Gerar imagens no Nano Banana para os 9 posts iniciais','GUIA_NANO_BANANA.md',2),
 (4,'Instagram','Lote','Montar os 9 posts nos templates + legendas','SISTEMA_EDITORIAL_E_PAUTAS.md',3),
 (5,'Prospecção','—','Listar 60 marcas-alvo (aba Prospecção)','Plano §5',4),
 (6,'Reserva','—','Ensaiar o Diagnóstico: aplicar o modelo em 1 marca da lista (sem enviar)','MODELO_DIAGNOSTICO_VITRINE_DIGITAL.md',2),
 (8,'Instagram','Institucional','Post 1 — Manifesto','Feed 01',0),
 (8,'Instagram','THINKS','Post 2 — Estar presente não é se destacar','Feed 02',0),
 (8,'Instagram','CASES','Post 3 — Ateliê Nora (conceitual)','Feed 06',0),
 (9,'Instagram','NOTE','Post 4 — 3 ajustes rápidos','Feed 07',0),
 (9,'Instagram','CREATES','Post 5 — PASSO A/B/C (conceitual)','Feed 04',0),
 (9,'Instagram','Serviço','Post 6 — Diagnóstico de Vitrine Digital (a partir de R$ 750)','Feed 11',0),
 (8,'Stories','—','Stories "Novo estúdio" + enquete','Stories S1, S2',0.5),
 (9,'Relacionamento','—','Mensagem para rede próxima (até 20) pedindo indicação','ROTEIROS_DE_ATENDIMENTO.md',1),
 (10,'Prospecção','—','Abordar marcas 1–10','Aba Prospecção',2),
 (11,'Instagram','LAB','Post 7 — IA produz possibilidades','Feed 05',0),
 (11,'Instagram','Lote','Stories da semana + responder comentários e directs','—',1),
 (12,'Prospecção','—','Abordar marcas 11–20 + follow-up D+2','Aba Prospecção',2),
 (13,'Instagram','THINKS','Post 8 — 5 erros (carrossel)','Feed 08–10',0),
 (13,'Instagram','Lote','Produzir 2 posts da S3','Banco de pautas',1.5),
 (13,'Conversas','—','Responder, agendar e fazer conversas (vídeo)','QUALIFICACAO_E_DESCOBERTA.md',3),
 (14,'Reserva','—','Entrega a clientes (Diagnóstico) ou banco de conteúdo','—',3),
 (15,'Instagram','CASES','Post 9 — LUME (conceitual)','Feed 12',0),
 (15,'Instagram','Lote','Produzir 2 posts da S4 + Stories','Banco de pautas',2.5),
 (16,'Prospecção','—','Abordar marcas 21–40 + follow-ups D+5','Aba Prospecção',4),
 (17,'Instagram','THINKS','Post da S3 (banco de pautas)','Feed 02',0),
 (18,'Conversas','—','Conversas de 20 min (meta: 4 na semana)','QUALIFICACAO_E_DESCOBERTA.md',2.5),
 (19,'Instagram','Serviço','Post de serviço (Diagnóstico)','Feed 11',0),
 (19,'Propostas','—','Enviar propostas das conversas quentes','Modelo de proposta',1.5),
 (20,'Reserva','—','Entrega a clientes (Diagnóstico/projeto)','—',3.5),
 (22,'Prospecção','—','Abordar marcas 41–60 + follow-ups D+10','Aba Prospecção',3),
 (22,'Instagram','Lote','Produzir posts do mês 2 (lote) + Stories','Banco de pautas',2.5),
 (23,'Instagram','CASES','Post da S4','Feed 06',0),
 (24,'Conversas','—','Conversas e propostas (validade 7 dias)','—',2.5),
 (26,'Instagram','NOTE','Post da S4','Feed 07',0),
 (26,'Propostas','—','Follow-up das propostas','ROTEIROS_DE_ATENDIMENTO.md',1),
 (27,'Reserva','—','Entrega a clientes (Diagnóstico/projeto/Start)','—',4.5),
 (30,'Revisão','—','Revisar KPIs e decidir o mês 2 (Plano §7)','Aba KPIs',0.5),
]
for i,(d,canal,frente,tarefa,arq,h) in enumerate(tasks):
    r=4+i
    ws.cell(row=r,column=1,value=d)
    c=ws.cell(row=r,column=2,value=f'=$B$1+A{r}-1'); c.number_format='ddd dd/mm'
    ws.cell(row=r,column=3,value=f'="S"&MIN(4,INT((A{r}-1)/7)+1)')
    for j,v in enumerate([canal,frente,tarefa,arq,h],4): ws.cell(row=r,column=j,value=v)
    ws.cell(row=r,column=9).fill=PatternFill('solid', fgColor=INPUT)
    for j in range(1,10): ws.cell(row=r,column=j).font=base; ws.cell(row=r,column=j).border=bd
last=3+len(tasks)
dv=DataValidation(type='list', formula1='"Sim,Não"', allow_blank=True); ws.add_data_validation(dv); dv.add(f'I4:I{last}')
ws.conditional_formatting.add(f'I4:I{last}', CellIsRule(operator='equal', formula=['"Sim"'], fill=PatternFill('solid', fgColor=LIME)))
r=last+2
ws.cell(row=r,column=6,value='Horas por semana (meta ≤ 14)').font=Font(name='Arial', bold=True)
for k in range(4):
    ws.cell(row=r+1+k,column=6,value=f'S{k+1}').font=base
    ws.cell(row=r+1+k,column=8,value=f'=SUMIF($C$4:$C${last},"S{k+1}",$H$4:$H${last})').font=base
    ws.cell(row=r+1+k,column=9,value=f'=IF(H{r+1+k}>14,"ACIMA","ok")').font=base

# --- Prospecção
ws = wb.create_sheet('Prospecção')
cols=['#','Marca','@ / link','Segmento','Cidade','Seguidores','Critérios atendidos (0–5)','Origem','Observação personalizada','Data 1º contato','Follow-up D+2','D+5','D+10','Etapa','Próxima ação','Valor proposta (R$)','Notas']
header(ws, cols, [4,20,20,14,12,11,12,12,36,13,12,12,12,16,24,14,24])
etapas='"1 Listada,2 Abordada,3 Respondeu,4 Conversa agendada,5 Proposta enviada,6 Fechado,7 Perdido,8 Sem resposta"'
dv=DataValidation(type='list', formula1=etapas, allow_blank=True); ws.add_data_validation(dv); dv.add('N2:N61')
dv2=DataValidation(type='list', formula1='"Boutique,Roupa feminina,Calçados,Acessórios,Marca autoral,Outro"', allow_blank=True); ws.add_data_validation(dv2); dv2.add('D2:D61')
dv3=DataValidation(type='list', formula1='"Rede pessoal,Indicação,Instagram,Feira/bazar,Outro"', allow_blank=True); ws.add_data_validation(dv3); dv3.add('H2:H61')
for r in range(2,62):
    ws.cell(row=r,column=1,value=r-1).font=base
    for col,days in ((11,2),(12,5),(13,10)):
        c=ws.cell(row=r,column=col,value=f'=IF(J{r}="","",J{r}+{days})'); c.number_format='dd/mm'; c.font=base
    ws.cell(row=r,column=10).number_format='dd/mm/yyyy'
    for col in (2,3,4,5,6,7,8,9,10,14,15,16,17): ws.cell(row=r,column=col).fill=PatternFill('solid', fgColor=INPUT)
    ws.cell(row=r,column=16).number_format='#,##0.00'
ws.conditional_formatting.add('N2:N61', CellIsRule(operator='equal', formula=['"6 Fechado"'], fill=PatternFill('solid', fgColor=LIME)))

# --- KPIs
ws = wb.create_sheet('KPIs')
header(ws, ['Indicador','Meta 30 dias (hipótese)','Real','% da meta','Fonte'], [34,22,12,12,40])
P="'Prospecção'!"
k=[('Marcas abordadas',60,f'=COUNTIF({P}N2:N61,">=2*")-COUNTIF({P}N2:N61,"1*")+0','Aba Prospecção'),
   ('Responderam',None,None,'Aba Prospecção'),
   ('Conversas de 20 min',8,None,'Aba Prospecção'),
   ('Propostas enviadas',5,None,'Aba Prospecção'),
   ('Fechamentos',2,f'=COUNTIF({P}N2:N61,"6 Fechado")','Aba Prospecção'),
   ('Pedidos com a palavra DIAGNÓSTICO',None,None,'WhatsApp — etiqueta (entrada manual)'),
   ('Salvamentos médios por post',None,None,'Instagram Insights (entrada manual; linha de base)'),
   ('Receita fechada (R$)',None,f'=SUMIF({P}N2:N61,"6 Fechado",{P}P2:P61)','Aba Prospecção — sem meta (D-02)')]
# real-from-stage counts: stage >= n
stage_min={'Marcas abordadas':2,'Responderam':3,'Conversas de 20 min':4,'Propostas enviadas':5}
for i,(name,meta,f,src) in enumerate(k,2):
    ws.cell(row=i,column=1,value=name)
    ws.cell(row=i,column=2,value=meta if meta is not None else '—')
    if name in stage_min:
        n=stage_min[name]
        terms='+'.join(f'COUNTIF({P}N2:N61,"{s}*")' for s in range(n,7))
        ws.cell(row=i,column=3,value=f'={terms}')
    elif f: ws.cell(row=i,column=3,value=f)
    else: ws.cell(row=i,column=3).fill=PatternFill('solid', fgColor=INPUT)
    ws.cell(row=i,column=4,value=f'=IF(ISNUMBER(B{i}),C{i}/B{i},"—")' if meta else '—')
    ws.cell(row=i,column=4).number_format='0%'
    ws.cell(row=i,column=5,value=src)
    if 'R$' in name: ws.cell(row=i,column=3).number_format='#,##0.00'
    for j in range(1,6): ws.cell(row=i,column=j).font=base; ws.cell(row=i,column=j).border=bd
ws.cell(row=11,column=1,value='Taxas de conversão').font=Font(name='Arial', bold=True)
conv=[('Resposta / abordadas','C3','C2'),('Conversa / respostas','C4','C3'),('Proposta / conversas','C5','C4'),('Fechamento / propostas','C6','C5')]
for i,(n,a,b) in enumerate(conv,12):
    ws.cell(row=i,column=1,value=n).font=base
    c=ws.cell(row=i,column=3,value=f'=IFERROR({a}/{b},"—")'); c.number_format='0%'; c.font=base
ws.cell(row=17,column=1,value='Etapas da aba Prospecção são cumulativas: quem está em "5 Proposta enviada" também conta como abordada, respondida e com conversa.').font=Font(name='Arial', italic=True, size=9)
wb.save(OUT); print('saved', os.path.abspath(OUT))
