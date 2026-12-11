import type { AuthProvider } from "@refinedev/core";
import {
  ENDPOINTS,
  clearSessionToken,
  getSessionToken,
  setSessionToken,
} from "./config";

// Auth: link mágico (POST auth-magic) + Google OAuth (GET auth-google).
// O token de sessão vem do n8n; o painel só o guarda em localStorage
// e o envia como Bearer nas chamadas a /dados.
export const authProvider: AuthProvider = {
  login: async ({ email }) => {
    if (!email || typeof email !== "string") {
      return { success: false, error: { message: "Informe um e-mail.", name: "email" } };
    }
    const res = await fetch(ENDPOINTS.authMagic, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (!res.ok) {
      return {
        success: false,
        error: { message: `Não foi possível enviar o link mágico (HTTP ${res.status}).`, name: "auth-magic" },
      };
    }
    // O link chega por e-mail; ao abri-lo, o token na URL vira sessão
    // (ver TokenCapture em App.tsx).
    return { success: true, redirectTo: "/login?enviado=1" };
  },

  logout: async () => {
    clearSessionToken();
    return { success: true, redirectTo: "/login" };
  },

  check: async () => {
    if (getSessionToken()) {
      return { authenticated: true };
    }
    return { authenticated: false, redirectTo: "/login", logout: true };
  },

  onError: async (error) => {
    // 401 do n8n = sessão inválida/expirada -> volta para o login.
    const status = (error as { statusCode?: number })?.statusCode;
    if (status === 401) {
      clearSessionToken();
      return { logout: true, redirectTo: "/login", error };
    }
    return { error };
  },

  getPermissions: async () => null,
  getIdentity: async () => undefined,
};

// Troca o token do link mágico / callback Google por uma sessão.
// O link aponta para o painel com ?token=<sessionToken> na URL.
export function captureTokenFromUrl(search: URLSearchParams): boolean {
  const token = search.get("token") ?? search.get("sessionToken");
  if (token) {
    setSessionToken(token);
    return true;
  }
  return false;
}
