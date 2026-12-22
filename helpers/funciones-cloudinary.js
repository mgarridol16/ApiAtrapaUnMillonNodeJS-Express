import 'dotenv/config';
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

export async function subirArchivo(files, id) {
  const archivo = files.archivo;
  
  const dataUrl = 'data:' + archivo.mimetype + ';base64,' + archivo.data.toString('base64');
  return cloudinary.uploader.upload(dataUrl, {
    folder: 'atrapaMillon/perfiles',
    public_id: 'usuario_' + id,
    overwrite: true,
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif']
  });
}
