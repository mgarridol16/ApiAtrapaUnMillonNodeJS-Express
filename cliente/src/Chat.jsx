import React, { useState, useEffect } from "react";
import { Phone, Send, X } from "lucide-react";

export default function Chat({ chat, socket, cerrar }) {
  const [sec, tick] = useState(30),
    [error, set] = useState("");
  useEffect(() => {
    const t = setInterval(
      () => tick(Math.max(0, Math.ceil((chat.fin - Date.now()) / 1000))),
      200,
    );
    return () => clearInterval(t);
  }, [chat.fin]);
  function enviar(e) {
    e.preventDefault();
    const input = e.target.texto;
    socket.emit(
      "mensaje-privado",
      { partidaId: chat.partidaId, texto: input.value },
      (r) => set(r.error || ""),
    );
    input.value = "";
  }
  return (
    <aside className="chat card">
      <div className="row">
        <Phone /> Llamada · {sec} s{" "}
        <button aria-label="Cerrar chat" onClick={cerrar}>
          <X />
        </button>
      </div>
      <div className="mensajes">
        {chat.mensajes.map((m, i) => (
          <p key={i}>
            <b>#{m.uid}</b> {m.texto}
          </p>
        ))}
      </div>
      <form className="row" onSubmit={enviar}>
        <input name="texto" required maxLength={500} placeholder="Mensaje…" />
        <button disabled={!sec} aria-label="Enviar">
          <Send />
        </button>
      </form>
      {error}
    </aside>
  );
}
