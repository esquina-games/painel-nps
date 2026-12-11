import type { DataProvider } from "@refinedev/core";
import { ENDPOINTS, clearSessionToken, getSessionToken, type PainelDados } from "./config";

// Data provider custom do Refine: SÓ chama os endpoints n8n.
// Não há data provider do Twenty aqui — o navegador não tem a chave
// do Twenty e nunca a terá; o n8n devolve só os dados da Company
// da sessão (isolamento por tenant no n8n).
async function fetchDados(): Promise<PainelDados> {
  const token = getSessionToken();
  // (2) Sem sessão válida, NUNCA se chama a API: nem a requisição sai.
  // A rota do Dashboard só é alcançável autenticado (guarda <Authenticated>
  // + authProvider.check), então isto é defesa em profundidade.
  if (!token) {
    const err = new Error("Sessão expirada. Faça login novamente.") as Error & { statusCode: number };
    err.statusCode = 401;
    throw err;
  }
  const res = await fetch(ENDPOINTS.dados, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  if (res.status === 401) {
    clearSessionToken();
    const err = new Error("Sessão expirada. Faça login novamente.") as Error & { statusCode: number };
    err.statusCode = 401;
    throw err;
  }
  if (!res.ok) {
    const err = new Error(`Falha ao carregar os dados do painel (HTTP ${res.status}).`) as Error & { statusCode: number };
    err.statusCode = res.status;
    throw err;
  }
  return (await res.json()) as PainelDados;
}

export const dataProvider: DataProvider = {
  getApiUrl: () => ENDPOINTS.dados,

  // Recurso "respostas": a lista vem do endpoint /dados (um só payload
  // com agregados + tabela). O Dashboard usa useCustom; getList existe
  // para o recurso ser navegável pelo Refine.
  getList: async () => {
    const dados = await fetchDados();
    return { data: dados.respostas, total: dados.total } as unknown as {
      data: never[];
      total: number;
    };
  },

  getOne: async () => {
    throw new Error("getOne não é suportado pelo painel.");
  },

  create: async () => {
    throw new Error("create não é suportado pelo painel.");
  },

  update: async () => {
    throw new Error("update não é suportado pelo painel.");
  },

  deleteOne: async () => {
    throw new Error("deleteOne não é suportado pelo painel.");
  },

  getMany: async () => {
    throw new Error("getMany não é suportado pelo painel.");
  },

  custom: async () => {
    const dados = await fetchDados();
    return { data: dados } as unknown as { data: never };
  },
};
