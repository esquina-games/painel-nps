import { useCustom, useLogout } from "@refinedev/core";
import { useNavigate } from "react-router-dom";
import { useEffect, type CSSProperties } from "react";
import type { PainelDados, SurveyZone } from "../config";

// Tudo o que é exibido aqui vem do payload do n8n para a Company da
// sessão (título, pergunta, escala, zonas, rótulos, score, resumo, tema).
// Nada é hardcoded para uma pesquisa específica nem para um público
// específico: o termo genérico para quem respondeu é "Respondente".

function zonaDaNota(zones: SurveyZone[], nota: number): SurveyZone | undefined {
  return zones.find((z) => nota >= z.from && nota <= z.to);
}

export function Dashboard() {
  const navigate = useNavigate();
  const { mutate: logout } = useLogout();
  const { query, result } = useCustom<PainelDados>({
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

  const { survey, theme, counts } = dados;
  const zones = survey.zones;
  const escalaTotal = survey.scaleMax - survey.scaleMin || 1;
  const media = dados.media === null ? null : Math.max(survey.scaleMin, Math.min(survey.scaleMax, dados.media));
  const pct = (n: number) => (dados.total > 0 ? (n / dados.total) * 100 : 0);

  // Tema da Company (vem do backend) aplicado como variáveis CSS.
  const estiloTema = {
    "--ink": theme.ink,
    "--paper": theme.paper,
    "--surface": theme.surface,
    "--muted": theme.muted,
    "--accent": theme.accent,
    "--accent-deep": theme.accentDeep,
    "--accent-soft": theme.accentSoft,
    "--line": theme.line,
    "--good": theme.good,
    "--mid": theme.mid,
    "--bad": theme.bad,
    "--good-soft": theme.goodSoft,
    "--mid-soft": theme.midSoft,
    "--bad-soft": theme.badSoft,
    "--good-text": theme.goodText,
    "--mid-text": theme.midText,
    "--bad-text": theme.badText,
  } as CSSProperties;

  return (
    <div className="page" style={estiloTema}>
      <header className="topbar">
        <div>
          <h1>{dados.companyName}</h1>
          <p>{survey.title}</p>
        </div>
        <button className="secondary" onClick={() => logout()}>Sair</button>
      </header>

      {/* Herói: um painel só, com o score em Fraunces gigante, a escala
          com o marcador na nota média e a distribuição empilhada. */}
      <section className="hero" aria-label={survey.title}>
        <div className="hero-topo">
          <div className="hero-score" aria-label={`${survey.score.label} ${survey.score.value}`}>
            {survey.score.value}
            <small> /{survey.score.max}</small>
          </div>
          <p className="hero-veredito">{survey.summary}</p>
        </div>
        <p className="hero-meta">
          <b>{dados.total} {dados.total === 1 ? "resposta" : "respostas"}</b>
          {media !== null && (
            <>
              {" · "}nota média <b>{media}</b>
            </>
          )}
        </p>

        <div className="regua sobre-escuro">
          <div
            className="regua-trilho"
            role="img"
            aria-label={`${survey.question} Escala de ${survey.scaleMin} a ${survey.scaleMax}.`}
          >
            {zones.map((z) => (
              <div
                key={z.key}
                className={`regua-zona zona-${z.tone}`}
                style={{ flex: `${z.to - z.from + 1} 1 0` }}
              />
            ))}
            {media !== null && (
              <div
                className="regua-marcador"
                style={{ left: `${((media - survey.scaleMin) / escalaTotal) * 100}%` }}
              />
            )}
          </div>
          <div className="regua-rotulos" aria-hidden="true">
            <span><b>{survey.scaleMin}</b></span>
            <span><b>{Math.round((survey.scaleMin + survey.scaleMax) / 2)}</b></span>
            <span><b>{survey.scaleMax}</b></span>
          </div>
        </div>

        <div
          className="distribuicao"
          role="img"
          aria-label={zones.map((z) => `${counts[z.key] ?? 0} ${z.label.toLowerCase()}`).join(", ")}
        >
          {zones.map((z) => (
            <div
              key={z.key}
              className={`seg-${z.tone}`}
              style={{ width: `${pct(counts[z.key] ?? 0)}%` }}
            />
          ))}
        </div>
        <div className="distribuicao-legenda">
          {zones.map((z) => (
            <span key={z.key}><b>{counts[z.key] ?? 0}</b> {z.label.toLowerCase()}</span>
          ))}
        </div>
      </section>

      <section className="respostas">
        <div className="respostas-cabecalho">
          <h2>Respostas</h2>
          <p>{dados.total} {dados.total === 1 ? "resposta" : "respostas"} no total</p>
        </div>
        <p className="muted small">{survey.question}</p>
        {dados.respostas.length === 0 ? (
          <p className="muted">
            Ainda não há respostas registradas. Quando alguém responder a
            pesquisa, a nota e o comentário aparecem aqui.
          </p>
        ) : (
          <div className="tabela-scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">Respondente</th>
                  <th scope="col">Nota</th>
                  <th scope="col">Data</th>
                  <th scope="col">Comentário</th>
                </tr>
              </thead>
              <tbody>
                {dados.respostas.map((r, i) => {
                  const zona = zonaDaNota(zones, r.nota);
                  return (
                    <tr key={`${r.respondentName}-${r.data}-${i}`}>
                      <td className="nome">{r.respondentName}</td>
                      <td>
                        <span className={`nota ${zona ? `tone-${zona.tone}` : ""}`}>
                          <span className="nota-valor">{r.nota}</span>
                          {zona ? zona.label : ""}
                        </span>
                      </td>
                      <td className="data">{r.data}</td>
                      <td className="comentario">{r.comentario || "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
