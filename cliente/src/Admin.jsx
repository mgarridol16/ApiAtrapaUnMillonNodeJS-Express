import React, { useState } from "react";
import { api } from "./api";

export default function Admin({ u }) {
  const [msg, set] = useState("");
  async function crear(e) {
    e.preventDefault();
    const f = e.target,
      d = Object.fromEntries(new FormData(f));
    const opciones = new FormData(f).getAll("opcion");
    try {
      const r = await api("/usuarios/admin/crearPregunta", u.token, {
        enunciado: d.enunciado,
        categoria: d.categoria,
        dificultad: Number(d.dificultad),
        posiblesRespuestas: opciones,
        respuestaCorrecta: opciones[d.correcta],
      });
      set("Pregunta creada · " + r.id);
      f.reset();
    } catch (e) {
      set(e.message);
    }
  }
  return (
    <form className="card admin" onSubmit={crear}>
      <h2>Nueva pregunta</h2>
      <label>
        Enunciado
        <input required name="enunciado" />
      </label>
      <label>
        Categoría
        <input required name="categoria" />
      </label>
      <label>
        Dificultad
        <input
          type="number"
          min="1"
          max="4"
          name="dificultad"
          defaultValue="1"
          required
        />
      </label>
      <p>Marca la respuesta correcta</p>
      {["A", "B", "C", "D"].map((l, i) => (
        <div className="row" key={l}>
          <input
            type="radio"
            name="correcta"
            aria-label={"Correcta " + l}
            required
            value={i}
          />
          <input name="opcion" required placeholder={"Opción " + l} />
        </div>
      ))}
      <button className="primary">Guardar pregunta</button>
      {msg}
    </form>
  );
}
