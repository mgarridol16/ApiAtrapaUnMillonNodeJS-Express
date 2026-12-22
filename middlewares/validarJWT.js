import jwt from 'jsonwebtoken';
import 'dotenv/config';

export function leerToken(token) {
  try {
    const { uid, roles } = jwt.verify(token, process.env.SECRETORPRIVATEKEY);
    if (!Number.isSafeInteger(uid) || uid < 1 || !Array.isArray(roles)) {
      return null;
    }
    return { uid, roles };
  } catch {
    return null;
  }
}

export function validarJWT(req, res, next) {
  const token = req.header('x-token');
  if (!token) {
    return res.status(401).json({ msg: 'Falta el token' });
  }

  const datos = leerToken(token);
  if (!datos) {
    return res.status(401).json({ msg: 'Token no válido' });
  }

  req.idToken = datos.uid;
  req.roles = datos.roles;
  next();
}
