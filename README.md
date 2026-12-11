# Painel NPS — Esquina

Painel do cliente para ver as respostas NPS dele (piloto: clínica da Thaís).
SPA estático em Refine (React + TypeScript), sem backend próprio.

## Arquitetura

```
Refine (navegador) → webhooks n8n → Gemini (dentro do n8n) → Twenty
```

- O painel **NUNCA** chama Gemini nem Twenty direto. Ele só chama os
  endpoints n8n abaixo; o n8n usa o Gemini onde precisa (ex.: análise de
  comentário) e integra com o Twenty ao final.
- Cada formulário NPS pertence a uma Company (tenant) no Twenty. O painel
  só mostra os dados da Company da sessão — o isolamento é feito no n8n.

## Endpoints n8n

Base: `https://n8n.esquinaco.com.br/webhook/nps-painel`

| Método | Endpoint | Uso |
|---|---|---|
| POST | `/auth-magic` | body `{ email }` → envia o link mágico por e-mail |
| GET | `/auth-google` | fluxo Google OAuth → emite o token de sessão |
| GET | `/dados` | header `Authorization: Bearer <sessionToken>` → `{ companyName, media, total, promotores, neutros, detratores, respostas: [{ personName, nota, data, comentario }] }` |

## Identidade visual

Ver `DESIGN.md`: conceito "a régua do sorriso" — Pinho `#14312B`, Menta
`#E9F2ED`, Sorriso `#1F7A64`, Âmbar `#9A6B14`, Coral `#B23A26`;
Fraunces (display) + Inter (texto). Login em duas metades, dashboard com
herói verde + régua 0–10 com marcador na média + barra de distribuição
empilhada (sem grade de cards de KPI).

## Login

- **Link mágico:** informe o e-mail, receba o link e abra-o. O link traz
  `?token=<sessionToken>`; o painel guarda o token em `localStorage`
  (`nps_session_token`) e o envia como Bearer em `/dados`.
- **Google:** o botão "Entrar com Google" vai para `/auth-google`; o
  callback devolve o painel com o token na URL, mesmo fluxo acima.
- **401** do n8n (sessão inválida/expirada) limpa o token e volta ao login.

## Desenvolvimento

```bash
npm install
npm run dev     # dev
npm run build   # build de produção (dist/)
```

## Deploy (Coolify, VPS n8n-vps)

App Docker no Coolify (projeto `automacoes`, servidor `localhost`):

- Build: multi-stage `Dockerfile` (Node 24 build → nginx serve estático).
- Domínio: `https://painel-nps.esquinaco.com.br` (proxy Traefik do Coolify,
  DNS CNAME para o túnel Cloudflare, como `n8n` e `coolify`).
- Deploy via API do Coolify (token em `~/.coolify-muse-token` na VPS).
