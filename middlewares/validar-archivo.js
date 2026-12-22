const extensionesValidas = ['jpg', 'jpeg', 'png', 'gif'];
const mimesValidos = ['image/jpeg', 'image/png', 'image/gif'];

export function validarArchivoSubir(req, res, next) {
  if (!req.files || !req.files.archivo) {
    return res.status(400).json({ error: 'Falta el archivo' });
  }

  const archivo = req.files.archivo;
  if (Array.isArray(archivo) || Object.keys(req.files).length !== 1) {
    return res.status(400).json({ error: 'Elige una sola foto' });
  }

  if (!archivo.size) {
    return res.status(400).json({ error: 'La foto está vacía' });
  }

  const extension = archivo.name.split('.').pop().toLowerCase();
  if (!extensionesValidas.includes(extension) || !mimesValidos.includes(archivo.mimetype)) {
    return res.status(400).json({ error: 'Elige una imagen JPG, PNG o GIF' });
  }

  next();
}
