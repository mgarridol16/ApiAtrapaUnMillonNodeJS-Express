import Chat from "./Chat";
import Escalera from "./Escalera";
import React, { useState, useEffect } from "react";
import {
  Trophy,
  ArrowRight,
  Users,
  Phone,
  RotateCcw,
  ChartColumn,
  X,
  Play,
  Scissors,
  Flag,
  Check,
  Radio,
} from "lucide-react";
import { euros, host, api, user } from "./api";
import { io } from "socket.io-client";
import Informe from "./Informe";

const ayudas = [
  ["50_50", "50:50", Scissors],
  ["PUBLICO", "Público", Users],
  ["LLAMADA", "Llamada", Phone],
  ["SEGUNDA_OPORTUNIDAD", "Otra oportunidad", RotateCcw],
];
export default function Juego({ u }) {
  const key = "partida" + u.id;
  const [g, save] = useState(
      () => JSON.parse(localStorage.getItem(key)) || {},
    ),
    [error, err] = useState(""),
    [busy, wait] = useState(false),
    [vista, ver] = useState(false),
    [socket, conectar] = useState(),
    [chat, abrir] = useState(),
    [amigos, listar] = useState(),
    [online, red] = useState(false),
    [salir, confirmar] = useState(false);
  const { id, p, ronda, premio, usados = [], fin, votos, estado } = g;
  function guardar(datos) {
    save(datos);
    localStorage.setItem(key, JSON.stringify(datos));
  }
  useEffect(() => {
    const s = io(import.meta.env.VITE_SOCKET || host, {
      auth: { token: u.token },
    });
    conectar(s);
    s.on("connect", () => red(true));
    s.on("disconnect", () => red(false));
    s.on("llamada", (c) => abrir({ ...c, mensajes: [] }));
    s.on("recibir-mensaje", (m) =>
      abrir((c) =>
        c?.partidaId === m.partidaId
          ? { ...c, mensajes: [...c.mensajes, m] }
          : c,
      ),
    );
    s.on("finLlamada", (d) =>
      abrir((c) => (c?.partidaId === d.partidaId ? null : c)),
    );
    return () => s.disconnect();
  }, [u.token]);
  useEffect(() => {
    if (g.id) ejecutar(() => recuperar(g.id));
  }, []);
  const pedir = (ruta, body, method) =>
    api(user + ruta + "/" + id, u.token, body, method);
  async function ejecutar(fn) {
    if (busy) return;
    wait(true);
    err("");
    try {
      await fn();
    } catch (e) {
      err(e.message);
    } finally {
      wait(false);
    }
  }
  async function inicio() {
    const d = await api(user + "comenzarPartida/" + u.id, u.token);
    guardar({ id: d.partidaId, ronda: 1, premio: 0, p: d.preguntaActual });
  }
  async function siguiente() {
    const d = await pedir("obtenerPreguntaAleatoria");
    guardar({ id, p: d.pregunta, ronda: d.ronda, premio, usados });
  }
  async function responder(respuesta) {
    const d = await pedir("enviarRespuesta", { respuesta, preguntaId: p.id });
    if (d.segundaOportunidadActivada)
      guardar({ ...g, estado: "repite", fallo: respuesta });
    else if (d.estado === "activa")
      guardar({ ...g, premio: d.premioActual, estado: "acierto", respuesta });
    else
      guardar({ fin: { ...d, partidaId: id, enunciado: p.enunciado } });
    listar(null);
  }
  async function ayuda(tipo, destinatarioId) {
    if (tipo === "LLAMADA" && !destinatarioId) {
      if (!online) throw Error("Conecta el chat para llamar");
      socket.emit("solicitar-clientes", listar);
      return;
    }
    const d = await pedir("utilizarComodin", { tipo, destinatarioId });
    listar(null);
    guardar({
      ...g,
      usados: [...usados, tipo],
      p: d.opcionesRestantes
        ? { ...p, posibles_respuestas: d.opcionesRestantes }
        : p,
      votos: d.porcentajes || votos,
      protegido: g.protegido || tipo === "SEGUNDA_OPORTUNIDAD",
    });
  }
  async function finalizar() {
    const d = await pedir("finalizarPartida", undefined, "PUT");
    confirmar(false);
    listar(null);
    guardar({ fin: d });
  }
  async function recuperar(numero) {
    const d = await api(user + "consultarPuntuacion/" + numero, u.token);
    if (!d.activa) {
      guardar({ fin: { ...d, premioFinal: d.premioActual } });
      return;
    }
    const q = await api(user + "obtenerPreguntaAleatoria/" + numero, u.token);
    guardar({
      id: d.partidaId,
      ronda: q.ronda,
      p: q.pregunta,
      premio: d.premioActual,
      usados,
    });
  }
  return (
    <>
      <nav>
        <button className={!vista ? "active" : ""} onClick={() => ver(false)}>
          <Play />
          Concurso
        </button>
        <button
          disabled={busy}
          className={vista ? "active" : ""}
          onClick={() => ver(true)}
        >
          <ChartColumn />
          Resultados
        </button>
        <small>
          <Radio />
          {online ? "En línea" : "Sin chat"} · #{u.id}
        </small>
      </nav>
      {error && (
        <p role="alert">
          {error} <button onClick={() => err("")}>×</button>
        </p>
      )}
      {vista ? (
        <Informe u={u} />
      ) : (
        <main className="grid">
          <section className="card tablero">
            {!id ? (
              <div className="intro">
                <div className="medalla">
                  <Trophy size={50} />
                </div>
                <div className="sello">
                  {fin
                    ? "PARTIDA TERMINADA" +
                      (fin.partidaId ? " · #" + fin.partidaId : "")
                    : "EL PREMIO MAYOR"}
                </div>
                <h1>{fin ? euros(fin.premioFinal) : "1.000.000 €"}</h1>
                <p>
                  {fin
                    ? {
                        ganada: "¡Has alcanzado el millón!",
                        perdida: "Respuesta incorrecta",
                        finalizada: "Te has retirado con tu premio",
                      }[fin.estado]
                    : "Diez preguntas, cuatro comodines y un millón en juego."}
                </p>
                {fin?.respuestaCorrecta && (
                  <p>
                    {fin.enunciado}
                    <br />
                    <b>{fin.respuestaCorrecta}</b>
                  </p>
                )}
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() => ejecutar(inicio)}
                >
                  <Play fill="currentColor" />
                  {fin ? "Jugar de nuevo" : "Comenzar partida"}
                </button>
                <details>
                  <summary>Recuperar una partida por ID · activa o terminada</summary>
                  <form
                    className="row"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const n = e.target.numero.value;
                      ejecutar(() => recuperar(n));
                    }}
                  >
                    <input
                      name="numero"
                      type="number"
                      placeholder="ID de partida"
                      min="1"
                      required
                    />
                    <button>Abrir</button>
                  </form>
                </details>
              </div>
            ) : (
              <>
                <div className="row datos">
                  <span>
                    Pregunta {ronda} / 10 · #{id}
                  </span>
                  <button
                    disabled={busy}
                    onClick={() =>
                      ejecutar(async () => {
                        const d = await pedir("consultarPuntuacion");
                        guardar({ ...g, premio: d.premioActual });
                        if (!d.activa)
                          guardar({
                            fin: { ...d, premioFinal: d.premioActual },
                          });
                      })
                    }
                  >
                    <Trophy />
                    {euros(premio)} ↻
                  </button>
                </div>
                <div className="progress">
                  <div style={{ width: ronda * 10 + "%" }} />
                </div>
                <div className="question">
                  <div className="sello">
                    {p.categoria} · Nivel {p.dificultad}
                  </div>
                  <h2>{p.enunciado}</h2>
                </div>
                <div className="answers">
                  {p.posibles_respuestas.map((a, i) => (
                    <button
                      key={a}
                      className={
                        g.respuesta === a ? "ok" : g.fallo === a ? "bad" : ""
                      }
                      disabled={
                        busy || estado === "acierto" || g.fallo === a || salir
                      }
                      onClick={() => ejecutar(() => responder(a))}
                    >
                      <b>{"ABCD"[i]}</b>
                      <span>{a}</span>
                      {votos && <strong>{votos[a]}%</strong>}
                    </button>
                  ))}
                </div>
                {estado === "acierto" ? (
                  <button
                    className="primary"
                    disabled={busy}
                    onClick={() => ejecutar(siguiente)}
                  >
                    <Check />
                    ¡Correcto! Siguiente pregunta <ArrowRight />
                  </button>
                ) : (
                  <>
                    <p>
                      {estado === "repite"
                        ? "Has fallado. ¡Prueba de nuevo!"
                        : g.protegido
                          ? "Segunda oportunidad activa"
                          : "Comodines · un uso por partida"}
                    </p>
                    <div className="ayudas">
                      {ayudas.map(([tipo, n, Icon]) => (
                        <button
                          key={tipo}
                          disabled={busy || usados.includes(tipo) || salir}
                          onClick={() => ejecutar(() => ayuda(tipo))}
                        >
                          <Icon />
                          {n}
                        </button>
                      ))}
                    </div>
                    {amigos && (
                      <div className="row">
                        {amigos.length
                          ? "Llamar a"
                          : "No hay otros jugadores conectados"}
                        {amigos.map((a) => (
                          <button
                            key={a}
                            onClick={() => ejecutar(() => ayuda("LLAMADA", a))}
                          >
                            #{a}
                          </button>
                        ))}
                        <button onClick={() => listar(null)}>
                          <X />
                        </button>
                      </div>
                    )}
                  </>
                )}
                {salir ? (
                  <div className="row">
                    ¿Terminar con {euros(premio)}?
                    <button disabled={busy} onClick={() => ejecutar(finalizar)}>
                      Sí, retirarme
                    </button>
                    <button onClick={() => confirmar(false)}>Seguir</button>
                  </div>
                ) : (
                  <button
                    className="link"
                    disabled={busy}
                    onClick={() => confirmar(true)}
                  >
                    <Flag />
                    Retirarme
                  </button>
                )}
              </>
            )}
          </section>
          <aside className="card ladder">
            <h3>
              <Trophy /> Escalera de premios
            </h3>
            <Escalera
              ronda={estado === "acierto" ? ronda + 1 : ronda || 0}
              premio={premio || 0}
            />
          </aside>
        </main>
      )}
      {chat && (
        <Chat
          key={chat._id}
          chat={chat}
          socket={socket}
          cerrar={() => abrir(null)}
        />
      )}
    </>
  );
}
