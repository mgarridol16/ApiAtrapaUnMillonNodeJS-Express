import { OAuth2Client } from 'google-auth-library';
import dotenv from 'dotenv';
dotenv.config();

const getClient = () => {
  const googleClientId = process.env.GOOGLE_CLIENT_ID;
  if (!googleClientId) {
    throw new Error('GOOGLE_CLIENT_ID no está configurada');
  }
  return new OAuth2Client(googleClientId);
};

export const googleVerify = async (idToken = '') => {
  if (!idToken) {
    throw new Error('El token de identificación (idToken) no fue proporcionado.');
  }

  const ticket = await getClient().verifyIdToken({
    idToken,
    audience: process.env.GOOGLE_CLIENT_ID
  });

  const payload = ticket.getPayload();
  if (!payload) {
    throw new Error('El payload del token no contiene información válida.');
  }

  const { name: nombre = '', picture: img = '', email: correo = '' } = payload;
  if (!correo || payload.email_verified !== true) {
    throw new Error('Google debe verificar el correo de la cuenta.');
  }

  return { nombre, img, correo };
};
