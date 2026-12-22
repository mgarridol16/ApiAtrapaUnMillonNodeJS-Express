import { Router } from 'express';
import { body, param } from 'express-validator';
import controlador from '../controllers/userController.js';
import { misEstadisticas, preguntasFalladas, porcentajeAciertos } from '../controllers/estadisticasController.js';
import { validarJWT } from '../middlewares/validarJWT.js';
import { esUser } from '../middlewares/esUser.js';
import { validarCampos } from '../middlewares/validar-campos.js';

export const router = Router();

router.use(validarJWT, esUser);

router.get('/consultarPuntuacion/:id', [
  param('id', 'ID no válido').isInt({ min: 1 }),
  validarCampos
], controlador.consultarPuntuacion);

router.get('/comenzarPartida/:id', [
  param('id', 'ID no válido').isInt({ min: 1 }),
  validarCampos
], controlador.comenzarPartida);

router.get('/obtenerPreguntaAleatoria/:id', [
  param('id', 'ID no válido').isInt({ min: 1 }),
  validarCampos
], controlador.obtenerPreguntaAleatoria);

router.post('/enviarRespuesta/:id', [
  param('id', 'ID no válido').isInt({ min: 1 }),
  body('respuesta', 'Escribe una respuesta').isString().notEmpty({ ignore_whitespace: true }),
  body('preguntaId', 'Pregunta no válida').optional().isInt({ min: 1 }).toInt(),
  validarCampos
], controlador.enviarRespuesta);

router.post('/utilizarComodin/:id', [
  param('id', 'ID no válido').isInt({ min: 1 }),
  body('tipo', 'Comodín desconocido').isString().isIn(['50_50', 'PUBLICO', 'SEGUNDA_OPORTUNIDAD', 'LLAMADA']),
  validarCampos
], controlador.utilizarComodin);

router.put('/finalizarPartida/:id', [
  param('id', 'ID no válido').isInt({ min: 1 }),
  validarCampos
], controlador.finalizarPartida);

router.get('/ranking', controlador.ranking);
router.get('/premiosAcumulados', controlador.premiosAcumulados);
router.get('/misEstadisticas', misEstadisticas);
router.get('/preguntasFalladas', preguntasFalladas);
router.get('/porcentajeAciertos', porcentajeAciertos);
