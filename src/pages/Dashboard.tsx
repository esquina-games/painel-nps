import { useCustom, useLogout } from "@refinedev/core";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import type { NpsDados } from "../config";

function categoria(nota: number): "promotor" | "neutro" | "detrator" {
  if (nota >= 9) return "promotor";
  if (nota >= 7) return "neutro";
  return "detrator";
}

function rotuloCategoria(nota: number): string {
  if (nota >= 9) return "Promotor";
  if (nota >= 7) return "Neutro";
  return "Detrator";
}

// Frase em linguagem simples para o dono da clínica ler o score.
function veredito(scoreNps: number, total: number): string {
  if (total === 0) return "Ainda não há respostas para avaliar.";
  if (scoreNps >= 50) return "Seus pacientes recomendam você.";
  if (scoreNps >= 0) return "Seus pacientes estão divididos — há espaço para encantar mais.";
  return "Mais detratores que promotores — vale olhar os comentários.";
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
      <div className="page estado">
        <p className="muted">Carregando os dados da sua empresa…</p>
      </div>
    );
  }

  if (isError || !dados) {
    return (
      <div className="page estado">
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
  const media = Math.max(0, Math.min(10, Number(dados.media) || 0));
  const pct = (n: number) => (dados.total > 0 ? (n / dados.total) * 100 : 0);

  return (
    <div className="page">
      <header className="topbar">
        <div>
          <h1>{dados.companyName}</h1>
          <p>Respostas da pesquisa de satisfação da sua empresa</p>
        </div>
        <button className="secondary" onClick={() => logout()}>Sair</button>
      </header>

      {/* Herói: um painel só, com o score em Fraunces gigante, a régua
          0–10 com o marcador na nota média e a distribuição empilhada. */}
      <section className="hero" aria-label="Resumo da pesquisa">
        <div className="hero-topo">
          <div className="hero-score" aria-label={`Score NPS ${scoreNps}`}>
            {scoreNps}
            <small> /100</small>
          </div>
          <p className="hero-veredito">{veredito(scoreNps, dados.total)}</p>
        </div>
        <p className="hero-meta">
          <b>{dados.total} {dados.total === 1 ? "resposta" : "respostas"}</b>
          {" · "}nota média <b>{dados.media}</b>
        </p>

        <div className="regua sobre-escuro">
          <div
            className="regua-trilho"
            role="img"
            aria-label={`Nota média ${dados.media} numa escala de 0 a 10: 0 a 6 detratores, 7 e 8 neutros, 9 e 10 promotores`}
          >
            <div className="regua-zona detratores" />
            <div className="regua-zona neutros" />
            <div className="regua-zona promotores" />
            <div className="regua-marcador" style={{ left: `${(media / 10) * 100}%` }} />
          </div>
          <div className="regua-rotulos" aria-hidden="true">
            <span><b>0</b></span>
            <span><b>5</b></span>
            <span><b>10</b></span>
          </div>
        </div>

        <div
          className="distribuicao"
          role="img"
          aria-label={`${dados.promotores} promotores, ${dados.neutros} neutros e ${dados.detratores} detratores`}
        >
          <div className="seg-promotores" style={{ width: `${pct(dados.promotores)}%` }} />
          <div className="seg-neutros" style={{ width: `${pct(dados.neutros)}%` }} />
          <div className="seg-detratores" style={{ width: `${pct(dados.detratores)}%` }} />
        </div>
        <div className="distribuicao-legenda">
          <span><b>{dados.promotores}</b> promotores</span>
          <span><b>{dados.neutros}</b> neutros</span>
          <span><b>{dados.detratores}</b> detratores</span>
        </div>
      </section>

      <section className="respostas">
        <div className="respostas-cabecalho">
          <h2>Respostas</h2>
          <p>{dados.total} {dados.total === 1 ? "resposta" : "respostas"} no total</p>
        </div>
        {dados.respostas.length === 0 ? (
          <p className="muted">
            Ainda não há respostas registradas. Quando um paciente responder a
            pesquisa, a nota e o comentário aparecem aqui.
          </p>
        ) : (
          <div className="tabela-scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">Paciente</th>
                  <th scope="col">Nota</th>
                  <th scope="col">Data</th>
                  <th scope="col">Comentário</th>
                </tr>
              </thead>
              <tbody>
                {dados.respostas.map((r, i) => (
                  <tr key={`${r.personName}-${r.data}-${i}`}>
                    <td className="nome">{r.personName}</td>
                    <td>
                      <span className={`nota ${categoria(r.nota)}`}>
                        <span className="nota-valor">{r.nota}</span>
                        {rotuloCategoria(r.nota)}
                      </span>
                    </td>
                    <td className="data">{r.data}</td>
                    <td className="comentario">{r.comentario || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
