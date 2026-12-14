# Guia de produção de imagens — Nano Banana

> **DECISÃO (14/12/2026):** as imagens da ZIGRA serão geradas com o **Nano Banana**, o modelo de imagem do Google Gemini, usado pelo app Gemini ou pelo Google AI Studio.
> **Regras que não mudam:** manual v2, pág. 16 "IA", e o checklist do conceito criativo. Este guia só traduz essas regras para a ferramenta.

## 1. Regra de ouro: imagem sem texto

O Nano Banana escreve melhor do que as ferramentas anteriores, mas as peças antigas do Gemini tinham erros como "ENFRAQUÊCEM" e "INSTÃGRAM".
- **Gere a imagem sem nenhum texto, logo ou marca d'água inventada.** Termine todo prompt com: `sem texto, sem letras, sem logotipos`.
- Títulos, rótulos, logo e paginação entram depois, nos templates (`03-CONTENT/templates/`), em Space Grotesk e DM Sans.

## 2. Estrutura de prompt ZIGRA (6 blocos)

```
[1 ASSUNTO]   o que aparece (produto, pessoa, cenário)
[2 LINGUAGEM] Editorial Fashion | Creative Commercial | Digital Experimental
[3 LUZ]       tipo e direção da luz
[4 CÂMERA]    enquadramento, lente, ângulo
[5 COR]       paleta dominante + 1 acento da marca
[6 FORMATO]   proporção (4:5 feed · 9:16 stories · 16:9 apresentação) + "sem texto, sem letras, sem logotipos"
```

Escreva em português ou em inglês, como funcionar melhor. Mantenha o mesmo modelo de prompt por campanha, para preservar a consistência.

## 3. Prompts-base por linguagem

> Prompts completos para cada modelo de postagem (feed, Stories, Reels, apresentação) e para a grade inicial: `PROMPTS_POR_POSTAGEM.md`.

**Editorial Fashion** (THINKS, institucional)
> Retrato editorial de moda, mulher brasileira de 30 anos vestindo [peça], fundo de estúdio off-white liso, luz natural lateral suave vinda da janela, sombras longas, enquadramento de meio corpo, lente 85 mm, tons neutros com um detalhe em verde-lima, textura de filme sutil, proporção 4:5, sem texto, sem letras, sem logotipos.

**Creative Commercial** (CREATES, campanhas)
> Still de produto: [sandália/bolsa/acessório] sobre bloco geométrico coral, fundo carvão, luz de estúdio dura com recorte, sombra diagonal marcada a 15 graus, vista em ângulo de três quartos, cores saturadas, nitidez alta, proporção 4:5, sem texto, sem letras, sem logotipos.

**Digital Experimental** (LAB)
> Composição experimental de moda: [peça] fragmentada em três camadas deslocadas horizontalmente, ecos em roxo-azulado e verde-lima, fundo carvão, iluminação de estúdio, estética de colagem digital limpa, proporção 4:5, sem texto, sem letras, sem logotipos.

Paleta para citar no prompt: carvão `#171717`, off-white `#F5F2EB`, lime `#B7F34A`, roxo `#6655F5`, coral `#FF705D`. A ferramenta interpreta os códigos de cor de forma aproximada, então confira o resultado.

## 4. Produto de cliente: editar, não inventar

O Nano Banana permite enviar fotos e pedir edições. Para trabalho de cliente:
1. **Envie a foto real do produto**, feita com celular e luz boa, e peça *só* a troca de fundo, cenário ou modelo: "mantenha o produto exatamente igual: cor, textura, estampa, costuras e proporção".
2. Para consistência numa série, envie as mesmas imagens de referência (produto + cenário aprovado) em cada geração.
3. Compare a imagem final com o produto real **lado a lado** antes de aprovar. Cor alterada = reprovada.
4. Nunca gere uma peça que o cliente não vende. A imagem precisa corresponder ao que a cliente recebe.

## 5. Checklist de aprovação (antes de qualquer publicação)

- [ ] Sem texto, letras ou logos gerados pela IA
- [ ] Produto fiel ao real (cor, textura, caimento, estampa, proporção)
- [ ] Mãos, dedos, rostos, acessórios e reflexos sem deformação
- [ ] Luz e sombras coerentes
- [ ] Dentro de uma das 3 linguagens e da paleta
- [ ] Legenda ou arte identifica "imagem gerada por IA" quando não for foto real (obrigatório em projetos conceituais)
- [ ] Cliente aprovou por escrito (projetos pagos)

## 6. Transparência e direitos

- As imagens geradas pelo Google levam uma marca d'água digital invisível (SynthID). Não tente removê-la. Dependendo de onde for gerada, a imagem pode ter também uma marca visível.
- Revise os termos de uso da sua conta e do plano em uso antes do uso comercial em peças de clientes.
- Não gere imagens imitando pessoas reais, marcas de terceiros ou trabalhos de fotógrafos identificáveis.
- As referências em `07-ASSETS/referencias/` são de terceiros: use-as para descrever estilo em palavras, **não** as envie como imagem de base para gerar peças publicáveis.

## 7. Organização dos arquivos

```
07-ASSETS/imagens-geradas/nano-banana/AAAA-MM/
  zigra_[frente]_[assunto]_v01.png      ← gerada
  zigra_[frente]_[assunto]_v01_prompt.txt  ← prompt usado (para repetir o estilo)
```
Guarde o prompt de cada imagem aprovada. Ele é o que garante consistência no mês seguinte.
