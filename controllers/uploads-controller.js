import { ConexionBasica } from '../database/connectionBasica.js';
import { subirArchivo } from '../helpers/funciones-cloudinary.js';

const db = new ConexionBasica();

export async function cargarArchivo(req, res) {
  try {
    if (
      !process.env.CLOUDINARY_CLOUD_NAME ||
      !process.env.CLOUDINARY_API_KEY ||
      !process.env.CLOUDINARY_API_SECRET
    ) {
      return res.status(503).json({ error: 'Faltan credenciales de Cloudinary' });
    }

    const { secure_url, public_id } = await subirArchivo(req.files, req.idToken);
    await db.actualizarFoto(req.idToken, secure_url);
    res.json({ secure_url, public_id });
  } catch {
    res.status(502).json({ error: 'Error subiendo el archivo' });
  }
}
