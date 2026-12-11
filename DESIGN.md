# Identidade visual — Painel (agnóstico)

Plano de design (skill frontend-design, 2 passes). Público: o dono de
qualquer empresa que usa a pesquisa — o painel não sabe qual é o
tenant nem qual é a pesquisa. O trabalho dele é responder "o que
dizem sobre a minha empresa?" e deixar ler o que responderam.

## Regra de ouro: nada hardcoded

- **Nenhum texto de público:** nunca "pacientes", "alunos",
  "clientes" ou qualquer nome de público. O termo genérico para quem
  respondeu é **"Respondente"**; no resto, só "respostas".
- **Nenhum texto de pesquisa específica:** título, pergunta, escala,
  zonas, rótulos, score e resumo vêm do payload que o n8n devolve
  para a Company da sessão. O painel só renderiza.
- **Nenhuma cor de empresa:** a paleta padrão é neutra. O tema da
  Company vem do backend e é aplicado como variáveis CSS. Os tons
  good/mid/bad são semânticos (dos dados), não de marca.

## Conceito: a escala

A escala da pesquisa é o objeto físico do painel: uma régua dividida
em zonas. Ela aparece viva no dashboard, com um marcador na nota
média e uma barra empilhada de distribuição. É o único elemento
memorável; todo o resto é disciplinado e silencioso. Nada de grade
de cards idênticos: um painel-herói escuro com o score gigante, e
abaixo um livro-razão de respostas.

## Paleta padrão (neutra, 6 hex nomeados)

| Nome | Hex | Papel |
|---|---|---|
| Tinta | `#1F2937` | texto e superfícies escuras |
| Papel | `#F8F8F6` | fundo da página |
| Superfície | `#FFFFFF` | fundo dos formulários e cards |
| Acento | `#334155` | botões e foco (neutro) |
| Cinza | `#6B7280` | texto secundário |
| Linha | `#E5E7EB` | divisórias |

Tons semânticos dos dados (não mudam por tenant): bom `#1F7A64`,
médio `#9A6B14`, ruim `#B23A26`, com fundos suaves e textos escuros
correspondentes. O backend pode devolver outro tema por Company.

## Tipografia

- **Fraunces** (display, com optical sizing): nome da empresa, número
  do score, título do login. É ela que carrega a personalidade.
- **Inter** (texto/UI): rótulos, tabela, botões, comentários.
- Escala: score 88px Fraunces 600; h1 32px Fraunces 600; corpo 16px
  Inter; notas da tabela em selos, não em mono.

## Layout

Alinhamento sempre à esquerda. Login em duas metades (escuro com o
título à esquerda, formulário no claro à direita; empilha no mobile).
Dashboard: herói escuro com score + resumo em linguagem simples +
escala com marcador na média + barra de distribuição; abaixo, as
respostas como livro-razão, sem card por linha.

## O que foi revisado contra o brief

- Nada de fundo creme + terracota.
- Nada de preto + verde ácido.
- Nada de kit de cards SaaS: os KPIs viraram um herói + uma barra
  de distribuição; a tabela virou livro-razão.
- Nada de eyebrow em caixa alta, rótulos mono, setas em botões ou
  "palavra — fragmento". Rótulos em sentence case, texto simples.
- Nada de nome de público nem de pesquisa específica no front: tudo
  vem do backend.

## Acessibilidade

Foco de teclado visível (contorno 3px em Acento), contraste de texto
≥ 4,5:1 nas cores de texto, `prefers-reduced-motion` respeitado (a
barra de distribuição cresce uma vez só no carregamento), responsivo
até 360px (escala e tabela com rolagem horizontal contida).
