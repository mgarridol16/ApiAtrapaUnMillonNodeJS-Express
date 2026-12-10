import { response, request } from "express";
import { ConexionBasica } from "../database/connectionBasica.js";
import { generarJWT, generarJWT_Roles } from "../helpers/generate_jwt.js";

const crypto = require('crypto');

function hashPassword(password) {
    const salt = 'miSaltPersonalizado';

    return crypto.pbkdf2Sync(
        password,
        salt,
        100000,
        64,
        'sha512'
    ).toString('hex');
}

export const login = async (req = request, res = response) => {
  const { mail, clave } = req.body;
  if (!mail || !clave) {
    return res.status(400).json({ error: "Faltan datos obligatorios" });
  }

  try{
    const conx = new ConexionBasica();

    const usuario = await conx.getUserLogin(mail, clave);

    if(usuario) {
        const rolesDelUser = await conx.getRoles(usuario.id);
        if(rolesDelUser){
          const token = generarJWT_Roles(usuario.id, rolesDelUser);
          console.log(token);
          res.status(200).json({usuario, token});
        }else{
          res.status(400).json({ msg: "Error al coger los roles del usuario" });
        }
    }else{
        res.status(400).json({ msg: "El usuario no esta registrado" });
    }

  }catch(error){
    console.log(error);
    res.status(500).json({ msg: "Error en el servidor." });
  }
};

export const register = async (req = request, res = response) => {


  const {nombre, mail, clave, tlf, edad} = req.body;
  if (!nombre || !mail || !clave || !tlf || !edad) {
    return res.status(400).json({ error: "Faltan datos obligatorios" });
  }

  try{
    const conx = new ConexionBasica();
    const userExiste = await conx.getUsuarioRegistrado(nombre, tlf)

      console.log(userExiste);
      if(!userExiste){
        res.status(400).json({"error" : "ya existe el usuario"});
      }

      const registrarUser = await conx.registrarUsuario(nombre, mail, hashPassword(clave), tlf, edad);
      if(registrarUser){
        console.log("se ha registrado el usuario");
        const idDelUserCreado = resultado.insertId; // lo he buscacdo en internet para ver como coger el id que me genera el autoincrementado
        const usuarioRegistrado = await conx.getUsuario(idDelUserCreado);
        if(usuarioRegistrado){
          const token = generarJWT_Roles(usuarioRegistrado.id, ['User']);
          console.log(token);
          res.status(200).json({ usuarioRegistrado, token });
        }else{
          res.status(500).json({ msg: "Error al crear el token del usuario"});
        }
      }else{
        res.status(500).json({ msg: "Error al registrar el usuario"});
      }



  }catch (error) {
    console.log(error);
    res.status(500).json({ msg: "Error en el servidor." });
  }

}
