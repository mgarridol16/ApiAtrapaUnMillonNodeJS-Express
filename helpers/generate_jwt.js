import jwt from 'jsonwebtoken';
import 'dotenv/config';

export function generarJWT_Roles(uid, roles) {
  return jwt.sign({ uid, roles }, process.env.SECRETORPRIVATEKEY, { expiresIn: '4h' });
}
