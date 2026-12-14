/**
 * Recibe los resultados del simulador y los guarda en la hoja "Resultados".
 * Pega este código en Extensiones > Apps Script de una Hoja de cálculo de Google.
 * Instrucciones completas en LEEME.md.
 */
const HOJA = 'Resultados';
const COLUMNAS = ['fecha', 'nombre', 'cedula', 'colegio', 'aciertos', 'total', 'porcentaje', 'respondidas',
  'tiempo_seg', 'por_tiempo', 'salidas_pestana', 'verbal', 'abstracto', 'numerico', 'fisica', 'quimica',
  'matematicas', 'algebra', 'geometria', 'intento'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const datos = JSON.parse(e.postData.contents);
    const libro = SpreadsheetApp.getActiveSpreadsheet();
    let hoja = libro.getSheetByName(HOJA);
    if (!hoja) {
      hoja = libro.insertSheet(HOJA);
      hoja.appendRow(COLUMNAS);
      hoja.setFrozenRows(1);
    }
    const fila = COLUMNAS.map(function (c) {
      if (c === 'fecha') return new Date(datos.fecha);
      if (c === 'cedula') return "'" + String(datos.cedula || ''); // conserva el 0 inicial
      return datos[c] !== undefined ? datos[c] : '';
    });
    hoja.appendRow(fila);
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}
