import { Router } from 'express';
import controladorUser from '../controllers/userController.js';
import { esAdmin } from '../middlewares/esAdmin.js';
import { validarJWT } from '../middlewares/validarJWT.js';
import  * as authController from '../controllers/authController.js';
import { esUser } from '../middlewares/esUser.js';
import controladorAdmin from '../controllers/adminController.js';

export const router = Router();

router.use('/user', [validarJWT,esUser]);
router.route('/user')
    .get('/roles', controladorUser.rolesGet)
    .post('/jugar', controladorUser.accesoPost);




router.use('/admin', [validarJWT,esAdmin]);
router.route('/admin')
    .get('/obtenerUsuarios', controladorAdmin.usuariosGet)
    .post(controlador.accesoPost);

router.post('/register', authController.register);
router.post('/login', authController.login);
