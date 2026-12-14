# Gera 02-BRANDING/manual/_src/manual.html  (renderizado em PDF 1600x900 via render.js)
from symbol import BODY, zig, pts
import os
R = "/home/user/zigra"
L = "file://" + R + "/02-BRANDING/logotipos/svg/"
P = "file://" + R + "/04-COMERCIAL/portfolio/assets/"
T = "file://" + R + "/03-CONTENT/templates/previews/"
E = "file://" + R + "/02-BRANDING/elementos-graficos/"

# --- diagrama de construção do símbolo ---
grid = "".join(f'<line x1="{x}" y1="-10" x2="{x}" y2="90" stroke="#B9B5AC" stroke-width=".25"/>' for x in range(0, 131, 10))
grid += "".join(f'<line x1="-10" y1="{y}" x2="130" y2="{y}" stroke="#B9B5AC" stroke-width=".25"/>' for y in range(0, 81, 10))
construction = f'''<svg viewBox="-12 -14 150 112" width="760">
{grid}
<polyline points="{pts(zig(-24,0))}" fill="none" stroke="#6655F5" stroke-width="6" opacity=".35"/>
<polyline points="{pts(zig(24,0))}" fill="none" stroke="#B7F34A" stroke-width="6" opacity=".6"/>
<polygon points="{pts(BODY)}" fill="#171717" opacity=".88"/>
<polyline points="{pts(zig(0,0))}" fill="none" stroke="#FF705D" stroke-width="4"/>
<line x1="14" y1="80" x2="34" y2="0" stroke="#FF705D" stroke-width=".5" stroke-dasharray="1.5 1"/>
<text x="20" y="44" font-size="3.6" fill="#FF705D" font-family="DM Sans" transform="rotate(-76 20 44)">inclinação 1:4 (≈14°)</text>
<line x1="-6" y1="0" x2="-6" y2="80" stroke="#171717" stroke-width=".4"/><text x="-10" y="42" font-size="4" font-family="DM Sans" transform="rotate(-90 -10 42)">X = 80u</text>
<line x1="110" y1="0" x2="110" y2="22" stroke="#171717" stroke-width=".4"/><text x="112" y="13" font-size="3.6" font-family="DM Sans">barra 22u</text>
<text x="-8" y="96" font-size="3.6" font-family="DM Sans" fill="#6655F5">eco −24u</text>
<text x="104" y="96" font-size="3.6" font-family="DM Sans" fill="#6C8E2A">eco +24u</text>
<text x="44" y="96" font-size="3.6" font-family="DM Sans" fill="#FF705D">corte central 4u · ecos 6u · vão 3,5u</text>
</svg>'''

def page(cls, num, label, body, dark=False):
    return f'''<section class="pg {cls}"><div class="top"><span class="kick">ZIGRA · Manual de identidade v2</span><span class="kick">{label} · {num:02d}</span></div>{body}</section>'''

pages = []
n = 0
def add(cls, label, body):
    global n; n += 1; pages.append(page(cls, n, label, body))

add("dark", "Capa", f'''
<div class="bar" style="background:var(--lime);left:860px;top:300px;width:1000px"></div>
<img src="{L}zigra-vertical-cor-fundo-escuro.svg" style="position:absolute;left:64px;top:120px;height:260px">
<div style="position:absolute;left:64px;top:470px" class="disp" >Manual de<br>identidade v2</div>
<div style="position:absolute;left:64px;bottom:70px;width:900px" class="p muted">Guia para equipe, fornecedores e parceiros aplicarem a marca ZIGRA Studio com consistência. Substitui o manual v1 (16 p.). Dezembro de 2026.</div>
<div style="position:absolute;right:64px;bottom:70px;text-align:right" class="p">Sua marca não precisa seguir a linha.<br><b style="color:var(--lime)">Precisa criar a sua.</b></div>''')

add("", "Sumário", '''
<div class="h1" style="position:absolute;left:64px;top:120px">Como usar este manual</div>
<div style="position:absolute;left:64px;top:240px;width:600px" class="p">Comece pelo conceito: ele explica o porquê de cada regra. Depois, use as páginas de logotipo, cor e tipografia como referência técnica. Na dúvida, aplique o <b>teste dos 5 segundos</b> (p. 19).<br><br><span class="muted">Arquivos-mestre: <code>02-BRANDING/</code> · Templates: <code>03-CONTENT/templates/</code> · Tokens: <code>02-BRANDING/sistema-visual/</code></span></div>
<ol class="toc" style="position:absolute;left:760px;top:130px;width:780px">
<li>Conceito e posicionamento</li><li>Personalidade e voz</li><li>Símbolo: construção</li><li>Versões do logotipo</li><li>Área de proteção e redução mínima</li><li>Aplicação sobre fundos</li><li>Usos incorretos</li><li>Paleta cromática</li><li>Combinações e contraste</li><li>Tipografia</li><li>Elementos gráficos</li><li>Grid e composição</li><li>Linguagens visuais e fotografia</li><li>Direção de arte com IA</li><li>Frentes editoriais</li><li>Linguagem verbal</li><li>Aplicações: redes sociais</li><li>Aplicações: comercial e institucional</li><li>Checklist e governança</li></ol>''')

add("", "01 Conceito", '''
<div class="kick c-coral" style="position:absolute;left:64px;top:120px">Conceito central</div>
<div class="disp" style="position:absolute;left:64px;top:160px;font-size:150px">Desloca-<br>mento.</div>
<div style="position:absolute;left:820px;top:140px;width:716px" class="p">
<p><b>A linha reta é o caminho de todo mundo. O movimento começa quando ela se desloca.</b></p>
<p>O nome (ZIGRA, de zigue-zague), o manifesto ("não seguir a linha") e a tagline ("Marcas em movimento") contam a mesma história. A identidade traduz isso em uma regra: <b>estrutura primeiro, deslocamento depois</b>. Cada peça tem ordem (grid, hierarquia, legibilidade) e um único gesto de ruptura.</p>
<div class="rule" style="margin-top:28px"><span class="kick">Posicionamento</span><br>Estúdio de marketing criativo que combina estratégia, criatividade, design e tecnologia para ajudar pequenas marcas de moda a fortalecer a presença digital, comunicar melhor seu valor e crescer.</div>
<div class="rule" style="margin-top:20px"><span class="kick">Ficha</span><br>ZIGRA Studio · Creative Marketing Studio · <b>Marcas em movimento.</b></div></div>''')

add("dark", "02 Personalidade e voz", '''
<div class="h1" style="position:absolute;left:64px;top:120px">É assim. Sem deixar de ser assim.</div>
<table class="tb" style="position:absolute;left:64px;top:220px;width:760px">
<tr><th>Traço</th><th>É</th><th>Não é</th></tr>
<tr><td>Criativa</td><td>Ideias com intenção</td><td>Arte pela arte</td></tr>
<tr><td>Experimental</td><td>Testa IA, 3D, formatos</td><td>Instável, modinha</td></tr>
<tr><td>Estratégica</td><td>Cada peça tem objetivo</td><td>Fria, corporativa</td></tr>
<tr><td>Contemporânea</td><td>Cultura visual atual</td><td>Passageira</td></tr>
<tr><td>Acessível</td><td>Fala a língua do lojista</td><td>Amadora</td></tr>
<tr><td>Profissional</td><td>Prazo, processo e clareza</td><td>Burocrática</td></tr></table>
<div style="position:absolute;left:900px;top:220px;width:636px" class="p">
<div class="kick c-lime">Voz</div><p>Direta, inteligente, confiante sem prometer milagre, provocativa na medida.</p>
<div class="kick c-lime" style="margin-top:24px">Use</div><p class="muted">direção criativa · vitrine digital · coleção · sistema · critério · movimento</p>
<div class="kick c-coral" style="margin-top:24px">Evite</div><p class="muted">"alavancar" · "bombar" · "360°" · "garantimos vendas" · jargão vazio</p>
<div class="kick c-lime" style="margin-top:24px">Exemplos</div><p>"Estar presente não é se destacar." · "Produto bom, imagem à altura." · "Vamos colocar sua marca em movimento?"</p></div>''')

add("", "03 Símbolo — construção", f'''
<div class="h1" style="position:absolute;left:64px;top:120px">O Z em deslocamento</div>
<div style="position:absolute;left:64px;top:210px;width:560px" class="p">
<p>Um Z sólido e inclinado (a estrutura) acompanhado por dois ecos que saíram do eixo (o movimento): <b style="color:#6655F5">roxo</b> à esquerda, <b style="color:#5f7f1f">lime</b> à direita, e um <b style="color:#FF705D">corte coral</b> que atravessa a letra.</p>
<p>Desenho reconstruído em vetor a partir dos arquivos originais gerados por IA, que tinham variações entre si. Esta é a <b>única versão oficial</b>; não redesenhe.</p>
<div class="warn">Status: <b>APROVADO (D-01, dez/2026)</b>. A geometria preserva os elementos originais (Z sólido, traços roxo, coral e lime), mas simplifica o desenho para garantir reprodução em qualquer tamanho.</div></div>
<div style="position:absolute;left:700px;top:150px">{construction}</div>''')

add("", "04 Versões do logotipo", f'''
<div class="h1" style="position:absolute;left:64px;top:120px">Versões</div>
<div class="g4" style="position:absolute;left:64px;right:64px;top:220px">
<div><div class="tile"><img src="{L}zigra-vertical-cor-fundo-claro.svg" style="height:230px"></div><b>Vertical · principal</b><br><span class="muted">Capas, perfis, encerramentos</span></div>
<div><div class="tile"><img src="{L}zigra-horizontal-cor-fundo-claro.svg" style="width:330px"></div><b>Horizontal</b><br><span class="muted">Cabeçalhos, site, documentos</span></div>
<div><div class="tile"><img src="{L}zigra-simbolo-cor-fundo-claro.svg" style="width:220px"></div><b>Símbolo</b><br><span class="muted">Avatar, favicon, selos, assinatura de vídeo</span></div>
<div><div class="tile"><img src="{L}zigra-wordmark-carvao.svg" style="width:300px"></div><b>Wordmark</b><br><span class="muted">Quando o símbolo já aparece na peça</span></div></div>
<div style="position:absolute;left:64px;bottom:60px;width:1470px" class="sm muted">Wordmark: Space Grotesk Bold convertida em contorno, tracking −2%. Assinatura: DM Sans Medium em caixa-alta, tracking +14%, mesma largura do wordmark. Cada versão existe em: cor para fundo claro · cor para fundo escuro · mono Carvão · mono Off-white (SVG + PNG transparente 600/2000 px).</div>''')

add("", "05 Proteção e redução", f'''
<div class="h1" style="position:absolute;left:64px;top:120px">Área de proteção e redução mínima</div>
<div style="position:absolute;left:64px;top:220px;width:700px;height:540px;background:#ECE8DF;display:flex;align-items:center;justify-content:center">
<div style="position:relative;padding:50px;outline:2px dashed #FF705D;outline-offset:0"><img src="{L}zigra-horizontal-cor-fundo-claro.svg" style="width:520px;display:block;margin:-40px">
<span style="position:absolute;left:-2px;top:50%;transform:translate(-100%,-50%);font:700 15px 'Space Grotesk';color:#FF705D;padding-right:6px">½X</span></div></div>
<div style="position:absolute;left:820px;top:220px;width:716px" class="p">
<p><b>X = altura do corpo do símbolo.</b> Mantenha livre ao redor do logotipo uma área de, no mínimo, <b>½X</b>, sem textos, bordas ou imagens. Os arquivos SVG oficiais já incluem essa margem.</p>
<table class="tb light" style="width:100%;margin-top:20px"><tr><th>Versão</th><th>Digital</th><th>Impresso</th></tr>
<tr><td>Horizontal</td><td>120 px de largura</td><td>30 mm</td></tr>
<tr><td>Vertical</td><td>80 px de largura</td><td>20 mm</td></tr>
<tr><td>Símbolo completo</td><td>40 px</td><td>10 mm</td></tr>
<tr><td>Símbolo simplificado (sem ecos)</td><td>16–32 px (favicon)</td><td>—</td></tr></table>
<p class="sm muted" style="margin-top:14px">Abaixo de 40 px os ecos perdem leitura; use <code>favicon-simplificado.svg</code>.</p></div>''')

add("", "06 Fundos", f'''
<div class="h1" style="position:absolute;left:64px;top:120px">Aplicação sobre fundos</div>
<div class="g4" style="position:absolute;left:64px;right:64px;top:210px;row-gap:24px">
<div><div class="tile" style="background:#F5F2EB;border:1px solid #ddd"><img src="{L}zigra-horizontal-cor-fundo-claro.svg" style="width:300px"></div><b class="ok">✓ Off-white</b> · cor</div>
<div><div class="tile" style="background:#171717"><img src="{L}zigra-horizontal-cor-fundo-escuro.svg" style="width:300px"></div><b class="ok">✓ Carvão</b> · cor (corpo Off-white)</div>
<div><div class="tile" style="background:#B7F34A"><img src="{L}zigra-horizontal-mono-carvao.svg" style="width:300px"></div><b class="ok">✓ Lime</b> · mono Carvão</div>
<div><div class="tile" style="background:#FF705D"><img src="{L}zigra-horizontal-mono-carvao.svg" style="width:300px"></div><b class="ok">✓ Coral</b> · mono Carvão</div>
<div><div class="tile" style="background:#6655F5"><img src="{L}zigra-horizontal-mono-offwhite.svg" style="width:300px"></div><b class="ok">✓ Roxo</b> · mono Off-white</div>
<div><div class="tile" style="background:url({P}ia-editorial.jpg) center/cover"><div style="background:#171717;padding:14px 20px"><img src="{L}zigra-horizontal-cor-fundo-escuro.svg" style="width:220px;display:block"></div></div><b class="ok">✓ Foto</b> · sobre bloco sólido</div>
<div><div class="tile" style="background:#fff;border:1px solid #ddd"><img src="{L}zigra-horizontal-mono-carvao.svg" style="width:300px"></div><b class="ok">✓ 1 cor</b> · carimbo, gravação, fax</div>
<div><div class="tile" style="background:#171717"><img src="{L}zigra-horizontal-mono-offwhite.svg" style="width:300px"></div><b class="ok">✓ Negativo</b> · bordado, serigrafia</div></div>
<div style="position:absolute;left:64px;bottom:56px" class="sm muted">Regra: a versão colorida só sobre Off-white, branco ou Carvão. Sobre Lime, Coral e Roxo, use as versões monocromáticas: os ecos coloridos desapareceriam.</div>''')

add("", "07 Usos incorretos", f'''
<div class="h1" style="position:absolute;left:64px;top:120px">Usos incorretos</div>
<div class="g4" style="position:absolute;left:64px;right:64px;top:210px;row-gap:24px">
<div><div class="tile"><img src="{L}zigra-horizontal-cor-fundo-claro.svg" style="width:300px;transform:scaleX(1.35)"></div><b class="no">✕ Distorcer</b></div>
<div><div class="tile"><img src="{L}zigra-horizontal-cor-fundo-claro.svg" style="width:280px;transform:rotate(-12deg)"></div><b class="no">✕ Rotacionar</b></div>
<div><div class="tile"><img src="{L}zigra-horizontal-cor-fundo-claro.svg" style="width:300px;filter:hue-rotate(140deg)"></div><b class="no">✕ Recolorir</b></div>
<div><div class="tile" style="background:#6655F5"><img src="{L}zigra-horizontal-cor-fundo-claro.svg" style="width:300px"></div><b class="no">✕ Versão colorida sobre cor</b></div>
<div><div class="tile"><div style="display:flex;align-items:center;gap:14px"><img src="{L}zigra-simbolo-cor-fundo-claro.svg" style="width:90px"><span style="font:64px Anton">ZIGRA</span></div></div><b class="no">✕ Trocar a fonte</b></div>
<div><div class="tile"><img src="{L}zigra-horizontal-cor-fundo-claro.svg" style="width:300px;filter:drop-shadow(8px 8px 4px rgba(0,0,0,.5))"></div><b class="no">✕ Sombras e efeitos</b></div>
<div><div class="tile" style="background:url({P}ia-sandalia.jpg) center/cover"><img src="{L}zigra-horizontal-cor-fundo-claro.svg" style="width:300px"></div><b class="no">✕ Sobre imagem sem contraste</b></div>
<div><div class="tile"><img src="{L}zigra-horizontal-cor-fundo-claro.svg" style="width:300px"><span style="position:absolute;margin-top:110px;font:13px 'DM Sans'">Estúdio de Marketing Criativo</span></div><b class="no">✕ Traduzir ou trocar a assinatura</b></div></div>
<div style="position:absolute;left:64px;bottom:56px" class="sm muted">Também proibido: usar os arquivos raster antigos gerados por IA (<code>07-ASSETS/arquivos-originais/ZIGRA - LOGO</code>), redesenhar o símbolo, gerar o logotipo por IA dentro de imagens.</div>''')

colors = [("Carvão", "#171717", "23 23 23", "72 66 65 80", "Base, contraste, sofisticação", "35%", "#F5F2EB"),
          ("Off-white", "#F5F2EB", "245 242 235", "3 4 7 0", "Respiro, fundos editoriais", "30%", "#171717"),
          ("Lime", "#B7F34A", "183 243 74", "32 0 82 0", "Movimento, destaque, CTA", "15%", "#171717"),
          ("Roxo elétrico", "#6655F5", "102 85 245", "72 71 0 0", "Tecnologia, IA, LAB", "10%", "#F5F2EB"),
          ("Coral", "#FF705D", "255 112 93", "0 68 63 0", "Venda, calor, campanhas", "10%", "#171717")]
cards = "".join(f'<div style="flex:{c[5][:-1]};background:{c[1]};color:{c[6]};padding:22px;display:flex;flex-direction:column;justify-content:space-between;{"border:1px solid #ccc;" if c[0]=="Off-white" else ""}"><div class="h3">{c[0]}</div><div class="sm">HEX {c[1]}<br>RGB {c[2]}<br>CMYK ≈ {c[3]}<br><br>{c[4]}<br><b>~{c[5]}</b></div></div>' for c in colors)
add("", "08 Paleta", f'''
<div class="h1" style="position:absolute;left:64px;top:120px">Paleta cromática</div>
<div style="position:absolute;left:64px;right:64px;top:220px;height:480px;display:flex">{cards}</div>
<div style="position:absolute;left:64px;bottom:56px;width:1470px" class="sm muted">Proporção de referência para o conjunto da comunicação. Em cada peça: no máximo 2–3 cores, sempre com 1 neutra dominante. CMYK é aproximado: valide com prova de impressão antes de imprimir (Pantone sugerido em <code>zigra-tokens.json</code>).</div>''')

add("", "09 Contraste", '''
<div class="h1" style="position:absolute;left:64px;top:120px">Combinações e contraste (WCAG 2.1)</div>
<div class="g5" style="position:absolute;left:64px;right:64px;top:220px">
<div class="cb" style="background:#171717;color:#F5F2EB">Aa Off-white<small>16,0:1 · AAA</small></div>
<div class="cb" style="background:#171717;color:#B7F34A">Aa Lime<small>13,6:1 · AAA</small></div>
<div class="cb" style="background:#171717;color:#FF705D">Aa Coral<small>6,6:1 · AA</small></div>
<div class="cb" style="background:#B7F34A;color:#171717">Aa Carvão<small>13,6:1 · AAA</small></div>
<div class="cb" style="background:#FF705D;color:#171717">Aa Carvão<small>6,6:1 · AA</small></div>
<div class="cb" style="background:#6655F5;color:#F5F2EB">Aa Off-white<small>4,49:1 · só ≥ 24 px / 48 px no feed</small></div>
<div class="cb" style="background:#F5F2EB;color:#6655F5;border:1px solid #ccc">Aa Roxo<small>4,49:1 · só títulos</small></div>
<div class="cb x" style="background:#FF705D;color:#F5F2EB">Aa Off-white<small>2,4:1 · NÃO USAR</small></div>
<div class="cb x" style="background:#B7F34A;color:#F5F2EB">Aa Off-white<small>1,2:1 · NÃO USAR</small></div>
<div class="cb x" style="background:#6655F5;color:#FF705D">Aa Coral<small>1,9:1 · NÃO USAR</small></div></div>
<div style="position:absolute;left:64px;bottom:56px;width:1470px" class="sm muted"><b>Correção em relação ao v1:</b> o manual anterior indicava texto Off-white sobre Roxo de forma geral. O contraste calculado (4,49:1) fica abaixo do mínimo AA para texto corrido. Sobre Roxo, use apenas títulos grandes. Matriz completa: <code>02-BRANDING/paleta/contrastes.md</code>.</div>''')

add("", "10 Tipografia", '''
<div style="position:absolute;left:64px;top:120px;width:720px">
<div class="kick c-coral">Display · títulos</div><div style="font:700 180px/0.9 'Space Grotesk';letter-spacing:-.05em">Aa</div>
<div class="h3">Space Grotesk</div><p class="sm muted">Regular 400 · Medium 500 · SemiBold 600 · Bold 700</p>
<div style="font:500 28px 'Space Grotesk';margin-top:14px">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br>abcdefghijklmnopqrstuvwxyz 0123456789 ↗ →</div></div>
<div style="position:absolute;left:820px;top:120px;width:716px">
<div class="kick c-coral">Texto · interface</div><div style="font:400 180px/0.9 'DM Sans'">Aa</div>
<div class="h3">DM Sans</div><p class="sm muted">Regular 400 · Medium 500 · SemiBold 600 · Bold 700</p>
<div style="font:400 24px 'DM Sans';margin-top:14px">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br>abcdefghijklmnopqrstuvwxyz 0123456789 ãçéõ</div></div>
<table class="tb light" style="position:absolute;left:64px;right:64px;bottom:56px;width:1472px">
<tr><th>Nível</th><th>Fonte</th><th>Web</th><th>Feed 1080</th><th>Entrelinha</th><th>Tracking</th></tr>
<tr><td>Display</td><td>Space Grotesk Bold</td><td>96–160</td><td>96–120</td><td>0,88–0,95</td><td>−5%</td></tr>
<tr><td>H1 / H2</td><td>Space Grotesk Bold</td><td>56 / 32</td><td>64–72</td><td>1,05 / 1,15</td><td>−4% / −2%</td></tr>
<tr><td>Kicker</td><td>DM Sans Bold caixa-alta</td><td>13</td><td>24–26</td><td>1,2</td><td>+14%</td></tr>
<tr><td>Corpo</td><td>DM Sans Regular</td><td>16/24</td><td>32–36</td><td>1,3–1,5</td><td>0</td></tr></table>''')

add("", "11 Elementos gráficos", f'''
<div class="h1" style="position:absolute;left:64px;top:120px">Elementos gráficos proprietários</div>
<div class="g4" style="position:absolute;left:64px;right:64px;top:210px">
<div><img src="{E}barra-diagonal-lime-sobre-carvao.svg" class="el"><b>Barra diagonal</b><br><span class="sm muted">A linha que saiu da linha. −15°, espessura = 1/20 da largura, sangra em uma borda. Máx. 1 por peça.</span></div>
<div><img src="{E}grid-editorial-feed-claro.svg" class="el"><b>Grid e marcas de corte</b><br><span class="sm muted">Estrutura visível do editorial. Linhas de 1 px a 15–35% de opacidade.</span></div>
<div><img src="{E}padrao-zigue-zague-carvao-lime.svg" class="el"><b>Padrão zigue-zague</b><br><span class="sm muted">Deriva do símbolo. Só em LAB, aberturas de vídeo e capas especiais.</span></div>
<div><div class="el" style="background:#F5F2EB;border:1px solid #ddd;display:flex;flex-direction:column;justify-content:space-between;padding:20px;font:15px 'DM Sans'"><span><b>ZIGRA</b> / NOTE</span><span style="align-self:flex-end">01/06 →</span></div><b>Rótulo e paginação</b><br><span class="sm muted">Identificam a frente (topo esquerdo) e convidam a arrastar (base direita).</span></div></div>
<div style="position:absolute;left:64px;bottom:56px" class="sm muted">Textura de grão (<code>textura-grao-4pct.png</code>): no máximo 4% de opacidade, nunca sobre texto pequeno. Nenhum outro grafismo foi criado: o sistema não precisa de enfeites sem função.</div>''')

add("", "12 Grid e composição", f'''
<div class="h1" style="position:absolute;left:64px;top:120px">Grid e composição</div>
<div style="position:absolute;left:64px;top:210px;display:flex;gap:30px">
<div style="width:300px;height:375px;position:relative;background:#fff;border:1px solid #ccc">
<div style="position:absolute;inset:22px;border:1px dashed #FF705D"></div>
<div style="position:absolute;left:22px;right:22px;top:22px;height:22px;background:rgba(102,85,245,.18)"></div>
<div style="position:absolute;left:22px;right:22px;bottom:22px;height:22px;background:rgba(102,85,245,.18)"></div>
<div style="position:absolute;left:22px;top:140px;font:700 30px/1 'Space Grotesk'">Título<br>até 8<br>palavras</div></div>
<div style="width:211px;height:375px;position:relative;background:#fff;border:1px solid #ccc">
<div style="position:absolute;left:0;right:0;top:0;height:49px;background:rgba(255,112,93,.25)"></div>
<div style="position:absolute;left:0;right:0;bottom:0;height:66px;background:rgba(255,112,93,.25)"></div>
<div style="position:absolute;left:16px;right:16px;top:56px;bottom:72px;border:1px dashed #6655F5"></div></div></div>
<div style="position:absolute;left:640px;top:210px;width:896px" class="p">
<p><b>Feed 1080×1350:</b> margem de 80 px · 6 colunas · gutter 24 px · faixa superior (rótulo/logo) e inferior (rodapé + paginação).</p>
<p><b>Stories/Reels 1080×1920:</b> margem lateral 80 px · <b>250 px no topo e 340 px na base</b> livres de texto · capa de Reels com título entre y=285 e y=1635 (recorte 4:5 do feed).</p>
<p><b>Apresentações 16:9:</b> margem de 0,6" · logotipo horizontal no topo esquerdo · rótulo + número no topo direito.</p>
<p><b>Regra de composição:</b> alinhar à esquerda; um único gesto de deslocamento por peça (barra, recorte ou escala); neutro dominante.</p></div>''')

add("dark", "13 Linguagens e fotografia", f'''
<div class="h1" style="position:absolute;left:64px;top:120px">Três linguagens. Uma assinatura.</div>
<div class="g3" style="position:absolute;left:64px;right:64px;top:210px">
<div><div class="ph" style="background-image:url({P}ia-boutique-recorte.jpg)"></div><div class="h3 c-lime">A · Fashion Editorial</div><p class="sm">Posicionamento, coleção, portfólio. Luz dura lateral, sombra marcada, recorte, textura em close. Off-white + Carvão; Lime só em detalhe.</p></div>
<div><div class="ph" style="background-image:url({P}ia-sandalia.jpg)"></div><div class="h3" style="color:#FF705D">B · Creative Commercial</div><p class="sm">Anúncios e promoções. Produto fiel e protagonista, fundo de cor chapada, sombra limpa. Coral ou Lime + Carvão; preço e CTA legíveis.</p></div>
<div><div class="ph" style="background-image:url({P}ia-editorial.jpg)"></div><div class="h3" style="color:#8f84ff">C · Digital Experimental</div><p class="sm">LAB, IA, institucional. Formas 3D, colagem, tipografia cinética. Roxo + Lime sobre Carvão.</p></div></div>
<div style="position:absolute;left:64px;bottom:50px;width:1470px" class="sm muted">Fotografia — sempre: atitude, textura visível, luz com direção, arquitetura e volumes de cor como objetos de cena. Nunca: banco de imagem genérico, filtros vintage, cor de produto alterada. Imagens acima: conceituais, geradas por IA.</div>''')

add("", "14 IA", '''
<div class="disp" style="position:absolute;left:64px;top:120px;font-size:84px;width:820px">IA produz possibilidades. Direção criativa transforma em campanhas.</div>
<div style="position:absolute;left:940px;top:130px;width:596px" class="p">
<div class="kick c-coral">Fluxo em 7 etapas · ferramenta oficial: Nano Banana (Google)</div>
<ol style="padding-left:22px;line-height:1.7"><li>Objetivo e canal</li><li>Conceito e referências</li><li>Prompt e direção (luz, enquadramento)</li><li>Alternativas de imagem/vídeo</li><li>Seleção e pós-produção</li><li><b>Validação de fidelidade</b></li><li>Adaptação 4:5 · 9:16 · 16:9</li></ol>
<div class="kick c-coral" style="margin-top:18px">Aprovação obrigatória</div>
<p class="sm">☐ Produto real preservado (cor, textura, caimento, proporção, estampa)<br>☐ <b>Nenhum texto gerado pela IA</b>: a tipografia entra no template<br>☐ Sem mãos/objetos deformados · luz coerente<br>☐ Dentro de uma linguagem e da paleta<br>☐ Identificada como "imagem conceitual gerada por IA" quando não for trabalho real</p></div>
<div style="position:absolute;left:64px;bottom:60px;width:820px" class="warn">Lição da auditoria: peças antigas geradas com texto pela IA tinham erros ("ENFRAQUÊCEM", "INSTÃGRAM", "DEIAS EM ERIÊNCIAS"). Por isso, elas não podem ser publicadas.</div>''')

fr = [("THINKS", "Estratégia e ideias", "Carvão + Off-white", "#171717", "#F5F2EB"), ("CREATES", "Criatividade e produção", "Coral + Carvão", "#FF705D", "#171717"),
      ("LAB", "Tecnologia e experimentação", "Roxo + Lime sobre Carvão", "#6655F5", "#F5F2EB"), ("CASES", "Projetos e resultados", "Lime + Carvão", "#B7F34A", "#171717"),
      ("NOTE", "Insights e referências", "Off-white + borda + Coral", "#F5F2EB", "#171717")]
frc = "".join(f'<div style="background:{b};color:{c};height:330px;padding:24px;{"border:2px solid #171717;" if a=="NOTE" else ""}display:flex;flex-direction:column;justify-content:space-between"><div class="h3">{a}</div><div class="sm">{d}<br><b>{e}</b></div></div>' for a, d, e, b, c in fr)
add("", "15 Frentes editoriais", f'''
<div class="h1" style="position:absolute;left:64px;top:120px">Cinco frentes, um estúdio</div>
<div class="g5" style="position:absolute;left:64px;right:64px;top:220px">{frc}</div>
<div style="position:absolute;left:64px;right:64px;bottom:56px" class="sm muted">Nomes oficiais no singular: <b>THINKS · CREATES · LAB · CASES · NOTE</b> (corrige "NOTES" e "LABS" encontrados nos arquivos v1). As frentes organizam o <b>conteúdo</b>; não são etapas do método de trabalho (Entender → Criar → Ativar → Evoluir).</div>''')

add("lime", "16 Linguagem verbal", '''
<div class="h1" style="position:absolute;left:64px;top:120px">Como a ZIGRA escreve</div>
<div class="g3" style="position:absolute;left:64px;right:64px;top:220px" >
<div class="rule dk"><div class="kick">Títulos</div><p class="p">Curtos, com inversão de expectativa.<br><b>"Estar presente não é se destacar."</b></p></div>
<div class="rule dk"><div class="kick">Legendas</div><p class="p">Gancho → ideia → exemplo de moda → 1 CTA.<br><b>"Salve para revisar sua bio hoje."</b></p></div>
<div class="rule dk"><div class="kick">CTA</div><p class="p">Um por peça, verbo na frente.<br><b>"Vamos colocar sua marca em movimento?"</b></p></div></div>
<table class="tb light" style="position:absolute;left:64px;right:64px;bottom:60px;width:1472px">
<tr><th>Em vez de</th><th>Escreva</th></tr>
<tr><td>Alavancamos seus resultados com soluções 360°.</td><td>Organizamos sua comunicação para a cliente entender por que escolher você.</td></tr>
<tr><td>Garantimos mais vendas.</td><td>Criamos o caminho; medimos e ajustamos todo mês.</td></tr>
<tr><td>Engajamento explosivo!</td><td>Conteúdo que a sua cliente salva e compartilha.</td></tr></table>''')

add("", "17 Aplicações — redes", f'''
<div class="h1" style="position:absolute;left:64px;top:120px">Aplicações corretas: redes sociais</div>
<div style="position:absolute;left:64px;right:64px;top:210px;display:flex;gap:14px">
{''.join(f'<img src="{T}feed-{i:02d}.png" style="width:196px;border:1px solid #ddd">' for i in (1,2,4,5,6,7,11))}</div>
<div style="position:absolute;left:64px;right:64px;top:480px;display:flex;gap:14px">
{''.join(f'<img src="{T}stories-{i}.png" style="width:150px;border:1px solid #ddd">' for i in (1,3,4,5,6,7))}</div>
<div style="position:absolute;left:1060px;top:500px;width:476px" class="sm muted">Modelos editáveis em <code>03-CONTENT/templates/</code> (PPTX). Avatar: símbolo sobre Carvão (<code>logotipos/avatar/</code>). Destaques: capas Carvão com nome da frente em Lime.</div>''')

add("", "18 Aplicações — comercial", f'''
<div class="h1" style="position:absolute;left:64px;top:120px">Aplicações: comercial e institucional</div>
<div style="position:absolute;left:64px;top:210px;width:460px">
<div style="width:460px;height:290px;background:#171717;color:#F5F2EB;padding:28px;position:relative;overflow:hidden">
<img src="{L}zigra-horizontal-cor-fundo-escuro.svg" style="height:46px"><div style="position:absolute;right:-30px;top:120px;width:300px;height:16px;background:#B7F34A;transform:rotate(-15deg)"></div>
<div style="position:absolute;left:28px;bottom:26px;font:13px 'DM Sans'"><b>[Nome Sobrenome]</b><br>Direção criativa<br>(62) 99553-1398 · @zigramarketing</div></div>
<p class="sm muted" style="margin-top:10px">Cartão 85×55 mm · frente Carvão</p></div>
<div style="position:absolute;left:560px;top:210px;width:460px;height:290px;background:#fff;border:1px solid #ddd;padding:24px;font:14px 'DM Sans'">
<div style="display:flex;gap:16px;align-items:center;border-left:4px solid #B7F34A;padding-left:14px"><img src="{L}zigra-simbolo-cor-fundo-claro.svg" style="width:70px"><div><b>[Nome Sobrenome]</b><br>Direção criativa · ZIGRA Studio<br><span style="color:#77766F">(62) 99553-1398 · @zigramarketing · zigra-vert.vercel.app</span><br><b>Marcas em movimento.</b></div></div>
<p class="sm muted" style="margin-top:30px">Assinatura de e-mail (HTML pronto em <code>05-CANAIS/email/</code>)</p></div>
<div style="position:absolute;left:1060px;top:210px;width:476px"><img src="file://{R}/04-COMERCIAL/portfolio/previews/pagina-01.jpg" style="width:476px"><p class="sm muted" style="margin-top:8px">Apresentações e propostas: fundo Carvão, destaque Lime, layout 16:9.</p></div>
<div style="position:absolute;left:64px;bottom:60px;width:1470px" class="p">Propostas comerciais: minimalistas e objetivas (Off-white, Carvão, 1 destaque). Relatórios: visual limpo, gráficos com a paleta e Carvão como cor de série principal. Vídeo: abertura com entrada diagonal da barra, cortes secos, encerramento com o logotipo vertical sobre Carvão.</div>''')

add("dark", "19 Checklist e governança", '''
<div class="h1" style="position:absolute;left:64px;top:120px">Teste dos 5 segundos</div>
<div style="position:absolute;left:64px;top:210px;width:700px" class="p">Cubra o logotipo. A peça ainda parece ZIGRA?<br><br>
☐ Só Space Grotesk + DM Sans<br>☐ Neutro dominante + até 2 cores de destaque<br>☐ Grid visível e <b>um</b> gesto de deslocamento<br>☐ Rótulo da frente presente<br>☐ Frase que vira a expectativa ou informação útil<br>☐ Ortografia revisada · contraste AA<br>☐ IA identificada e produto preservado<br>☐ Uma única chamada para ação</div>
<div style="position:absolute;left:840px;top:210px;width:696px" class="p">
<div class="kick c-lime">Governança</div>
<p>Toda peça nova de um fornecedor passa pelo checklist antes de publicar. Mudanças no símbolo, na paleta ou nas fontes exigem nova versão deste manual.</p>
<div class="kick c-lime" style="margin-top:20px">Pendências de validação</div>
<p class="sm">D-01 símbolo e wordmark: <b>aprovados</b>. Contatos oficiais: WhatsApp (62) 99553-1398 · Instagram @zigramarketing · site zigra-vert.vercel.app. Pendente: e-mail profissional · Pantone/CMYK a validar em prova de impressão.</p>
<div class="kick c-lime" style="margin-top:20px">Versão</div><p class="sm">v2.1 · dezembro de 2026 · logo aprovado · substitui o manual v1.</p></div>''')

css = open(os.path.join(os.path.dirname(__file__), "manual.css")).read()
html = f'<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>ZIGRA — Manual de identidade v2</title><style>{css}</style></head><body>{"".join(pages)}</body></html>'
os.makedirs(R + "/02-BRANDING/manual/_src", exist_ok=True)
open(R + "/02-BRANDING/manual/_src/manual.html", "w").write(html)
print(n, "páginas")
