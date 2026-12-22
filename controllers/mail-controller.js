import dotenv from "dotenv";
dotenv.config();

import { transporter } from "../helpers/mailer.js";

export const enviarCorreo = (req, res) => {

  let destinatario = process.env.MAIL_USERNAME;
  if (req.body && req.body.destinatario) {
    destinatario = req.body.destinatario;
  }

  
  const mailOptions = {
    from: process.env.MAIL_FROM_ADDRESS || process.env.MAIL_USERNAME,
    to: destinatario,
    subject: "Prueba de Nodemailer",
    text: "Esto es una prueba de nodemailer...",
    html:
      "<p><b>Hola</b>! Este es un <i>correo de prueba</i> enviado desde nodemailer.</p>",
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.log("Error al enviar el correo electrónico:", error);
      return res.status(500).json({ msg: "Correo NO enviado" });
    }
    console.log("Correo electrónico enviado exitosamente:", info.response);
    return res.status(200).json({ msg: "Correo enviado" });
  });
};


export async function enviarClaveInicialGoogle(correo, nombre, clave) {
  await transporter.sendMail({
    from: process.env.MAIL_FROM_ADDRESS || process.env.MAIL_USERNAME,
    to: correo,
    subject: "Tu contraseña inicial de Atrapa Millón",
    text: `Hola, ${nombre}.

Ya puedes entrar en Atrapa Millón con Google o con estos datos.

Correo: ${correo}
Contraseña: ${clave}

Guarda tu contraseña y no la compartas.`,
  });
}
