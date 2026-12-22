import React, { useState } from "react";
import { ArrowRight, Star } from "lucide-react";
import { api } from "./api";
import GoogleButton from "./GoogleButton";

export default function Login({ onLogin }) {
  const [registro, set] = useState(false),
    [error, err] = useState("");
  async function enviar(e) {
    e.preventDefault();
    try {
      const campos = Object.fromEntries(new FormData(e.target));
      const d = await api(
        "/auth/" + (registro ? "register" : "login"),
        null,
        campos,
      );
      const u = d.usuario || d.usuarioRegistrado;
      onLogin({ ...u, token: d.token });
    } catch (e) {
      err(e.message);
    }
  }
  function entrarGoogle(d) {
    err("");
    onLogin({
      ...d.usuario,
      token: d.token,
      img: d.img,
      msg: d.cuentaNueva ? d.msg : undefined,
    });
  }
  return (
    <main className="portada">
      <section className="hero">
        <div className="orbit">
          <i>✦</i>
          <i>✧</i>
          <i>✦</i>
        </div>
        <div className="sello">
          <Star size={15} fill="currentColor" /> EL GRAN CONCURSO{" "}
          <Star size={15} fill="currentColor" />
        </div>
        <h1>
          Rumbo al
          <br />
          <em>millón</em>
        </h1>
        <p>10 preguntas · 4 comodines · 1.000.000 €</p>
      </section>
      <form onSubmit={enviar} className="card acceso">
        <h2>{registro ? "Crea tu cuenta" : "Entra al juego"}</h2>
        <p>
          {registro
            ? "Elige el nombre que aparecerá en el ranking."
            : "Inicia sesión para participar en el concurso."}
        </p>
        {registro && (
          <label>
            Nombre
            <input
              name="nombre"
              required
              minLength="2"
              placeholder="Tu nombre"
            />
          </label>
        )}
        <label>
          Correo electrónico
          <input
            name="mail"
            type="email"
            placeholder="tu@correo.com"
            required
          />
        </label>
        <label>
          Contraseña
          <input name="clave" type="password" placeholder="••••••••" required />
        </label>
        {error && <p role="alert">{error}</p>}
        <button className="primary">
          {registro ? "Crear cuenta" : "Iniciar sesión"} <ArrowRight />
        </button>
        <div className="divisor">
          <span>o con Google</span>
        </div>
        <GoogleButton onGoogle={entrarGoogle} onFallo={err} />
        <button
          type="button"
          className="link"
          onClick={() => {
            set(!registro);
            err("");
          }}
        >
          {registro ? "Ya tengo cuenta" : "Crear una cuenta nueva"}
        </button>
      </form>
    </main>
  );
}
