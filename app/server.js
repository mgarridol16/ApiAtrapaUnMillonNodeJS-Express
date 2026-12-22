import 'dotenv/config';
import { router as uploadsRoutes } from '../routes/uploads-routes.js';
import express from 'express';
import fileUpload from 'express-fileupload';
import { validarJWT } from '../middlewares/validarJWT.js';
import cors from 'cors';
import mongoose from 'mongoose';
import { createClient } from '@redis/client';
import { createServer } from 'http';
import { Server as SocketIO } from 'socket.io';
import { router as userRoutes } from '../routes/userRoutes.js';
import { router as adminRoutes } from '../routes/adminRoutes.js';
import { router as authRoutes } from '../routes/authRoutes.js';
import { router as mailRoutes } from '../routes/mail-routes.js';
import { socketController } from '../controllers/websocket-controller.js';

class Server {
  constructor() {
    this.app = express();
    this.http = createServer(this.app);
    this.serverWebSocket = this.http;
    if (process.env.WEBSOCKETPORT && process.env.WEBSOCKETPORT !== process.env.PORT) {
      this.serverWebSocket = createServer(this.app);
    }
    this.io = new SocketIO(this.serverWebSocket, { cors: { origin: '*' } });

    this.middlewares();
    this.conectarMongoose();
    this.conectarRedis();
    this.routes();
    this.sockets();
  }

  middlewares() {
    this.app.use(cors());
    this.app.use(express.json());
  }

  async conectarMongoose() {
    try {
      await mongoose.connect(process.env.MONGO_URI);
      console.log('Conectado a MongoDB');
    } catch (error) {
      console.log('Error al conectar a MongoDB', error.message);
    }
  }

  async conectarRedis() {
    this.redisClient = createClient({
      socket: {
        host: process.env.REDIS_HOST,
        port: Number(process.env.REDIS_PORT),
        reconnectStrategy: false
      }
    });
    this.redisClient.on('error', () => console.log('Redis no disponible'));
    try {
      await this.redisClient.connect();
      console.log('Conectado a Redis');
    } catch {
      console.log('El ranking se consultará directamente en MongoDB');
    }
  }

  routes() {
    this.app.use('/api/auth', authRoutes);
    this.app.use('/api/usuarios', adminRoutes);

    this.app.locals.redis = this.redisClient;
    this.app.locals.io = this.io;
    this.app.use('/api/usuarios/user', userRoutes);

    this.app.use('/api/uploads', validarJWT, fileUpload(), uploadsRoutes);
    this.app.use('/api/mail', mailRoutes);
  }

  sockets() {
    this.io.on('connection', socket => socketController(socket, this.io));
  }

  listen() {
    if (this.serverWebSocket !== this.http) {
      this.serverWebSocket.listen(Number(process.env.WEBSOCKETPORT));
    }
    this.http.listen(process.env.PORT, () => {
      console.log('Servidor escuchando en el puerto ' + process.env.PORT);
    });
  }
}

export { Server };
