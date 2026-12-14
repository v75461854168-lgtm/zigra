# Site institucional: situação e correções

**Decisão (14/12/2026):** o site publicado em **https://zigra-vert.vercel.app/** está pronto e **será mantido**. Nenhum deploy foi feito por este projeto.

| Pasta | O que é | Uso |
|---|---|---|
| `site-atual-original/` | Código do site como estava no repositório | Preservado, intocado |
| `site-atual-contatos/` | **Original + contatos oficiais**. Só 3 linhas mudam (ver abaixo) | Usar **somente se** o site publicado ainda tiver o número fictício |
| `site-v2/` | Proposta de revisão (nomes de serviço, Diagnóstico, favicon) + contatos | Opcional, apenas como referência. Não substitui o site atual |

## 1. Verificação necessária (você, 2 minutos)

O código do repositório tem o WhatsApp fictício `5500000000000` e os links de Instagram e LinkedIn vazios (`href="#"`). Não consegui abrir o site publicado (a rede desta sessão bloqueia o endereço), então **não sei se a versão publicada já foi corrigida**.

Teste no site publicado:
1. Preencha o formulário de contato e envie: deve abrir o WhatsApp **(62) 99553-1398**.
2. No rodapé, clique em "Instagram ↗": deve abrir **@zigramarketing**.

Se os dois funcionarem, **não há nada a fazer**. Se não, publique `site-atual-contatos/index.html` no lugar do atual.

## 2. O que muda em `site-atual-contatos/` (diferença mínima)

| Linha | Antes | Depois |
|---|---|---|
| 393 (rodapé) | Instagram `href="#"` · LinkedIn `href="#"` | Instagram → `instagram.com/zigramarketing` · LinkedIn trocado por **WhatsApp ↗** (`wa.me/5562995531398`), porque não há perfil de LinkedIn definido |
| 413 (aviso do formulário) | "Demonstração: configure o número…" | "Ao enviar, você será direcionado ao WhatsApp da ZIGRA com a mensagem pronta. Nenhum dado é armazenado por esta página." |
| 459 (script) | `whatsappNumber = '5500000000000'` | `whatsappNumber = '5562995531398'` |

Todo o resto (textos, preços, imagens, layout) fica idêntico ao original.

## 3. Sugestões opcionais (não obrigatórias)

Ficam registradas para quando quiser revisar o site. Já estão aplicadas em `site-v2/`:
- Trocar o serviço "Growth & Intelligence" pelo **Diagnóstico de Vitrine Digital**, a oferta de entrada.
- Alinhar os nomes dos serviços com a apresentação comercial (C-07).
- Usar o favicon vetorial novo.
- Revisar os preços da seção `#planos` depois de D-02. A planilha revisada usa R$ 1.490 / 2.490 / 3.990.
- Trocar a foto do hero, que vem do Unsplash, por uma imagem própria gerada no Nano Banana.
