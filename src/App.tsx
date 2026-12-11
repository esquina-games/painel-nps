import { useEffect } from "react";
import { Refine, Authenticated } from "@refinedev/core";
import routerProvider, { NavigateToResource, CatchAllNavigate } from "@refinedev/react-router";
import { BrowserRouter, Routes, Route, Outlet, useSearchParams, useNavigate } from "react-router-dom";
import { authProvider, captureTokenFromUrl } from "./authProvider";
import { dataProvider } from "./dataProvider";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";

// Captura o token do link mágico / callback Google (?token=...) em qualquer
// rota, guarda como sessão e limpa a URL. O token É a sessão emitida pelo n8n.
function TokenCapture() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (captureTokenFromUrl(searchParams)) {
      searchParams.delete("token");
      searchParams.delete("sessionToken");
      setSearchParams(searchParams, { replace: true });
      navigate("/", { replace: true });
    }
    // só na montagem / quando a query muda
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <TokenCapture />
      <Refine
        dataProvider={dataProvider}
        authProvider={authProvider}
        routerProvider={routerProvider}
        resources={[{ name: "dashboard", list: "/" }]}
        options={{ syncWithLocation: true }}
      >
        <Routes>
          <Route
            element={
              <Authenticated
                key="authenticated"
                fallback={<CatchAllNavigate to="/login" />}
              >
                <Outlet />
              </Authenticated>
            }
          >
            <Route index element={<Dashboard />} />
          </Route>
          <Route
            element={
              <Authenticated key="unauthenticated" fallback={<Outlet />}>
                <NavigateToResource />
              </Authenticated>
            }
          >
            <Route path="/login" element={<Login />} />
          </Route>
        </Routes>
      </Refine>
    </BrowserRouter>
  );
}
