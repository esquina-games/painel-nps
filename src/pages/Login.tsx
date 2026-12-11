import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLogin } from "@refinedev/core";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ENDPOINTS, GOOGLE_CLIENT_ID, setSessionToken } from "../config";

// A régua 0–10 é a marca do painel: no login ela é só decorativa,
// mostrando as três zonas da pesquisa. Os rótulos são os das zonas da
// escala (detratores, neutros, promotores), não o nome de um público.
function ReguaDecorativa() {
  return (
    <div className="regua sobre-escuro" aria-hidden="true">
      <div className="regua-trilho">
        <div className="regua-zona zona-low" style={{ flex: "7 1 0" }} />
        <div className="regua-zona zona-mid" style={{ flex: "2 1 0" }} />
        <div className="regua-zona zona-high" style={{ flex: "2 1 0" }} />
      </div>
      <div className="regua-rotulos">
        <span><b>0</b></span>
        <span><b>5</b></span>
        <span><b>10</b></span>
      </div>
      <div className="regua-legendas">
        <span><i className="regua-ponto ponto-low" />0 a 6 · detratores</span>
        <span><i className="regua-ponto ponto-mid" />7 e 8 · neutros</span>
        <span><i className="regua-ponto ponto-high" />9 e 10 · promotores</span>
      </div>
    </div>
  );
}

export function Login() {
  const { mutate: login, isPending } = useLogin();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [googleErro, setGoogleErro] = useState<string | null>(null);
  const googleBtnRef = useRef<HTMLDivElement>(null);
  const enviado = searchParams.get("enviado") === "1";

  // Login com Google (Google Identity Services): o botão renderizado pelo
  // Google devolve um id_token, que o n8n valida e troca por uma sessão.
  // Sem o GIS, o botão era só um link para o webhook sem token nenhum.
  useEffect(() => {
    let cancelado = false;
    const iniciar = () => {
      if (cancelado) return;
      const g = window.google;
      if (!g?.accounts?.id) {
        setGoogleErro("O login com Google não carregou. Use o link mágico.");
        return;
      }
      try {
        g.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: async (resp) => {
            const idToken = resp?.credential || "";
            if (!idToken) {
              setGoogleErro("O Google não devolveu uma credencial. Tente novamente.");
              return;
            }
            try {
              const r = await fetch(
                `${ENDPOINTS.authGoogle}?token=${encodeURIComponent(idToken)}`,
              );
              const d = (await r.json()) as {
                ok?: boolean;
                sessionToken?: string;
                reason?: string;
              };
              if (!r.ok || !d?.ok || !d.sessionToken) {
                setGoogleErro(
                  "Sua conta Google não tem acesso a este painel. " +
                    "Use o link mágico ou fale com quem administra o painel.",
                );
                return;
              }
              setSessionToken(d.sessionToken);
              navigate("/", { replace: true });
            } catch {
              setGoogleErro("Não foi possível validar o login com Google. Tente novamente.");
            }
          },
        });
        if (googleBtnRef.current) {
          g.accounts.id.renderButton(googleBtnRef.current, {
            theme: "outline",
            size: "large",
            text: "signin_with",
            shape: "rectangular",
            width: 320,
          });
        }
      } catch {
        setGoogleErro("O login com Google não está disponível. Use o link mágico.");
      }
    };
    // O script do GIS é async; espera ele aparecer (até 8s).
    if (window.google?.accounts?.id) {
      iniciar();
    } else {
      const intervalo = window.setInterval(() => {
        if (window.google?.accounts?.id) {
          window.clearInterval(intervalo);
          iniciar();
        }
      }, 300);
      const timeout = window.setTimeout(() => {
        window.clearInterval(intervalo);
        if (!window.google?.accounts?.id) {
          setGoogleErro("O login com Google não carregou. Use o link mágico.");
        }
      }, 8000);
      return () => {
        cancelado = true;
        window.clearInterval(intervalo);
        window.clearTimeout(timeout);
      };
    }
    return () => {
      cancelado = true;
    };
  }, [navigate]);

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
        <h1>O que dizem sobre a sua empresa.</h1>
        <p>
          Quem respondeu a pesquisa dá uma nota e conta como foi. Aqui você vê
          tudo reunido, sem planilha e sem relatório.
        </p>
        <ReguaDecorativa />
      </section>

      <section className="login-form-lado">
        <div className="login-form">
          <h2>Entrar no painel</h2>
          <p className="lede">Veja as respostas da pesquisa da sua empresa.</p>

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

          <div ref={googleBtnRef} className="google-btn" />
          {googleErro && <p className="err" role="alert">{googleErro}</p>}

          <p className="muted small">
            Você só vê os dados da sua empresa. O acesso é validado pelo n8n a cada
            carregamento.
          </p>
        </div>
      </section>
    </div>
  );
}
