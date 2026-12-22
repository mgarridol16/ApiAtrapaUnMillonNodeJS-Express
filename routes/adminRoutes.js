import { Router } from 'express';
import { body } from 'express-validator';
import { esAdmin } from '../middlewares/esAdmin.js';
import { validarJWT } from '../middlewares/validarJWT.js';
import { validarCampos } from '../middlewares/validar-campos.js';
import controlador from '../controllers/adminController.js';

export const router = Router();

router.post('/admin/crearPregunta', [
  validarJWT,
  esAdmin,
  body('enunciado', 'Falta el enunciado').isString().trim().notEmpty(),
  body('categoria', 'Categoría de 2 a 80 caracteres').isString().trim().isLength({ min: 2, max: 80 }),
  body('posiblesRespuestas', 'Se necesitan cuatro opciones').isArray({ min: 4, max: 4 }),
  body('posiblesRespuestas.*', 'Opción no válida').isString().trim().isLength({ min: 1, max: 255 }),
  body('respuestaCorrecta', 'Indica la respuesta correcta').isString().trim().notEmpty(),
  body('dificultad', 'La dificultad debe estar entre 1 y 4').not().isArray().isInt({ min: 1, max: 4 }),
  validarCampos
], controlador.crearPregunta);
