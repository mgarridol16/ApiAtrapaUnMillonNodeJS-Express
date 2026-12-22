import React, { useState, useEffect } from "react";
import { euros, api, user } from "./api";

export default function Informe({ u }) {
  const [datos, set] = useState(),
    [error, err] = useState("");
  useEffect(() => {
    Promise.all(
      [
        "ranking",
        "premiosAcumulados",
        "misEstadisticas",
        "preguntasFalladas",
        "porcentajeAciertos",
      ].map((p) => api(user + p, u.token)),
    )
      .then(set)
      .catch((e) => err(e.message));
  }, [u]);
  if (!datos) return <p>{error || "Consultando resultados…"}</p>;
  const [lista, total, m, fallos, p] = datos;
  return (
    <main className="grid stats">
      <section className="card">
        <h2>Mis estadísticas</h2>
        <div className="metrics">
          {[
            [euros(m.premioTotal), "Premios"],
            [p.porcentajeAciertos + " %", "Aciertos"],
            [m.partidasJugadas, "Partidas"],
            [m.ganadas, "Ganadas"],
            [m.perdidas, "Perdidas"],
            [m.retiradas, "Retiradas"],
          ].map(([n, l]) => (
            <div key={l}>
              <strong>{n}</strong>
              {l}
            </div>
          ))}
        </div>
        <h3>Preguntas falladas</h3>
        {!fallos.length && <p>Sin fallos registrados.</p>}
        {fallos.map((f, i) => (
          <p key={i}>
            {f.enunciado}
            <br />
            <b>{f.respuestaCorrecta}</b>
          </p>
        ))}
      </section>
      <section className="card">
        <h2>Ranking</h2>
        <p>Premios acumulados entre todos</p>
        <h3>{euros(total.premioTotal)}</h3>
        {lista.map((j, i) => (
          <div className="rank" key={j.id}>
            <b>{i + 1}</b> {j.nombre} <strong>{euros(j.premioTotal)}</strong>
          </div>
        ))}
      </section>
    </main>
  );
}
