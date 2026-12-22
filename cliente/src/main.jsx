import React, { useState } from "react";
import { LogOut } from "lucide-react";
import { createRoot } from "react-dom/client";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/700.css";
import "@fontsource/space-grotesk/700.css";
import Foto from "./Foto";
import "./style.css";

import Login from "./Login";
import Admin from "./Admin";
import Juego from "./Juego";

function Brand() {
  return (
    <div className="brand">
      <span>✦</span> Rumbo al millón
    </div>
  );
}
function App() {
  const [u, set] = useState(() =>
    JSON.parse(sessionStorage.getItem("usuario")),
  );
  function entrar(d) {
    set(d);
    sessionStorage.setItem("usuario", JSON.stringify(d));
  }
  if (!u) return <Login onLogin={entrar} />;
  return (
    <div className="shell">
      <header>
        <Brand />
        <Foto u={u} entrar={entrar} />
        <span>{u.nombre}</span>
        <button aria-label="Salir" onClick={() => entrar(null)}>
          <LogOut />
        </button>
      </header>
      {u.msg && (
        <p className="banner" role="status">
          {u.msg}
          <button onClick={() => entrar({ ...u, msg: undefined })}>×</button>
        </p>
      )}
      {u.rol_id === 1 ? <Admin u={u} /> : <Juego u={u} />}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
