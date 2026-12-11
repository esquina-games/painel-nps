// Painel NPS — Refine (SPA estático)
// Arquitetura: o painel NUNCA chama Gemini nem Twenty direto.
// Ele só chama os webhooks n8n abaixo; o n8n usa o Gemini onde
// precisa (ex.: análise de comentário) e integra com o Twenty ao final.
export const API_BASE = "https://n8n.esquinaco.com.br/webhook/nps-painel";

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

export interface NpsResposta {
  personName: string;
  nota: number;
  data: string;
  comentario: string;
}

export interface NpsDados {
  companyName: string;
  media: number;
  total: number;
  promotores: number;
  neutros: number;
  detratores: number;
  respostas: NpsResposta[];
}
