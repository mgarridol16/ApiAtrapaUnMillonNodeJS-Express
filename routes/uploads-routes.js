import { Router } from 'express';
import { validarArchivoSubir } from '../middlewares/validar-archivo.js';
import { cargarArchivo } from '../controllers/uploads-controller.js';

export const router = Router();

router.post('/', validarArchivoSubir, cargarArchivo);
