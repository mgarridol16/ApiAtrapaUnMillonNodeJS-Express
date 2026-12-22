import { validationResult } from 'express-validator';

export function validarCampos(req, res, next) {
  const errores = validationResult(req);
  if (!errores.isEmpty()) {
    const primero = errores.array()[0];
    return res.status(400).json({ msg: primero.msg });
  }
  next();
}
