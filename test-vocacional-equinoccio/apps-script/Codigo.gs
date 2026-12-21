/* =====================================================================
   REGISTRO DE RESULTADOS – TEST VOCACIONAL PRE EQUINOCCIO
   Google Apps Script vinculado a una hoja de Google Sheets.

   Qué hace cada vez que un estudiante termina el test:
   1. Agrega una fila con sus datos y resultados en la pestaña "Resultados".
   2. Envía un correo de aviso a CORREO_AVISO con el resumen y dos botones
      de WhatsApp para mandar el informe al estudiante y a su representante.
      El correo lleva adjunto el informe del estudiante en PDF.

   Si falta un celular, el resultado llega igual, marcado "SIN CELULAR". Si después
   el estudiante agrega el número, se completa la misma fila y llega otro correo.

   Protección de datos (LOPDP):
   - "Promociones estudiante" = lo que marcó el estudiante en la casilla opcional.
     Solo a quienes dicen "Sí" se les puede invitar a simuladores u ofrecer cursos.
   - "Promociones representante" empieza en "Pendiente": el estudiante no puede
     aceptar por su representante. El mensaje del informe le pregunta si quiere
     recibir invitaciones; cambia la celda a "Sí" o "No" según lo que responda.
   - Si alguien responde "NO" o pide borrar sus datos, actualiza o borra su fila.
   - Los datos se conservan hasta 2 años (así lo dice el aviso de privacidad).

   La hoja se descarga como Excel en: Archivo → Descargar → Microsoft Excel (.xlsx).
   ===================================================================== */

const CORREO_AVISO = "edwiningav@gmail.com";
const NOMBRE_HOJA = "Resultados";

const AREAS = [
  ["R", "Realista"], ["I", "Investigador"], ["A", "Artístico"],
  ["S", "Social"], ["E", "Emprendedor"], ["C", "Convencional"]
];
const APTITUDES = [["V", "Verbal"], ["N", "Numérico"], ["L", "Lógico-abstracto"]];

const ENCABEZADOS = [
  "Fecha y hora", "Nombre y apellido", "Celular estudiante", "Celular representante",
  "Colegio", "Curso", "Código Holland", "Áreas principales"
].concat(AREAS.map(function (a) { return "Interés " + a[1] + " (%)"; }))
 .concat(APTITUDES.map(function (a) { return "Aptitud " + a[1]; }))
 .concat(["Carreras sugeridas", "WhatsApp estudiante", "WhatsApp representante",
          "Acepta aviso de privacidad", "Declara 15+ o autorización del representante",
          "Promociones estudiante", "Promociones representante",
          "Fecha de autorización", "ID"]);

/* ---------------------------------------------------------------------
   Punto de entrada: el test envía aquí los datos (POST).
   --------------------------------------------------------------------- */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);
    const error = validar(d);
    if (error) return salida({ ok: false, error: error });

    const hoja = obtenerHoja();
    d.telefono = d.telefono || "";
    d.telefonoRep = d.telefonoRep || "";

    const previa = filaRegistrada(hoja, d.id);
    if (previa) {
      // Ya estaba registrado: solo se completan los celulares que faltaban
      const antes = hoja.getRange(previa, 3, 1, 2).getDisplayValues()[0];
      const agrega = (!antes[0] && d.telefono) || (!antes[1] && d.telefonoRep);
      if (!agrega) return salida({ ok: true, duplicado: true });
      d.telefono = antes[0] || d.telefono;
      d.telefonoRep = antes[1] || d.telefonoRep;
      escribirCelulares(hoja, previa, d);
      enviarCorreo(d, true);
      return salida({ ok: true, actualizado: true });
    }

    hoja.appendRow(construirFila(d));
    escribirCelulares(hoja, hoja.getLastRow(), d);
    enviarCorreo(d, false);
    return salida({ ok: true });
  } catch (err) {
    console.error(err);
    return salida({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/* Celulares como texto (para no perder el 0 inicial) y enlaces de WhatsApp. */
function escribirCelulares(hoja, fila, d) {
  hoja.getRange(fila, 3, 1, 2).setNumberFormat("@").setValues([[d.telefono, d.telefonoRep]]);
  const enlace = function (celular, paraRep) {
    return celular
      ? textoConEnlace("Enviar informe", enlaceWhatsApp(celular, mensajeInforme(d, paraRep)))
      : SpreadsheetApp.newRichTextValue().setText("Sin celular").build();
  };
  const colWa = ENCABEZADOS.indexOf("WhatsApp estudiante") + 1;
  hoja.getRange(fila, colWa, 1, 2).setRichTextValues([[enlace(d.telefono, false), enlace(d.telefonoRep, true)]]);
}

/* Para comprobar que el enlace funciona desde el navegador. */
function doGet() {
  return salida({ ok: true, mensaje: "Registro del Test Vocacional Equinoccio activo." });
}

/* ---------------------------------------------------------------------
   PRUEBA: ejecútala una vez desde el editor (botón ▶ Ejecutar).
   Pide los permisos, crea la pestaña y envía un correo de ejemplo.
   Luego puedes borrar la fila de prueba.
   --------------------------------------------------------------------- */
function prueba() {
  const ejemplo = {
    id: "PRUEBA-" + Date.now(),
    fecha: new Date().toISOString(),
    nombre: "Estudiante de Prueba",
    telefono: "0987654321",
    telefonoRep: "0991234567",
    colegio: "U.E. de Prueba",
    curso: "3.º BGU",
    autoriza: "Sí",
    edad15: "Sí",
    promociones: "Sí",
    fechaAutorizacion: new Date().toISOString(),
    codigo: "S-A-I",
    areasPrincipales: "Social, Artístico, Investigador",
    carreras: "Social: Psicología, Educación Inicial, Trabajo Social, Enfermería",
    interesR: 30, interesI: 60, interesA: 70, interesS: 90, interesE: 40, interesC: 20,
    aptitudV: "5/6 (Alto)", aptitudN: "3/6 (Medio)", aptitudL: "2/6 (En desarrollo)"
  };
  const respuesta = doPost({ postData: { contents: JSON.stringify(ejemplo) } });
  console.log(respuesta.getContent());
}

/* ---------------------------------------------------------------------
   PREPARAR LA HOJA (ejecútala una vez desde el editor: ▶ Ejecutar).
   - Agrega al final las columnas "Fecha de respuesta / cambio de permiso" y "Notas".
   - Pone listas desplegables (Sí / No / Pendiente) y colores en las columnas de promociones.
   - Crea la pestaña "Para invitar", que se llena sola con quienes aceptaron invitaciones.
   Se puede volver a ejecutar sin problema.
   --------------------------------------------------------------------- */
const COLUMNAS_EXTRA = ["Fecha de respuesta / cambio de permiso", "Notas (bajas, pedidos, observaciones)"];
const NOMBRE_HOJA_INVITAR = "Para invitar";

function prepararHoja() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  const hoja = obtenerHoja();
  const maxFilas = Math.max(hoja.getMaxRows(), 1000);
  if (hoja.getMaxRows() < maxFilas) hoja.insertRowsAfter(hoja.getMaxRows(), maxFilas - hoja.getMaxRows());

  // 1. Columnas extra al final (después de "ID")
  const colExtra = ENCABEZADOS.length + 1;
  if (hoja.getMaxColumns() < colExtra + 1) hoja.insertColumnsAfter(hoja.getMaxColumns(), colExtra + 1 - hoja.getMaxColumns());
  hoja.getRange(1, colExtra, 1, 2).setValues([COLUMNAS_EXTRA])
    .setFontWeight("bold").setBackground("#C8962E").setFontColor("#0B1F4B").setWrap(true);
  hoja.getRange(2, colExtra, maxFilas - 1, 1).setNumberFormat("dd/mm/yyyy")
    .setDataValidation(SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(false).build());

  // 2. Listas desplegables y colores en las columnas de promociones
  const colEst = ENCABEZADOS.indexOf("Promociones estudiante") + 1;
  const colRep = ENCABEZADOS.indexOf("Promociones representante") + 1;
  const rangos = [hoja.getRange(2, colEst, maxFilas - 1, 1), hoja.getRange(2, colRep, maxFilas - 1, 1)];
  const lista = SpreadsheetApp.newDataValidation().requireValueInList(["Sí", "No", "Pendiente"], true).setAllowInvalid(false).build();
  rangos.forEach(function (r) { r.setDataValidation(lista); });
  const reglas = hoja.getConditionalFormatRules().filter(function (regla) {
    return !regla.getRanges().some(function (r) { return r.getColumn() === colEst || r.getColumn() === colRep; });
  });
  reglas.push(
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("Sí").setBackground("#D9F2E3").setFontColor("#13693A").setRanges(rangos).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("No").setBackground("#FDECEA").setFontColor("#9B2C22").setRanges(rangos).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("Pendiente").setBackground("#FBF3E2").setFontColor("#9A6F17").setRanges(rangos).build()
  );
  hoja.setConditionalFormatRules(reglas);

  // 3. Pestaña "Para invitar" (se actualiza sola; no se escribe en ella)
  let inv = libro.getSheetByName(NOMBRE_HOJA_INVITAR);
  if (!inv) inv = libro.insertSheet(NOMBRE_HOJA_INVITAR, 1);
  inv.clear();
  const L = function (n) { return letraColumna(n); };
  const R = "'" + NOMBRE_HOJA + "'!";
  const datos = R + "B2:" + L(ENCABEZADOS.indexOf("Curso") + 1); // B: Nombre ... F: Curso
  inv.getRange("A1").setValue("Estudiantes que aceptan invitaciones");
  inv.getRange("A2:D2").setValues([["Estudiante", "Celular del estudiante", "Colegio", "Curso"]]);
  ponerFormula(inv.getRange("A3"), '=IFERROR(CHOOSECOLS(FILTER(' + datos + ',' + R + L(colEst) + '2:' + L(colEst) + '="Sí"),1,2,4,5),"Todavía nadie")');
  inv.getRange("F1").setValue("Representantes que aceptan invitaciones");
  inv.getRange("F2:I2").setValues([["Estudiante", "Celular del representante", "Colegio", "Curso"]]);
  ponerFormula(inv.getRange("F3"), '=IFERROR(CHOOSECOLS(FILTER(' + datos + ',' + R + L(colRep) + '2:' + L(colRep) + '="Sí"),1,3,4,5),"Todavía nadie")');
  inv.getRange("A1:I1").setFontWeight("bold").setFontSize(12).setFontColor("#0B1F4B");
  [inv.getRange("A2:D2"), inv.getRange("F2:I2")].forEach(function (r) {
    r.setFontWeight("bold").setBackground("#0B1F4B").setFontColor("#FFFFFF");
  });
  inv.getRange("B:B").setNumberFormat("@");
  inv.getRange("G:G").setNumberFormat("@");
  inv.setFrozenRows(2);
  inv.setColumnWidths(1, 9, 170);
  inv.setColumnWidth(5, 30);
  inv.getRange("A1").setNote("Esta pestaña se llena sola con los \"Sí\" de la pestaña Resultados. No escribas aquí.");
  console.log("Hoja preparada.");
}

/* Escribe la fórmula con comas; si la configuración regional de la hoja
   usa punto y coma y sale #ERROR!, la vuelve a escribir con ";". */
function ponerFormula(celda, formula) {
  celda.setFormula(formula);
  SpreadsheetApp.flush();
  if (celda.getDisplayValue() === "#ERROR!") {
    celda.setFormula(formula.replace(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/g, ";"));
    SpreadsheetApp.flush();
  }
}

function letraColumna(n) {
  let s = "";
  while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
  return s;
}

/* ---------------------------------------------------------------------
   Utilidades
   --------------------------------------------------------------------- */
function validar(d) {
  if (!d || typeof d !== "object") return "sin datos";
  if (!d.id || String(d.id).length > 40) return "id";
  if (!d.nombre || String(d.nombre).trim().length < 3) return "nombre";
  // Los celulares pueden faltar, pero si vienen deben ser válidos
  if (d.telefono && !/^09\d{8}$/.test(d.telefono)) return "telefono";
  if (d.telefonoRep && !/^09\d{8}$/.test(d.telefonoRep)) return "telefonoRep";
  if (d.autoriza !== "Sí") return "sin autorización";
  if (d.edad15 !== "Sí") return "sin declaración de edad";
  return "";
}

function obtenerHoja() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let hoja = libro.getSheetByName(NOMBRE_HOJA);
  if (!hoja) hoja = libro.insertSheet(NOMBRE_HOJA, 0);
  if (hoja.getLastRow() === 0) {
    hoja.appendRow(ENCABEZADOS);
    hoja.getRange(1, 1, 1, ENCABEZADOS.length)
      .setFontWeight("bold").setBackground("#0B1F4B").setFontColor("#FFFFFF").setWrap(true);
    hoja.setFrozenRows(1);
    hoja.setFrozenColumns(2);
    hoja.getRange("C:D").setNumberFormat("@");
  }
  return hoja;
}

/* Número de fila donde está ese test, o 0 si es nuevo. */
function filaRegistrada(hoja, id) {
  if (hoja.getLastRow() < 2) return 0;
  const col = ENCABEZADOS.indexOf("ID") + 1;
  const celda = hoja.getRange(2, col, hoja.getLastRow() - 1, 1)
    .createTextFinder(String(id)).matchEntireCell(true).findNext();
  return celda ? celda.getRow() : 0;
}

function construirFila(d) {
  const fecha = d.fecha ? new Date(d.fecha) : new Date();
  const fila = [
    isNaN(fecha) ? new Date() : fecha,
    texto(d.nombre), "", "", texto(d.colegio), texto(d.curso),
    texto(d.codigo), texto(d.areasPrincipales)
  ];
  AREAS.forEach(function (a) { fila.push(numero(d["interes" + a[0]])); });
  APTITUDES.forEach(function (a) { fila.push(texto(d["aptitud" + a[0]])); });
  fila.push(texto(d.carreras), "", "", "Sí", "Sí",
            d.promociones === "Sí" ? "Sí" : "No", "Pendiente",
            d.fechaAutorizacion ? new Date(d.fechaAutorizacion) : "", texto(d.id));
  return fila;
}

/* Limpia el texto y evita que algo que empiece con = + - @ se lea como fórmula. */
function texto(v) {
  let t = String(v == null ? "" : v).replace(/[\r\n\t]+/g, " ").trim().slice(0, 400);
  if (/^[=+\-@]/.test(t)) t = "'" + t;
  return t;
}
function numero(v) {
  const n = Number(v);
  return isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : "";
}

function enlaceWhatsApp(celular, mensaje) {
  return "https://wa.me/593" + celular.slice(1) + "?text=" + encodeURIComponent(mensaje);
}
function textoConEnlace(etiqueta, url) {
  return SpreadsheetApp.newRichTextValue().setText(etiqueta).setLinkUrl(url).build();
}

/* Mensaje de WhatsApp con el informe (para el estudiante o el representante). */
function mensajeInforme(d, paraRepresentante) {
  const nombre = texto(d.nombre);
  const intereses = AREAS.map(function (a) { return a[1] + " " + numero(d["interes" + a[0]]) + " %"; }).join(", ");
  const aptitudes = APTITUDES.map(function (a) { return a[1] + " " + texto(d["aptitud" + a[0]]); }).join(", ");
  return [
    paraRepresentante
      ? "Buen día 👋 Le saluda el Preuniversitario Equinoccio. Le compartimos el informe del Test Vocacional de " + nombre + ":"
      : "¡Hola, " + nombre.split(" ")[0] + "! 👋 Te saluda el Preuniversitario Equinoccio. Este es el informe de tu Test Vocacional:",
    "",
    "• Código Holland: " + texto(d.codigo) + " (" + texto(d.areasPrincipales) + ")",
    "• Intereses: " + intereses,
    "• Aptitudes: " + aptitudes,
    "• Carreras sugeridas: " + texto(d.carreras),
    "",
    "Este test es orientativo. Para una orientación completa, le invitamos a conocer nuestra OVP + IA.",
    "",
    paraRepresentante
      ? "¿Desea que le avisemos de nuestros simuladores gratuitos y cursos de preparación? Responda SÍ para recibirlos o NO para que no le escribamos más."
      : (d.promociones === "Sí"
          ? "Te avisaremos de nuestros simuladores gratuitos y cursos. Si ya no quieres recibir mensajes, responde NO."
          : "Si quieres que te avisemos de nuestros simuladores gratuitos y cursos, responde SÍ."),
    "Aviso de privacidad y tus derechos: ecequinoccioedu@gmail.com",
    "“Juntos, aseguremos tu futuro” – Pre Equinoccio"
  ].join("\n");
}

function enviarCorreo(d, esActualizacion) {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  const esc = function (v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  };
  const filaTabla = function (k, v) {
    return '<tr><td style="padding:6px 10px;background:#E8EDF7;font-weight:bold;color:#0B1F4B">' + esc(k) +
           '</td><td style="padding:6px 10px">' + esc(v) + "</td></tr>";
  };
  const boton = function (url, etiqueta) {
    return '<a href="' + esc(url) + '" style="display:inline-block;margin:6px 6px 0 0;padding:10px 16px;background:#1FAF55;color:#fff;border-radius:10px;text-decoration:none;font-weight:bold">' + esc(etiqueta) + "</a>";
  };

  let tabla = filaTabla("Nombre", d.nombre) +
    filaTabla("Celular estudiante", d.telefono || "SIN CELULAR") +
    filaTabla("Celular representante", d.telefonoRep || "SIN CELULAR") +
    filaTabla("Colegio", d.colegio || "No indicado") +
    filaTabla("Curso", d.curso || "No indicado") +
    filaTabla("Código Holland", d.codigo + " (" + d.areasPrincipales + ")");
  AREAS.forEach(function (a) { tabla += filaTabla("Interés " + a[1], numero(d["interes" + a[0]]) + " %"); });
  APTITUDES.forEach(function (a) { tabla += filaTabla("Aptitud " + a[1], d["aptitud" + a[0]]); });
  tabla += filaTabla("Carreras sugeridas", d.carreras) +
    filaTabla("Acepta aviso de privacidad", "Sí") +
    filaTabla("Promociones estudiante", d.promociones === "Sí" ? "Sí (se le puede invitar)" : "No (solo enviar el informe)") +
    filaTabla("Promociones representante", "Pendiente: se le pregunta en el mensaje del informe");

  const html =
    '<div style="font-family:Arial,sans-serif;color:#3B4660;max-width:640px">' +
    '<h2 style="color:#0B1F4B;margin:0 0 4px">' + (esActualizacion ? "Celular agregado a un resultado del Test Vocacional" : "Nuevo resultado del Test Vocacional") + "</h2>" +
    '<p style="margin:0 0 12px">Preuniversitario Equinoccio</p>' +
    '<table style="border-collapse:collapse;width:100%;font-size:14px">' + tabla + "</table>" +
    (d.telefono || d.telefonoRep ? '<p style="margin:16px 0 4px"><strong>Enviar el informe por WhatsApp:</strong></p>' : "") +
    (d.telefono ? boton(enlaceWhatsApp(d.telefono, mensajeInforme(d, false)), "📱 Al estudiante") : "") +
    (d.telefonoRep ? boton(enlaceWhatsApp(d.telefonoRep, mensajeInforme(d, true)), "👨‍👩‍👧 Al representante") : "") +
    '<p style="margin:16px 0 0"><a href="' + esc(libro.getUrl()) + '">Abrir la hoja con todos los resultados</a></p>' +
    "</div>";

  let marca = "";
  if (!d.telefono && !d.telefonoRep) marca = " · SIN CELULAR";
  else if (!d.telefono) marca = " · SIN CELULAR DEL ESTUDIANTE";
  else if (!d.telefonoRep) marca = " · SIN CELULAR DEL REPRESENTANTE";
  if (esActualizacion) marca += " · CELULAR AGREGADO";

  // Si el PDF fallara, el correo sale igual, con un aviso y sin adjunto.
  let adjuntos = [], notaPdf = "📎 El informe del estudiante va adjunto en PDF.";
  try {
    adjuntos = [informePdf(d)];
  } catch (err) {
    console.error("No se pudo crear el PDF: " + err);
    notaPdf = "⚠️ No se pudo crear el PDF de este resultado. Los datos completos están en la tabla.";
  }

  MailApp.sendEmail({
    to: CORREO_AVISO,
    subject: "Test Vocacional · " + texto(d.nombre) + " · " + texto(d.codigo) + marca,
    htmlBody: '<p style="font-family:Arial,sans-serif;color:#0B1F4B;font-weight:bold">' + notaPdf + "</p>" + html,
    name: "Test Vocacional Equinoccio",
    attachments: adjuntos
  });
}

/* =====================================================================
   INFORME EN PDF (se adjunta al correo)
   Se arma como HTML sencillo y Google lo convierte a PDF. El conversor no
   pinta fondos: por eso el diseño usa bordes, texto de color y bloques.
   Si cambias carreras o descripciones en la web, cámbialas también aquí.
   ===================================================================== */
const INFO_AREAS = {
  R: {"nombre":"Realista","color":"#B4532F","descripcion":"Te gusta hacer cosas con tus manos y ver resultados concretos. Disfrutas trabajar con herramientas, máquinas, plantas o animales, y prefieres moverte antes que pasar todo el día detrás de un escritorio.","carreras":["Ingeniería Civil","Ingeniería Mecánica","Electricidad","Agronomía","Medicina Veterinaria","Ingeniería Ambiental","Geología","Tecnología Superior en Mecánica Automotriz"]},
  I: {"nombre":"Investigador","color":"#2A6AB0","descripcion":"Eres curioso: quieres saber el porqué de las cosas. Te gusta observar, investigar y resolver problemas que exigen pensar con calma, sobre todo en ciencias y matemáticas.","carreras":["Medicina","Bioquímica y Farmacia","Biotecnología","Biología","Física","Matemática","Química","Computación"]},
  A: {"nombre":"Artístico","color":"#7A4BB0","descripcion":"Tienes imaginación y necesitas expresarte. Te sientes a gusto creando algo nuevo con imágenes, sonidos, palabras o movimiento, y prefieres espacios con libertad antes que reglas rígidas.","carreras":["Arquitectura","Diseño Gráfico","Artes Plásticas","Música","Artes Escénicas","Cine","Comunicación","Diseño de Interiores"]},
  S: {"nombre":"Social","color":"#1F7D5B","descripcion":"Te nace ayudar. Disfrutas enseñar, escuchar y acompañar a otras personas, y te sientes bien cuando ves que tu apoyo cambió algo en la vida de alguien.","carreras":["Psicología","Enfermería","Educación Inicial","Educación Básica","Trabajo Social","Fisioterapia","Obstetricia","Pedagogía de la Actividad Física y Deporte"]},
  E: {"nombre":"Emprendedor","color":"#A86A0E","descripcion":"Te gusta tomar la iniciativa, convencer a otros y sacar adelante proyectos. Te motivan los retos, las metas claras y la idea de liderar un equipo o tener tu propio negocio.","carreras":["Administración de Empresas","Derecho","Mercadotecnia","Comercio Exterior","Economía","Turismo","Relaciones Internacionales","Ciencias Políticas"]},
  C: {"nombre":"Convencional","color":"#4F6186","descripcion":"Eres ordenado y confiable. Te sientes cómodo cuando hay un plan, reglas claras y datos que organizar, y eres de los que notan los errores que otros pasan por alto.","carreras":["Contabilidad y Auditoría","Finanzas","Estadística","Sistemas de Información","Administración Pública","Ingeniería Industrial","Tecnología Superior en Contabilidad","Tecnología Superior en Administración"]}
};

function informePdf(d) {
  const nombre = texto(d.nombre).replace(/[\\/:*?"<>|]/g, " ").replace(/\s+/g, " ").trim();
  return Utilities.newBlob(informeHtml(d), "text/html", "informe.html")
    .getAs("application/pdf")
    .setName("Informe Test Vocacional - " + nombre + ".pdf");
}

function informeHtml(d) {
  const esc = function (v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  };
  let f = d.fecha ? new Date(d.fecha) : new Date();
  if (isNaN(f)) f = new Date();
  const fecha = Utilities.formatDate(f, "America/Guayaquil", "dd/MM/yyyy");
  const seccion = function (t) {
    return '<p style="margin:12px 0 5px;font-size:12pt;font-weight:bold;color:#0B1F4B">' + t + "</p>";
  };

  let h = '<html><head><meta charset="utf-8"><style>@page{size:A4;margin:12mm}' +
    "body{font-family:Arial,sans-serif;font-size:9.5pt;color:#1d2740;margin:0}" +
    "table{width:100%;border-collapse:collapse}td{vertical-align:top}</style></head><body>";

  // Encabezado
  h += '<table style="border-bottom:3px solid #C8962E"><tr><td style="width:160px;padding-bottom:8px">' +
    '<img src="' + LOGO_PDF + '" width="150" height="110"></td>' +
    '<td style="padding:0 0 8px 10px;vertical-align:middle"><div style="font-size:16pt;font-weight:bold;color:#0B1F4B">Resultado del Test Vocacional</div>' +
    '<div style="font-size:8.5pt;color:#4a5570">Preuniversitario Equinoccio · Intereses (RIASEC de Holland) y aptitudes</div></td></tr></table>';

  // Datos del estudiante
  h += '<table style="margin-top:8px"><tr><td style="width:55%"><b>Nombre:</b> ' + esc(texto(d.nombre)) +
    "<br><b>Colegio:</b> " + esc(texto(d.colegio) || "No indicado") + "</td><td><b>Curso:</b> " + esc(texto(d.curso) || "No indicado") +
    "<br><b>Fecha:</b> " + fecha + "</td></tr></table>";

  // Código Holland
  h += '<table style="margin-top:10px;border:2px solid #0B1F4B"><tr><td style="padding:8px 12px">' +
    '<span style="font-size:8.5pt;color:#4a5570">CÓDIGO HOLLAND</span><br><span style="font-size:20pt;font-weight:bold;color:#A8741A">' +
    esc(texto(d.codigo).replace(/-/g, " – ")) + '</span></td><td style="padding:8px 12px;vertical-align:middle;font-size:11pt;font-weight:bold;color:#0B1F4B">' +
    esc(texto(d.areasPrincipales)) + "</td></tr></table>";

  // Intereses
  h += seccion("Intereses por área") + "<table>";
  AREAS.forEach(function (a) {
    const v = numero(d["interes" + a[0]]) || 0, n = Math.round(v / 2.5);
    h += '<tr><td style="width:140px;padding:2px 0;white-space:nowrap;font-weight:bold;color:#0B1F4B">' + a[0] + " · " + a[1] + "</td>" +
      '<td style="padding:2px 0;font-size:8pt;white-space:nowrap"><span style="color:' + INFO_AREAS[a[0]].color + '">' + "█".repeat(n) +
      '</span><span style="color:#DDE3EF">' + "█".repeat(40 - n) + "</span></td>" +
      '<td style="width:50px;padding:2px 0;text-align:right;font-weight:bold;color:#0B1F4B">' + v + " %</td></tr>";
  });
  h += "</table>";

  // Aptitudes
  h += seccion("Aptitudes (muestra de 18 ejercicios)") + "<table><tr>";
  APTITUDES.forEach(function (a) {
    h += '<td style="width:33%;border:1px solid #d5dcea;border-left:5px solid #C8962E;padding:6px 10px"><b style="color:#0B1F4B">Razonamiento ' +
      a[1].toLowerCase() + '</b><br><span style="font-size:11pt;font-weight:bold;color:#0B1F4B">' + esc(texto(d["aptitud" + a[0]])) + "</span></td>";
  });
  h += "</tr></table>";

  // Áreas principales (pueden ser más de 3 si hay empates)
  const letras = String(d.codigo || "").split(/[^RIASEC]+/).filter(function (l) { return INFO_AREAS[l]; });
  h += seccion("Áreas principales y carreras sugeridas");
  for (let i = 0; i < letras.length; i += 3) {
    const grupo = letras.slice(i, i + 3);
    h += '<table style="margin-bottom:6px;page-break-inside:avoid"><tr>';
    grupo.forEach(function (l) {
      const x = INFO_AREAS[l];
      h += '<td style="width:33%;border:1px solid #d5dcea;border-top:6px solid ' + x.color + ';padding:7px 9px">' +
        '<div style="font-size:10.5pt;font-weight:bold;color:' + x.color + '">' + l + " · " + x.nombre + " (" + numero(d["interes" + l]) + " %)</div>" +
        '<div style="font-size:8.5pt;margin:4px 0 5px">' + x.descripcion + "</div>" +
        '<div style="font-size:8.5pt">• ' + x.carreras.join("<br>• ") + "</div></td>";
    });
    for (let k = grupo.length; k < 3; k++) h += '<td style="width:33%"></td>';
    h += "</tr></table>";
  }

  // Aviso y pie
  h += '<p style="margin:10px 0;border-left:5px solid #C8962E;padding:3px 0 3px 9px;font-size:8.5pt;font-weight:bold">' +
    "Este test es orientativo y no reemplaza una evaluación vocacional completa con un profesional. En el Pre Equinoccio te acompañamos con nuestra OVP + IA. “Juntos, aseguremos tu futuro”.</p>" +
    '<p style="margin:0;border-top:1px solid #d5dcea;padding-top:5px;font-size:7.5pt;color:#4a5570;text-align:center"><b>Preuniversitario Equinoccio</b> · Cacha XV N5-174 y Capitán Geovanny Calles, Plaza Apolo, tercer piso, Cuatro Esquinas, Calderón, Quito<br>' +
    "Instagram @preuequinoccio2026 · TikTok @pre.equinoccio · ecequinoccioedu@gmail.com</p>";
  return h + "</body></html>";
}

/* Logo del informe (imagen incrustada). */
const LOGO_PDF = "data:image/jpeg;base64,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";

function salida(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
