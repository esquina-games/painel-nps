import { useCustom, useLogout } from "@refinedev/core";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import type { NpsDados } from "../config";

function categoria(nota: number): string {
  if (nota >= 9) return "Promotor";
  if (nota >= 7) return "Neutro";
  return "Detrator";
}

export function Dashboard() {
  const navigate = useNavigate();
  const { mutate: logout } = useLogout();
  const { query, result } = useCustom<NpsDados>({
    url: "dados",
    method: "get",
  });
  const { isPending, isError, error } = query;

  const statusCode = (error as { statusCode?: number } | null)?.statusCode;

  useEffect(() => {
    if (statusCode === 401) {
      logout();
      navigate("/login", { replace: true });
    }
  }, [statusCode, logout, navigate]);

  const dados = result?.data;

  if (isPending) {
    return (
      <div className="page">
        <p className="muted">Carregando os dados da sua empresa…</p>
      </div>
    );
  }

  if (isError || !dados) {
    return (
      <div className="page">
        <div className="card">
          <h1>Não foi possível carregar o painel</h1>
          <p className="muted">
            {error?.message ?? "O serviço de dados (n8n) não respondeu. Tente novamente em instantes."}
          </p>
          <button onClick={() => window.location.reload()}>Tentar novamente</button>
          <p className="muted small">
            <button className="link" onClick={() => logout()}>Sair e voltar ao login</button>
          </p>
        </div>
      </div>
    );
  }

  const scoreNps =
    dados.total > 0
      ? Math.round(((dados.promotores - dados.detratores) / dados.total) * 100)
      : 0;

  return (
    <div className="page">
      <header className="topbar">
        <div>
          <h1>{dados.companyName}</h1>
          <p className="muted">Painel NPS — respostas da sua empresa</p>
        </div>
        <button className="secondary" onClick={() => logout()}>Sair</button>
      </header>

      <section className="kpis">
        <div className="kpi">
          <span className="kpi-label">Score NPS</span>
          <span className="kpi-value">{scoreNps}</span>
          <span className="kpi-sub">média das notas: {dados.media}</span>
        </div>
        <div className="kpi">
          <span className="kpi-label">Total de respostas</span>
          <span className="kpi-value">{dados.total}</span>
        </div>
        <div className="kpi promotores">
          <span className="kpi-label">Promotores (9–10)</span>
          <span className="kpi-value">{dados.promotores}</span>
        </div>
        <div className="kpi neutros">
          <span className="kpi-label">Neutros (7–8)</span>
          <span className="kpi-value">{dados.neutros}</span>
        </div>
        <div className="kpi detratores">
          <span className="kpi-label">Detratores (0–6)</span>
          <span className="kpi-value">{dados.detratores}</span>
        </div>
      </section>

      <section className="card">
        <h2>Respostas</h2>
        {dados.respostas.length === 0 ? (
          <p className="muted">Ainda não há respostas registradas.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Paciente</th>
                <th>Nota</th>
                <th>Data</th>
                <th>Comentário</th>
              </tr>
            </thead>
            <tbody>
              {dados.respostas.map((r, i) => (
                <tr key={`${r.personName}-${r.data}-${i}`}>
                  <td>{r.personName}</td>
                  <td>
                    <span className={`nota ${categoria(r.nota).toLowerCase()}`}>{r.nota}</span>{" "}
                    <span className="muted small">{categoria(r.nota)}</span>
                  </td>
                  <td>{r.data}</td>
                  <td>{r.comentario || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
