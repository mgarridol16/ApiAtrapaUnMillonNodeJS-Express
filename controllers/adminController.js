import { response, request } from "express";
import { ConexionBasica } from "../database/connectionBasica.js";

const conx = new ConexionBasica();

const controladorAdmin = {
  usuariosGet: async (req, res = response) => {
    try {
      const msg = await conx.getlistado();
      console.log("🔵 Listado correcto!");
      res.status(200).json(msg);
    } catch (err) {
      console.error("❌ Error:", err);
      if (err && err.code === "ER_ACCESS_DENIED_ERROR") {
        return res.status(500).json({
          error:
            "Error de conexión a la Base de Datos (credenciales incorrectas)",
        });
      }
      if (err && err.code === "ECONNREFUSED") {
        return res.status(500).json({
          error: "No se puede conectar al servidor MySQL",
        });
      }
      if (err === "NO_ROWS") {
        return res.status(404).json({
          msg: "No se han encontrado registros",
        });
      }
      res.status(500).json({
        error: "Error interno del servidor",
      });
    }
  },
  usuariosGet: async (req, res = response) => {
    try {
      const msg = await conx.getUsuario();
      console.log("🔵 Listado correcto!");
      res.status(200).json(msg);
    } catch (err) {
      console.error("❌ Error:", err);
      if (err && err.code === "ER_ACCESS_DENIED_ERROR") {
        return res.status(500).json({
          error:
            "Error de conexión a la Base de Datos (credenciales incorrectas)",
        });
      }
      if (err && err.code === "ECONNREFUSED") {
        return res.status(500).json({
          error: "No se puede conectar al servidor MySQL",
        });
      }
      if (err === "NO_ROWS") {
        return res.status(404).json({
          msg: "No se han encontrado registros",
        });
      }
      res.status(500).json({
        error: "Error interno del servidor",
      });
    }
  },
  usuariosPost: async (req = request, res = response) => {
    try {
      const msg = await conx.registrarUsuario(
        req.body.dni,
        req.body.nombre,
        req.body.clave,
        req.body.tfno,
      );
      console.log("🔵 Insertado correctamente!");
      res.status(201).json(msg);
    } catch (err) {
      console.log("‼️ Fallo en el registro!");
      res.status(203).json(err);
    }
  },
  usuariosDelete: async (req, res = response) => {
    try{
        const msg = await conx.borrarUsuario(req.params.id);
        console.log("🔵 Borrado correctamente!");
        res.status(202).json(msg);
    }catch(err) {
        console.log("‼️ Fallo en el borrado!");
        res.status(203).json(err);
      };
  },
  usuariosPut: async (req, res = response) => {
    try{
        const msg = await conx.modificarUsuario(
        req.params.dni,
        req.body.nombre,
        req.body.clave,
        req.body.tfno,
    );
        console.log("🔵 Modificado correctamente!");
        res.status(202).json(msg);
    }catch(err){
        console.log("‼️ Fallo en la modificación!");
        res.status(203).json(err);
      };
  },
};

export default controladorAdmin;
