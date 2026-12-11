import { useState, type FormEvent } from "react";
import { useLogin } from "@refinedev/core";
import { useSearchParams } from "react-router-dom";
import { ENDPOINTS } from "../config";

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
    <div className="page">
      <div className="card login-card">
        <h1>Painel NPS</h1>
        <p className="muted">Veja as respostas da pesquisa de satisfação da sua empresa.</p>

        {enviado && (
          <p className="ok">
            Link mágico enviado para <strong>{email || "seu e-mail"}</strong>. Abra o link
            no e-mail para entrar — não é preciso senha.
          </p>
        )}
        {erro && <p className="err">{erro}</p>}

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
    </div>
  );
}
