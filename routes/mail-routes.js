import { Router } from 'express';
import { body } from 'express-validator';
import { validarJWT } from '../middlewares/validarJWT.js';
import { esAdmin } from '../middlewares/esAdmin.js';
import { validarCampos } from '../middlewares/validar-campos.js';
import { enviarCorreo } from '../controllers/mail-controller.js';

export const router = Router();

router.post('/', [
  validarJWT,
  esAdmin,
  body('destinatario', 'Correo no válido').optional().isString().trim().isEmail(),
  validarCampos
], enviarCorreo);
