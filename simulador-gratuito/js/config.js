/* ============================================================
   CONFIGURACIÓN DEL SIMULADOR — Pre Equinoccio
   Lo único que normalmente hace falta editar está aquí.
   ============================================================ */
window.CONFIG = {
  // Preguntas por área en cada intento (el banco tiene 30 por área)
  preguntasPorArea: 5,

  // Tiempo total de la evaluación, en minutos
  minutosTotales: 35,

  // WhatsApp institucional, en formato internacional sin "+" ni espacios
  whatsapp: '593985581849',

  // Dirección del Google Apps Script que guarda los resultados en una Hoja de cálculo.
  // Déjalo vacío ('') para no enviar nada; los resultados se quedan solo en el navegador del estudiante.
  // Instrucciones en LEEME.md, sección "Recibir los resultados".
  endpoint: '',

  // Áreas en el orden en que aparecen en la evaluación
  areas: [
    { id: 'verbal',      nombre: 'Razonamiento Verbal',          corto: 'Verbal',      color: '#6D3FB0' },
    { id: 'abstracto',   nombre: 'Razonamiento Lógico-Abstracto', corto: 'Lógico-Abs.', color: '#C2540C' },
    { id: 'numerico',    nombre: 'Razonamiento Numérico',        corto: 'Numérico',    color: '#0E7A6E' },
    { id: 'fisica',      nombre: 'Física',                       corto: 'Física',      color: '#1F5FB4' },
    { id: 'quimica',     nombre: 'Química',                      corto: 'Química',     color: '#B42F5A' },
    { id: 'matematicas', nombre: 'Matemáticas',                  corto: 'Matemáticas', color: '#0B1F4B' },
    { id: 'algebra',     nombre: 'Álgebra',                      corto: 'Álgebra',     color: '#8A6A12' },
    { id: 'geometria',   nombre: 'Geometría',                    corto: 'Geometría',   color: '#2E7D32' }
  ]
};
