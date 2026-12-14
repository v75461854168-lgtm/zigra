"""Gera zigra-lancamento.ics. Uso: python3 build_ics.py AAAA-MM-DD (Dia 1; padrão 2027-01-04)."""
import sys, datetime as dt, os
d1 = dt.date.fromisoformat(sys.argv[1] if len(sys.argv) > 1 else '2027-01-04')
ev = [(1,'ZIGRA S1 · Configurar Instagram @zigramarketing e WhatsApp Business','Checklist: 05-CANAIS/CONFIGURACAO_DE_CANAIS.md'),
 (2,'ZIGRA S1 · Testar WhatsApp e Instagram no site publicado','05-CANAIS/website/CORRECOES_DO_SITE.md'),
 (3,'ZIGRA S1 · Imagens no Nano Banana + 9 posts da grade inicial','03-CONTENT/SISTEMA_EDITORIAL_E_PAUTAS.md · 03-CONTENT/lab/GUIA_NANO_BANANA.md'),
 (5,'ZIGRA S1 · Listar 60 marcas-alvo','Aba Prospecção da planilha de lançamento'),
 (8,'ZIGRA S2 · Publicar posts 1–6 + Stories Novo estúdio','Grade inicial'),
 (9,'ZIGRA S2 · Mensagem para a rede próxima (indicação)','ROTEIROS_DE_ATENDIMENTO.md'),
 (10,'ZIGRA S2 · Abordar marcas 1–10','Mensagem personalizada'),
 (12,'ZIGRA S2 · Abordar marcas 11–20 + follow-up D+2',''),
 (15,'ZIGRA S3 · Lote de conteúdo (4 posts) + post 9',''),
 (16,'ZIGRA S3 · Abordar marcas 21–40 + follow-ups D+5',''),
 (18,'ZIGRA S3 · Conversas de 20 min (meta: 4)','QUALIFICACAO_E_DESCOBERTA.md'),
 (19,'ZIGRA S3 · Enviar propostas','Modelo de proposta'),
 (22,'ZIGRA S4 · Abordar marcas 41–60 + follow-ups D+10',''),
 (24,'ZIGRA S4 · Conversas e propostas (validade 7 dias)',''),
 (26,'ZIGRA S4 · Follow-up das propostas',''),
 (30,'ZIGRA · Revisão dos KPIs e decisão do mês 2','PLANO_DE_LANCAMENTO_30_DIAS.md §7')]
stamp = dt.datetime.now(dt.timezone.utc).strftime('%Y%m%dT%H%M%SZ')
L = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ZIGRA Studio//Lancamento 30 dias//PT','CALSCALE:GREGORIAN','X-WR-CALNAME:ZIGRA · Lançamento']
for i,(d,s,desc) in enumerate(ev):
    day = d1 + dt.timedelta(days=d-1)
    L += ['BEGIN:VEVENT',f'UID:zigra-lanc-{i:02d}-{day:%Y%m%d}@zigra.local',f'DTSTAMP:{stamp}',
          f'DTSTART;VALUE=DATE:{day:%Y%m%d}',f'DTEND;VALUE=DATE:{day+dt.timedelta(days=1):%Y%m%d}',
          f'SUMMARY:{s}', f'DESCRIPTION:{desc}' if desc else 'DESCRIPTION:Plano de lançamento ZIGRA','END:VEVENT']
L.append('END:VCALENDAR')
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'zigra-lancamento.ics')
open(out,'w',encoding='utf-8',newline='').write('\r\n'.join(L)+'\r\n'); print(out, len(ev),'eventos')
