# Identidade visual — Painel NPS

Plano de design (skill frontend-design, 2 passes). Público: o dono da
clínica, que abre o painel para saber, num relance, como os pacientes se
sentem. O trabalho do painel é responder "meus pacientes me recomendam?"
e deixar ler o que eles disseram.

## Conceito: a régua do sorriso

A escala 0–10 do NPS é o objeto físico do painel: uma régua dividida em
três zonas (0–6, 7–8, 9–10). Ela aparece quieta no login, como marca, e
viva no dashboard, com um marcador na nota média e uma barra empilhada de
distribuição. É o único elemento memorável; todo o resto é disciplinado
e silencioso. Nada de grade de cards idênticos: um painel-herói verde
escuro com o score gigante, e abaixo um livro-razão de respostas.

## Paleta (6 hex nomeados)

| Nome | Hex | Papel |
|---|---|---|
| Pinho | `#14312B` | tinta e superfícies escuras (o verde da clínica, não um preto genérico) |
| Papel | `#FCFDFC` | fundo das superfícies claras |
| Menta | `#E9F2ED` | fundo da página — papel esverdeado, não creme |
| Sorriso | `#1F7A64` | acento e foco — o verde do promotor |
| Âmbar | `#9A6B14` | neutros (escuro o bastante para texto sobre branco) |
| Coral | `#B23A26` | detratores (tijolo, não terracota de template) |

Tons de apoio derivados: `#DDEFE7` (fundo do selo promotor),
`#F6EBCF` (selo neutro), `#F7DDD6` (selo detrator), `#5B6B64` (texto
secundário), `#D8E2DC` (linhas).

## Tipografia

- **Fraunces** (display, com optical sizing): nome da clínica, número
  do score, título do login. É ela que carrega a personalidade.
- **Inter** (texto/UI): rótulos, tabela, botões, comentários.
- Escala: score 72px Fraunces 600; h1 32px Fraunces 600; corpo 16px
  Inter; notas da tabela em selos, não em mono.

## Layout

Alinhamento sempre à esquerda. Login em duas metades (verde escuro com
a régua à esquerda, formulário no papel à direita; empilha no mobile).
Dashboard: herói verde com score + frase em linguagem simples +
régua com marcador na média + barra de distribuição; abaixo, as
respostas como livro-razão, sem card por linha.

```
LOGIN (desktop)
┌──────────────────────────────┬──────────────────────────────┐
│ PINHO                        │ PAPEL                        │
│                              │                              │
│  O que seus pacientes        │  Entrar no painel            │
│  dizem de você.              │                              │
│                              │  [e-mail____________]        │
│  ┣━━━ 0–6 ━━┫━ 7–8 ┫━━ 9–10 ┃  [Enviar link mágico]        │
│  detratores  neutros promot. │  ou                          │
│                              │  [Entrar com Google]         │
└──────────────────────────────┴──────────────────────────────┘

DASHBOARD
┌──────────────────────────────────────────────────────────────┐
│ Nome da Clínica                                              │
│ Respostas da pesquisa de satisfação                          │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ PINHO  72  Seus pacientes recomendam você.               │ │
│ │        ┣━━━ 0–6 ━━┫━ 7–8 ┫━━ 9–10 ┃  ▲ média 8,4          │ │
│ │        ▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░  12 promotores · 4 neutros · 2  │ │
│ └──────────────────────────────────────────────────────────┘ │
│ Respostas                                                    │
│ ─────────────────────────────────────────────────────────── │
│  Maria Silva    [9 Promotor]   10 dez 2026                  │
│  Atendimento impecável, voltarei com certeza.                │
└──────────────────────────────────────────────────────────────┘
```

## O que foi revisado contra o brief

- Nada de fundo creme + terracota (o fundo é menta, o acento é verde).
- Nada de preto + verde ácido (o escuro é pinho, o verde é contido).
- Nada de kit de cards SaaS: os 5 KPIs viraram um herói + uma barra
  de distribuição; a tabela virou livro-razão.
- Nada de eyebrow em caixa alta, rótulos mono, setas em botões ou
  "palavra — fragmento". Rótulos em sentence case, texto simples.

## Acessibilidade

Foco de teclado visível (contorno 3px em Sorriso), contraste de texto
≥ 4,5:1 nas cores de texto, `prefers-reduced-motion` respeitado (a
barra de distribuição cresce uma vez só no carregamento), responsivo
até 360px (régua e tabela com rolagem horizontal contida).
