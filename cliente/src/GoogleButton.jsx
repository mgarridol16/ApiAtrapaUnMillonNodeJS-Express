import React, { useEffect, useRef, useState } from "react";
import { api } from "./api";

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export default function GoogleButton({ onGoogle, onFallo }) {
  const cont = useRef();
  const [listo, setListo] = useState(false);
  const [fallo, setFallo] = useState("");

  useEffect(() => {
    if (!CLIENT_ID) return;
    let vivo = true;
    const avisar = (m) => {
      if (vivo) setFallo(m);
    };
    const cargar = () => {
      if (!vivo) return;
      if (!window.google?.accounts?.id || !cont.current) {
        avisar("No se pudo mostrar el botón de Google. Recarga la página.");
        return;
      }
      try {
        window.google.accounts.id.initialize({
          client_id: CLIENT_ID,
          callback: async (respuesta) => {
            try {
              const d = await api("/auth/google", null, {
                id_token: respuesta.credential,
              });
              onGoogle(d);
            } catch (e) {
              avisar(e.message);
            }
          },
        });
        window.google.accounts.id.renderButton(cont.current, {
          theme: "outline",
          size: "large",
          text: "continue_with",
          logo_alignment: "center",
          shape: "pill",
          width: 320,
          locale: "es",
        });
        setListo(true);
      } catch (e) {
        avisar("No se pudo mostrar el botón de Google. " + (e.message || ""));
      }
    };
    if (window.google?.accounts?.id) {
      cargar();
      return;
    }
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.defer = true;
    s.onload = cargar;
    s.onerror = () => avisar("No se pudo conectar con Google");
    document.head.appendChild(s);
    return () => {
      vivo = false;
      s.remove();
    };
  }, []);

  if (!CLIENT_ID)
    return (
      <p className="aviso-google" role="alert">
        Falta VITE_GOOGLE_CLIENT_ID en cliente/.env para acceder con Google
      </p>
    );
  return (
    <div className="google">
      {fallo ? (
        <p className="aviso-google" role="alert">
          {fallo}
        </p>
      ) : (
        !listo && <p className="aviso-google">Cargando acceso con Google…</p>
      )}
      <div ref={cont} className="google-botones" />
    </div>
  );
}
