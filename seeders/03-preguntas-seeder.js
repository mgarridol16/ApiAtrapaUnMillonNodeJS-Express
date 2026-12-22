import { preguntas } from '../helpers/preguntas.js';

export async function up({ context: queryInterface }) {
  const filas = [];

  
  for (let i = 0; i < preguntas.length; i++) {
    const item = preguntas[i];

    filas.push({
      enunciado: item['enunciado'],
      posibles_respuestas: JSON.stringify(item['posiblesRespuestas']),
      respuesta_correcta: item['respuestaCorrecta'],
      categoria: item['categoria'],
      dificultad: item['dificultad'],
    });
  }

  await queryInterface.bulkInsert('preguntas', filas, {});
}

export async function down({ context: queryInterface }) {
  await queryInterface.bulkDelete('preguntas', null, {});
}
