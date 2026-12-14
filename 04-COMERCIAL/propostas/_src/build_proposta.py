from docx import Document
from docx.shared import Pt, RGBColor, Cm, Mm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
INK=RGBColor(0x17,0x17,0x17); MUT=RGBColor(0x77,0x76,0x6F); COR=RGBColor(0xFF,0x70,0x5D)
LOGO="/home/user/zigra/02-BRANDING/logotipos/png/zigra-horizontal-cor-fundo-claro-600px.png"
d=Document()
sec=d.sections[0]; sec.page_width=Mm(210); sec.page_height=Mm(297)
for m in ("left_margin","right_margin"): setattr(sec,m,Cm(2.2))
sec.top_margin=Cm(2); sec.bottom_margin=Cm(2)
st=d.styles["Normal"]; st.font.name="DM Sans"; st.font.size=Pt(10.5); st.font.color.rgb=INK
st.element.rPr.rFonts.set(qn("w:eastAsia"),"DM Sans")
for lvl,size in ((1,22),(2,14)):
    h=d.styles[f"Heading {lvl}"]; h.font.name="Space Grotesk"; h.font.size=Pt(size); h.font.bold=True; h.font.color.rgb=INK
    h.element.rPr.rFonts.set(qn("w:asciiTheme"),"") if h.element.rPr.rFonts.get(qn("w:asciiTheme")) else None
def shade(cell,hexc):
    tc=cell._tc.get_or_add_tcPr(); s=OxmlElement("w:shd"); s.set(qn("w:val"),"clear"); s.set(qn("w:fill"),hexc); tc.append(s)
def p(t,bold=False,color=None,size=None,space=6,italic=False):
    para=d.add_paragraph(); r=para.add_run(t); r.bold=bold; r.italic=italic
    if color: r.font.color.rgb=color
    if size: r.font.size=Pt(size)
    para.paragraph_format.space_after=Pt(space); return para
def table(rows,widths,header=True,fill="171717"):
    t=d.add_table(rows=len(rows),cols=len(rows[0])); t.style="Table Grid"; t.alignment=WD_TABLE_ALIGNMENT.LEFT
    for i,row in enumerate(rows):
        for j,v in enumerate(row):
            c=t.cell(i,j); c.text=""; r=c.paragraphs[0].add_run(v); r.font.size=Pt(9.5)
            if header and i==0: r.bold=True; r.font.color.rgb=RGBColor(0xF5,0xF2,0xEB); shade(c,fill)
            c.width=Cm(widths[j])
    d.add_paragraph().paragraph_format.space_after=Pt(2); return t

# Capa
d.add_picture(LOGO,width=Cm(6))
p("PROPOSTA COMERCIAL · Nº [AAAA-000]",bold=True,color=COR,size=9,space=30)
h=d.add_heading("[Nome do projeto] para [Marca do cliente]",level=1)
p("Preparada para: [Nome do decisor] · [Marca]\nData: [dd/mm/aaaa] · Validade: 15 dias",color=MUT)
p("Sua marca não precisa seguir a linha. Precisa criar a sua.",italic=True,space=18)

d.add_heading("1. O que entendemos",level=2)
p("[Resumo em 3–5 linhas do momento da marca, com as palavras do cliente na conversa de descoberta. Ex.: a loja tem curadoria e clientela fiel, mas o Instagram não reflete essa qualidade e não gera conversas novas.]")
d.add_heading("2. Objetivo",level=2)
p("[Um objetivo principal, verificável. Ex.: profissionalizar a presença digital e transformar o Instagram em canal de conversas no WhatsApp nos próximos 3 meses.]")
d.add_heading("3. Nossa proposta",level=2)
p("[Nome do pacote: Diagnóstico de Vitrine Digital / Fashion Start / Campanha de Coleção / Identidade de Marca / Landing Page]",bold=True)
p("[Por que este pacote resolve o problema descrito no item 1. 2–3 linhas.]")
d.add_heading("4. Escopo e entregáveis",level=2)
table([["Entregável","Quantidade / detalhe","Prazo"],["[ex.: Publicações de feed]","[8/mês, estático e carrossel]","[lotes semanais]"],["[ex.: Sequências de Stories]","[4/mês]","[—]"],["[ex.: Relatório mensal]","[1 página + reunião]","[até o dia 5]"]],[7,6,3.6])
d.add_heading("5. O que não está incluído",level=2)
for t in ["Verba de mídia (paga pelo cliente diretamente à plataforma)","Produção fotográfica presencial e deslocamentos","Atendimento de mensagens (direct/WhatsApp)","Desenvolvimento de e-commerce e integrações especiais","[outros limites específicos]"]:
    d.add_paragraph(t,style="List Bullet")
d.add_heading("6. Como vamos trabalhar",level=2)
table([["Etapa","O que acontece","Responsável"],["Entender","Briefing, acessos e diagnóstico","ZIGRA + cliente"],["Criar","Linha editorial, conceito e templates","ZIGRA"],["Ativar","Produção, aprovação e publicação","ZIGRA + aprovação do cliente"],["Evoluir","Relatório e 3 decisões por mês","ZIGRA"]],[3,9,4.6])
d.add_heading("7. Responsabilidades",level=2)
table([["ZIGRA","Cliente"],["Estratégia, criação, prazos, publicação, relatório","Enviar materiais, informações e aprovações em até 3 dias úteis"],["Preservar o produto real em imagens com IA","Conceder acessos via Meta Business (sem senha)"],["Até 2 rodadas de ajuste por peça","Consolidar o feedback em uma única mensagem por rodada"]],[8.3,8.3])
d.add_heading("8. Investimento",level=2)
table([["Item","Valor"],["[Implantação inicial] (única)","R$ [   ]"],["[Plano / projeto]","R$ [   ] [/mês]"],["Condição de pagamento","[Projetos: 50% no aceite e 50% na entrega · Planos: mensal antecipado] · Pix ou boleto"]],[10,6.6])
p("Valores definidos a partir da planilha de precificação (ZIGRA_precificacao_e_capacidade.xlsx). Não incluem verba de mídia.",color=MUT,size=8.5)
d.add_heading("9. Indicadores que vamos acompanhar",level=2)
p("[ex.: publicações previstas × realizadas · alcance de não seguidores · salvamentos · cliques no WhatsApp · conversas iniciadas · vendas informadas pelo cliente]. Resultados dependem de fatores internos e externos e não são garantidos.")
d.add_heading("10. Condições",level=2)
for t in ["Contratação recorrente mensal; período mínimo sugerido: [3] meses; cancelamento com aviso de [30] dias.","Até 2 rodadas de revisão por peça; alterações de escopo são orçadas como adicional.","Prazos contam a partir do recebimento de materiais e aprovações.","Peças não comentadas em 3 dias úteis após o lembrete são consideradas aprovadas para manter o calendário.","Imagens geradas com IA são aprovadas pelo cliente antes da publicação.","Esta proposta é válida por 15 dias. O aceite por escrito (e-mail ou WhatsApp) e o contrato formalizam o início."]:
    d.add_paragraph(t,style="List Number")
d.add_heading("11. Próximo passo",level=2)
p("Para começar, responda \"De acordo\" a esta proposta. Enviaremos o contrato e o briefing de onboarding, e o kick-off acontece em até 5 dias úteis.",bold=True)
p("\n[Nome] · Direção criativa · ZIGRA Studio\nWhatsApp (62) 99553-1398 · Instagram @zigramarketing · zigra-vert.vercel.app\nMarcas em movimento.",color=MUT)
d.save("/home/user/zigra/04-COMERCIAL/propostas/ZIGRA_Modelo_Proposta_Comercial.docx"); print("ok")
