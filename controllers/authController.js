import { ConexionBasica } from "../database/connectionBasica.js";
import { generarJWT_Roles } from "../helpers/generate_jwt.js";
import { hashPassword } from "../helpers/hashPassword.js";
import { googleVerify } from "../helpers/google-verify.js";
import { generarClaveAleatoria } from "../helpers/mailer.js";
import { enviarClaveInicialGoogle } from "./mail-controller.js";

// Rol 2 = JUGADOR
const ROL_JUGADOR = 2;
const conx = new ConexionBasica();

export const login = async (req, res) => {
  const { mail, clave } = req.body;

  try {
    const claveHash = hashPassword(clave);
    const usuario = await conx.getUserLogin(mail, claveHash);

    if (!usuario) {
      return res.status(400).json({ msg: "El usuario no está registrado o la clave no coincide" });
    }

    const roles = await conx.getRoles(usuario.id);
    if (roles.length === 0) {
      return res.status(400).json({ msg: "Error al coger los roles del usuario" });
    }

    const token = generarJWT_Roles(usuario.id, roles);
    return res.status(200).json({ usuario, token });
  } catch (error) {
    console.error("❌ Error en login:", error);
    return res.status(500).json({ msg: "Error en el servidor." });
  }
};

export const register = async (req, res) => {
  const { nombre, mail, clave } = req.body;

  try {
    const userExiste = await conx.getUsuarioPorEmail(mail);

    if (userExiste) {
      return res.status(400).json({ error: "Ya existe el usuario" });
    }

    const claveHash = hashPassword(clave);
    const registrarUser = await conx.registrarUsuario(nombre, mail, claveHash, ROL_JUGADOR);

    if (!registrarUser) {
      return res.status(500).json({ msg: "Error al registrar el usuario" });
    }

    const usuarioRegistrado = await conx.getUsuario(registrarUser.insertId);

    if (!usuarioRegistrado) {
      return res.status(500).json({ msg: "Error al recuperar el usuario creado" });
    }

    const token = generarJWT_Roles(usuarioRegistrado.id, ["JUGADOR"]);
    return res.status(201).json({ usuarioRegistrado, token });
  } catch (error) {
    console.error("❌ Error en register:", error);
    return res.status(500).json({ msg: "Error en el servidor." });
  }
};

export const googleSignin = async (req, res) => {
  const { id_token: idToken } = req.body;

  let datosGoogle;
  try {
    datosGoogle = await googleVerify(idToken);
  } catch (error) {
    console.error("❌ Error verificando el token de Google:", error.message);
    return res.status(400).json({ msg: "Token de Google no válido." });
  }

  const { correo, nombre, img } = datosGoogle;

  try {
    let usuario = await conx.getUsuarioPorEmail(correo);
    const cuentaNueva = !usuario;

    if (cuentaNueva) {
      const clave = generarClaveAleatoria();
      const claveHash = hashPassword(clave);

      const nuevo = await conx.registrarUsuario(nombre, correo, claveHash, ROL_JUGADOR);
      try {
        await enviarClaveInicialGoogle(correo, nombre, clave);
      } catch (error) {
        await conx.eliminarUsuario(nuevo.insertId);
        return res.status(500).json({ msg: "No se pudo enviar el correo. Registro cancelado." });
      }
      usuario = await conx.getUsuario(nuevo.insertId);
    }

    if (!usuario) {
      return res.status(500).json({ msg: "Error al recuperar el usuario." });
    }


    const roles = await conx.getRoles(usuario.id);
    if (roles.length === 0) {
      return res.status(403).json({ msg: "Usuario sin rol" });
    }

    const token = generarJWT_Roles(usuario.id, roles);

    let codigo = 200;
    let mensaje = "Sesión iniciada con Google.";
    if (cuentaNueva) {
      codigo = 201;
      mensaje = "Cuenta creada. Te hemos enviado tu contraseña inicial por correo.";
    }

    return res.status(codigo).json({
      msg: mensaje,
      usuario,
      img: usuario.img || img,
      cuentaNueva,
      token,
    });
  } catch (error) {
    console.error("Error en el acceso con Google:", error.code || error.name);
    return res.status(500).json({ msg: "Error en el servidor." });
  }
};
