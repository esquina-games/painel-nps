import { useState, type FormEvent } from "react";
import { useLogin } from "@refinedev/core";
import { useSearchParams } from "react-router-dom";
import { ENDPOINTS } from "../config";

// A régua 0–10 é a marca do painel: no login ela é só decorativa,
// mostrando as três zonas da pesquisa (detratores, neutros, promotores).
function ReguaDecorativa() {
  return (
    <div className="regua sobre-escuro" aria-hidden="true">
      <div className="regua-trilho">
        <div className="regua-zona detratores" />
        <div className="regua-zona neutros" />
        <div className="regua-zona promotores" />
      </div>
      <div className="regua-rotulos">
        <span><b>0</b></span>
        <span><b>5</b></span>
        <span><b>10</b></span>
      </div>
      <div className="regua-legendas">
        <span><i className="regua-ponto detratores" />0 a 6 · detratores</span>
        <span><i className="regua-ponto neutros" />7 e 8 · neutros</span>
        <span><i className="regua-ponto promotores" />9 e 10 · promotores</span>
      </div>
    </div>
  );
}

export function Login() {
  const { mutate: login, isPending } = useLogin();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const enviado = searchParams.get("enviado") === "1";

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErro(null);
    login(
      { email },
      {
        onError: (error) => setErro(error?.message ?? "Falha ao enviar o link mágico."),
      },
    );
  };

  return (
    <div className="login-shell">
      <section className="login-hero">
        <h1>O que seus pacientes dizem de você.</h1>
        <p>
          Depois de cada atendimento, o paciente dá uma nota de 0 a 10 e conta
          como foi. Aqui você vê tudo reunido, sem planilha e sem relatório.
        </p>
        <ReguaDecorativa />
      </section>

      <section className="login-form-lado">
        <div className="login-form">
          <h2>Entrar no painel</h2>
          <p className="lede">Veja as respostas da pesquisa de satisfação da sua empresa.</p>

          {enviado && (
            <p className="ok">
              Link mágico enviado para <strong>{email || "seu e-mail"}</strong>. Abra o link
              no e-mail para entrar — não é preciso senha.
            </p>
          )}
          {erro && <p className="err" role="alert">{erro}</p>}

          <form onSubmit={onSubmit}>
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@empresa.com.br"
              autoComplete="email"
            />
            <button type="submit" disabled={isPending}>
              {isPending ? "Enviando…" : "Enviar link mágico"}
            </button>
          </form>

          <div className="divider">ou</div>

          <a className="btn-google" href={ENDPOINTS.authGoogle}>
            Entrar com Google
          </a>

          <p className="muted small">
            Você só vê os dados da sua empresa. O acesso é validado pelo n8n a cada
            carregamento.
          </p>
        </div>
      </section>
    </div>
  );
}
