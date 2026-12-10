import express from 'express';
import cors from 'cors';
import {router as userRoutes} from '../routes/userRoutes.js';
import {router as authRoutes} from '../routes/authRoutes.js';

class Server {

    constructor() {
        this.app = express();
        this.usuariosPath = '/api/usuarios';
        this.authPath     = '/api/auth';

        //Middlewares
        this.middlewares();

        this.routes();

    }

    middlewares() {
        this.app.use(cors());
        this.app.use(express.json());
    }

    routes(){
        this.app.use(this.authPath , authRoutes);
        this.app.use(this.usuariosPath , userRoutes);
    }

    listen() {
        this.app.listen(process.env.PORT, () => {
            console.log(`Servidor escuchando en: ${process.env.PORT}`);
        })
    }
}

export {Server};
