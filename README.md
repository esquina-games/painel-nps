# Painel — Esquina

Painel do cliente para ver as respostas da pesquisa da empresa dele.
SPA estático em Refine (React + TypeScript), sem backend próprio.
Agnóstico: não é fixo em uma pesquisa nem em um tenant — tudo o que
ele exibe (título, pergunta, escala, zonas, rótulos, score, resumo e
tema) vem do payload que o n8n devolve para a Company da sessão.
Na UI não há nome de público: o termo genérico é "Respondente".

## Arquitetura

```
Refine (navegador) → webhooks n8n → Gemini (dentro do n8n) → Twenty
```

- O painel **NUNCA** chama Gemini nem Twenty direto. Ele só chama os
  endpoints n8n abaixo; o n8n usa o Gemini onde precisa (ex.: análise de
  comentário) e integra com o Twenty ao final.
- Cada formulário pertence a uma Company (tenant) no Twenty. O painel
  só mostra os dados da Company da sessão — o isolamento é feito no n8n.
- O login com Google usa Google Identity Services (GIS): o botão do
  Google devolve um `id_token`, que o n8n valida (tokeninfo + `aud` do
  client ID Esquina) e troca por um token de sessão.

## Endpoints n8n

Base: `https://n8n.esquinaco.com.br/webhook/nps-painel`

| Método | Endpoint | Uso |
|---|---|---|
| POST | `/auth-magic` | body `{ email }` → envia o link mágico por e-mail |
| GET | `/auth-google?token=<id_token>` | valida o id_token Google → emite o token de sessão |
| GET | `/dados` | header `Authorization: Bearer <sessionToken>` → `{ companyName, survey: { title, question, scaleMin, scaleMax, zones, score, summary }, theme, media, total, counts, respostas: [{ respondentName, nota, data, comentario }] }` |

## Identidade visual

Ver `DESIGN.md`: painel agnóstico, paleta padrão neutra (Tinta
`#1F2937`, Papel `#F8F8F6`, Acento `#334155`); o tema da Company vem
do backend. Fraunces (display) + Inter (texto). Login em duas
metades, dashboard com herói escuro + escala com marcador na média +
barra de distribuição empilhada (sem grade de cards de KPI).

## Login

- **Link mágico:** informe o e-mail, receba o link e abra-o. O link traz
  `?token=<sessionToken>`; o painel guarda o token em `localStorage`
  (`nps_session_token`) e o envia como Bearer em `/dados`.
- **Google:** o botão do Google (GIS) devolve um `id_token`; o painel
  chama `/auth-google?token=<id_token>` e guarda o `sessionToken`
  devolvido. Requer que `https://painel-nps.esquinaco.com.br` esteja
  como "Authorized JavaScript origin" no client OAuth do Google
  ("Esquina - Access + Agenda").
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
