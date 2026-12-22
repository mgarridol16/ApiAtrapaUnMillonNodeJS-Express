import { ConexionBasica } from "../database/connectionBasica.js";

const conx = new ConexionBasica();

const controlador = {
  crearPregunta: async (req, res) => {
    try {
      const { enunciado, posiblesRespuestas, respuestaCorrecta, categoria, dificultad } = req.body;

      const vistas = [];
      for (const opcion of posiblesRespuestas) {
        if (vistas.includes(opcion)) {
          return res.status(400).json({ error: "Las opciones deben ser distintas" });
        }
        vistas.push(opcion);
      }

      if (!posiblesRespuestas.includes(respuestaCorrecta)) {
        return res.status(400).json({ error: "La respuesta correcta debe ser una de las opciones" });
      }

      const resultado = await conx.crearPregunta(
        enunciado,
        posiblesRespuestas,
        respuestaCorrecta,
        categoria,
        Number(dificultad)
      );

      return res.status(201).json({
        mensaje: "Pregunta creada correctamente",
        id: resultado.insertId,
      });
    } catch (err) {
      console.error("❌ Error:", err);
      return res.status(500).json({ error: "Error interno del servidor" });
    }
  },
};

export default controlador;
