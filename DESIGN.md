# Identidade visual — Painel (régua do sorriso, restaurada)

Plano de design (skill frontend-design, 2 passes). Público: o dono de
qualquer empresa que usa a pesquisa — o painel não sabe qual é o
tenant nem qual é a pesquisa. O trabalho dele é responder "o que
dizem sobre a minha empresa?" e deixar ler o que responderam.

O layout é o anterior (commit `4823a4c`, conceito "a régua do
sorriso"), restaurado em 2026-12-11 a pedido do usuário, que achou o
redesign neutro pior. As correções funcionais do commit `f76864c`
foram mantidas: login Google via GIS, checagem de `aud`, dados
agnósticos vindos do backend e rótulos neutros.

## Regra de ouro: nada hardcoded

- **Nenhum texto de público:** nunca "pacientes", "alunos",
  "clientes" ou qualquer nome de público. O termo genérico para quem
  respondeu é **"Respondente"**; no resto, só "respostas".
- **Nenhum texto de pesquisa específica:** título, pergunta, escala,
  zonas, rótulos, score e resumo vêm do payload que o n8n devolve
  para a Company da sessão. O painel só renderiza.
- **Nenhuma cor de empresa no código:** o tema da Company vem do
  backend (endpoint /dados) e é aplicado como variáveis CSS. O tema
  padrão (e o da clínica) é a paleta pinho/menta/sorriso abaixo; o
  backend devolve outro tema por contexto (academia → verde-noite/
  lima). Os tons good/mid/bad são semânticos (dos dados), não de
  marca.

## Conceito: a régua do sorriso

A escala da pesquisa é o objeto físico do painel: uma régua dividida
em zonas. Ela aparece quieta no login, como marca (com a legenda de
zonas), e viva no dashboard, com um marcador na nota média e uma
barra empilhada de distribuição. É o único elemento memorável; todo
o resto é disciplinado e silencioso. Nada de grade de cards
idênticos: um painel-herói verde escuro com o score gigante, e
abaixo um livro-razão de respostas.

## Paleta padrão — "régua do sorriso" (6 hex nomeados)

| Nome | Hex | Papel |
|---|---|---|
| Pinho | `#14312B` | tinta e superfícies escuras |
| Papel | `#FCFDFC` | fundo das superfícies claras |
| Menta | `#E9F2ED` | fundo da página — papel esverdeado, não creme |
| Sorriso | `#1F7A64` | acento e foco — o verde do promotor |
| Âmbar | `#9A6B14` | neutros (escuro o bastante para texto sobre branco) |
| Coral | `#B23A26` | detratores (tijolo, não terracota de template) |

Tons de apoio derivados: `#DDEFE7` (fundo do selo promotor),
`#F6EBCF` (selo neutro), `#F7DDD6` (selo detrator), `#5B6B64` (texto
secundário), `#D8E2DC` (linhas), `#0F2620` (pinho fundo),
`#155C4B` (sorriso escuro).

O backend pode devolver outro tema por Company/contexto (ex.:
academia: tinta `#16241B`, papel `#E9EFE0`, acento lima `#84A516`).
Os tons semânticos good/mid/bad acompanham o tema da Company.

## Tipografia

- **Fraunces** (display, com optical sizing): nome da empresa, número
  do score, título do login. É ela que carrega a personalidade.
- **Inter** (texto/UI): rótulos, tabela, botões, comentários.
- Escala: score 88px Fraunces 600; h1 32px Fraunces 600; corpo 16px
  Inter; notas da tabela em selos, não em mono.

## Layout

Alinhamento sempre à esquerda. Login em duas metades (verde escuro
com a régua à esquerda, formulário no papel à direita; empilha no
mobile). Dashboard: herói verde com score + frase em linguagem
simples + régua com marcador na média + barra de distribuição;
abaixo, as respostas como livro-razão, sem card por linha.

## O que foi revisado contra o brief

- Nada de fundo creme + terracota (o fundo é menta, o acento é verde).
- Nada de preto + verde ácido (o escuro é pinho, o verde é contido).
- Nada de kit de cards SaaS: os KPIs viraram um herói + uma barra
  de distribuição; a tabela virou livro-razão.
- Nada de eyebrow em caixa alta, rótulos mono, setas em botões ou
  "palavra — fragmento". Rótulos em sentence case, texto simples.
- Nada de nome de público nem de pesquisa específica no front: tudo
  vem do backend.

## Acessibilidade

Foco de teclado visível (contorno 3px em Sorriso), contraste de texto
≥ 4,5:1 nas cores de texto, `prefers-reduced-motion` respeitado (a
barra de distribuição cresce uma vez só no carregamento), responsivo
até 360px (régua e tabela com rolagem horizontal contida).
