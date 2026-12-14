"""Converte documentos .md da ZIGRA em PDF A4 com a identidade da marca.
Uso: python3 md2pdf.py entrada.md saida.pdf"""
import sys, os, subprocess, markdown, pathlib
HERE = pathlib.Path(__file__).resolve().parent
FONTS = HERE.parent / 'tipografia'
md_in, pdf_out = sys.argv[1], sys.argv[2]
body = markdown.markdown(open(md_in, encoding='utf-8').read(), extensions=['tables', 'fenced_code', 'sane_lists'])
logo = (HERE.parent / 'logotipos/svg/zigra-horizontal-cor-fundo-claro.svg')
css = f"""
@font-face{{font-family:SG;src:url('file://{FONTS}/SpaceGrotesk-Bold.ttf');font-weight:700}}
@font-face{{font-family:SG;src:url('file://{FONTS}/SpaceGrotesk-Medium.ttf');font-weight:500}}
@font-face{{font-family:DM;src:url('file://{FONTS}/DMSans-Regular.ttf');font-weight:400}}
@font-face{{font-family:DM;src:url('file://{FONTS}/DMSans-SemiBold.ttf');font-weight:600}}
@page{{size:A4;margin:18mm 16mm 18mm 16mm}}
body{{font-family:DM;font-size:9.6pt;line-height:1.5;color:#171717;background:#fff}}
header{{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #171717;padding-bottom:8px;margin-bottom:18px}}
header img{{height:30px}} header span{{font-family:SG;font-size:8pt;letter-spacing:.12em;text-transform:uppercase}}
h1{{font-family:SG;font-weight:700;font-size:24pt;letter-spacing:-.02em;line-height:1.05;margin:0 0 10px}}
h2{{font-family:SG;font-weight:700;font-size:14pt;margin:22px 0 6px;padding-top:6px;border-top:1px solid #ddd;break-after:avoid}}
h3{{font-family:SG;font-weight:500;font-size:11pt;margin:14px 0 4px;break-after:avoid}}
blockquote{{margin:8px 0;padding:6px 12px;background:#F5F2EB;border-left:4px solid #B7F34A}}
table{{border-collapse:collapse;width:100%;margin:8px 0;font-size:8.2pt;break-inside:auto}}
th{{background:#171717;color:#F5F2EB;font-family:SG;font-weight:500;text-align:left;padding:4px 6px}}
td{{border-bottom:1px solid #e3dfd6;padding:4px 6px;vertical-align:top}} tr{{break-inside:avoid}}
code{{font-size:8pt;background:#F5F2EB;padding:0 3px;border-radius:2px;word-break:break-all}}
pre{{background:#F5F2EB;padding:8px;white-space:pre-wrap}}
strong{{font-weight:600}} a{{color:#6655F5}}
"""
title = pathlib.Path(md_in).stem.replace('_', ' ')
html = f"<!doctype html><html lang='pt-BR'><meta charset='utf-8'><style>{css}</style><body><header><img src='file://{logo}'><span>{title}</span></header>{body}</body></html>"
tmp = pathlib.Path(pdf_out).with_suffix('.tmp.html'); tmp.write_text(html, encoding='utf-8')
js = f"""const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://{tmp.resolve()}');await p.waitForTimeout(300);
await p.pdf({{path:'{os.path.abspath(pdf_out)}',format:'A4',printBackground:true,preferCSSPageSize:true,
displayHeaderFooter:true,headerTemplate:'<span></span>',footerTemplate:'<div style="font-size:7pt;width:100%;text-align:right;padding-right:16mm;font-family:sans-serif;color:#777">ZIGRA Studio · <span class=pageNumber></span>/<span class=totalPages></span></div>'}});await b.close();}})();"""
subprocess.run(['node', '-e', js], check=True); tmp.unlink(); print('ok', pdf_out)
