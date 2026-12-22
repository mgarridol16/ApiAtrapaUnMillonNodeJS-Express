import { preguntaPublica } from './juegoService.js';

function opcionesIncorrectas(opciones, correcta) {
  const incorrectas = [];
  for (const opcion of opciones) {
    if (opcion !== correcta) {
      incorrectas.push(opcion);
    }
  }
  return incorrectas;
}

export function aplicar5050(pregunta) {
  const opciones = preguntaPublica(pregunta).posibles_respuestas;
  const incorrectas = opcionesIncorrectas(opciones, pregunta.respuesta_correcta);
  const indice = Math.floor(Math.random() * incorrectas.length);
  const opcionesRestantes = [pregunta.respuesta_correcta, incorrectas[indice]];
  if (Math.random() < 0.5) {
    opcionesRestantes.reverse();
  }

  return { tipo: '50_50', opcionesRestantes };
}

export function aplicarPublico(pregunta) {
  let base = 36;
  if (pregunta.dificultad === 1) {
    base = 75;
  }
  if (pregunta.dificultad === 2) {
    base = 60;
  }
  if (pregunta.dificultad === 3) {
    base = 48;
  }

  const votosCorrecta = base + Math.floor(Math.random() * 9) - 4;
  const opciones = preguntaPublica(pregunta).posibles_respuestas;
  const incorrectas = opcionesIncorrectas(opciones, pregunta.respuesta_correcta);
  const porcentajes = {};
  for (const opcion of opciones) {
    porcentajes[opcion] = 0;
  }
  porcentajes[pregunta.respuesta_correcta] = votosCorrecta;


  for (let i = votosCorrecta; i < 100; i++) {
    const indice = Math.floor(Math.random() * incorrectas.length);
    const opcion = incorrectas[indice];
    porcentajes[opcion]++;
    if (porcentajes[opcion] === votosCorrecta - 1) {
      incorrectas.splice(indice, 1);
    }
  }
  return { tipo: 'PUBLICO', porcentajes };
}
