// Painel — Refine (SPA estático), agnóstico.
// O painel NÃO sabe que a pesquisa é NPS nem qual é o tenant: tudo o que
// ele exibe (título, pergunta, escala, zonas, rótulos, score, resumo e
// tema) vem do payload que o n8n devolve para a Company da sessão.
// Arquitetura: o painel NUNCA chama Gemini nem Twenty direto.
// Ele só chama os webhooks n8n abaixo; o n8n usa o Gemini onde
// precisa (ex.: análise de comentário) e integra com o Twenty ao final.
export const API_BASE = "https://n8n.esquinaco.com.br/webhook/nps-painel";

// Google OAuth client "Esquina - Access + Agenda" (o que já existe).
// É um client ID público (não é segredo); o GIS o usa para emitir o id_token.
export const GOOGLE_CLIENT_ID =
  "617894434700-bm9jsip6o372qovejoih983qunj7nvo2.apps.googleusercontent.com";

export const ENDPOINTS = {
  authMagic: `${API_BASE}/auth-magic`,
  authGoogle: `${API_BASE}/auth-google`,
  dados: `${API_BASE}/dados`,
} as const;

export const TOKEN_KEY = "nps_session_token";

export function getSessionToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setSessionToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearSessionToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

// Zona da escala (ex.: 0–6, 7–8, 9–10). Os rótulos e os limites vêm do
// backend; o painel só renderiza. `tone` é semântico (low/mid/high),
// não um nome de público.
export interface SurveyZone {
  key: string;
  label: string;
  from: number;
  to: number;
  tone: "low" | "mid" | "high";
}

export interface SurveyMeta {
  title: string;
  question: string;
  scaleMin: number;
  scaleMax: number;
  zones: SurveyZone[];
  score: { label: string; value: number; max: number };
  summary: string;
}

// Tema visual por tenant. Vem do backend; o painel aplica como variáveis
// CSS. O padrão (quando o backend não manda tema) é o da "régua do
// sorriso" (pinho/menta/sorriso), não um neutro genérico.
export interface PainelTheme {
  ink: string;
  paper: string;
  surface: string;
  muted: string;
  accent: string;
  accentDeep: string;
  accentSoft: string;
  line: string;
  good: string;
  mid: string;
  bad: string;
  goodSoft: string;
  midSoft: string;
  badSoft: string;
  goodText: string;
  midText: string;
  badText: string;
}

// "Respondente" é o termo genérico e neutro para quem respondeu —
// nunca o nome do público daquele tenant (paciente, aluno, cliente...).
export interface Resposta {
  respondentName: string;
  nota: number;
  data: string | null;
  comentario: string;
}

export interface PainelDados {
  companyName: string;
  survey: SurveyMeta;
  theme: PainelTheme;
  media: number | null;
  total: number;
  counts: Record<string, number>;
  respostas: Resposta[];
}
