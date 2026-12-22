import { Router } from 'express';
import { body } from 'express-validator';
import { validarCampos } from '../middlewares/validar-campos.js';
import { register, login, googleSignin } from '../controllers/authController.js';

export const router = Router();

router.post('/register', [
  body('nombre', 'Nombre de 2 a 100 caracteres').isString().trim().isLength({ min: 2, max: 100 }),
  body('mail', 'Correo no válido').isString().trim().isEmail().isLength({ max: 150 }),
  body('clave', 'Escribe una contraseña').isString().notEmpty({ ignore_whitespace: true }),
  validarCampos
], register);

router.post('/login', [
  body('mail', 'Correo no válido').isString().trim().isEmail(),
  body('clave', 'Escribe una contraseña').isString().notEmpty({ ignore_whitespace: true }),
  validarCampos
], login);

router.post('/google', [
  body('id_token', 'Falta el token de Google').isString().trim().notEmpty(),
  validarCampos
], googleSignin);
