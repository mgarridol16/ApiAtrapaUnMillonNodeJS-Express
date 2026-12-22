import React, { useRef, useState } from "react";
import { Camera } from "lucide-react";
import { host } from "./api";
import "./foto.css";

export default function Foto({ u, entrar }) {
  const inputRef = useRef(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  const inicial = (u.nombre || "?").trim().charAt(0).toUpperCase() || "?";

  async function enviar(e) {
    setError("");
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    if (cargando) return;
    setCargando(true);
    const formData = new FormData();
    formData.append("archivo", archivo);
    try {
      const r = await fetch(host + "/api/uploads", {
        method: "POST",
        headers: { "x-token": u.token },
        body: formData,
      });
      const d = await r.json();
      if (!r.ok)
        throw new Error(d.error || d.msg || "No se pudo cambiar la foto");
      if (inputRef.current) entrar({ ...u, img: d.secure_url });
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="foto">
      <button
        type="button"
        className="foto__boton"
        onClick={() => inputRef.current?.click()}
        disabled={cargando}
        aria-label="Cambiar foto de perfil"
        title="Cambiar foto de perfil · JPG, PNG o GIF"
      >
        {u.img ? (
          <img
            className="foto__avatar"
            src={u.img}
            alt="Foto de perfil"
            referrerPolicy="no-referrer"
          />
        ) : (
          <span className="foto__avatar foto__avatar--inicial">{inicial}</span>
        )}
        <Camera className="foto__camara" size={14} />
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/gif"
        className="foto__input"
        onChange={enviar}
        aria-hidden="true"
        tabIndex={-1}
      />
      {cargando && <span className="foto__estado">Cargando…</span>}
      {error && (
        <span className="foto__error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
