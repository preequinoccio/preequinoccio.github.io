# Simulador de Admisión Universitaria — Pre Equinoccio

Simulador gratuito en línea: 40 preguntas (5 por área) tomadas al azar de un banco de 240, en 35 minutos.

## Contenido de la carpeta

| Archivo | Para qué sirve |
| --- | --- |
| `index.html` | La página del simulador |
| `css/estilos.css` | Diseño (colores institucionales) |
| `js/config.js` | **Configuración**: tiempo, preguntas por área, WhatsApp y envío de resultados |
| `js/app.js` | Funcionamiento del simulador |
| `js/banco/*.js` | Los bancos de preguntas, un archivo por área (30 preguntas cada uno) |
| `assets/` | Logo, emblema, favicon y Matty |
| `apps-script/Codigo.gs` | Código opcional para recibir los resultados en una Hoja de Google |

## Publicar en GitHub Pages

1. En GitHub, crea un repositorio nuevo y público (por ejemplo `simulador-gratuito`).
2. Pulsa **Add file → Upload files** y arrastra **todo el contenido** de esta carpeta (no la carpeta en sí: `index.html` debe quedar en la raíz del repositorio). Confirma con **Commit changes**.
3. Ve a **Settings → Pages**. En *Branch* elige `main` y la carpeta `/ (root)`. Guarda.
4. En uno o dos minutos la página queda en `https://preequinoccio.github.io/simulador-gratuito/` (cambia el final por el nombre que hayas dado al repositorio).

## Recibir los resultados en una Hoja de Google (opcional)

Sin este paso, cada resultado se queda solo en el navegador del estudiante.

1. Crea una Hoja de cálculo de Google nueva, por ejemplo «Resultados simulador gratuito».
2. Abre **Extensiones → Apps Script**, borra lo que haya y pega el contenido de `apps-script/Codigo.gs`. Guarda.
3. Pulsa **Implementar → Nueva implementación**. Tipo: **Aplicación web**. Ejecutar como: **Yo**. Quién tiene acceso: **Cualquier usuario**. Pulsa **Implementar** y autoriza los permisos.
4. Copia la **URL de la aplicación web** y pégala en `js/config.js`, en la línea `endpoint: ''`, entre las comillas.
5. Sube de nuevo `js/config.js` al repositorio.

Cada evaluación terminada agrega una fila con fecha, datos del estudiante, aciertos totales y aciertos por área. La hoja contiene nombres de menores de edad: mantenla privada. El simulador ya no pide la cédula; el colegio es opcional.

## Cambiar o agregar preguntas

Cada archivo de `js/banco/` tiene las preguntas de un área. En cada pregunta:

- `q` es el enunciado, `o` son las cuatro opciones y `e` es la explicación que se muestra en la revisión.
- **La primera opción siempre es la correcta.** El simulador las mezcla al mostrarlas.
- Para escribir una fracción: `[[numerador|denominador]]`. Para una raíz con barra: `√{x + 7}`.

Puedes agregar más preguntas a cualquier banco; el simulador toma 5 al azar de las que haya. Lógico-Abstracto dibuja sus figuras con código: para cambiarlas, conviene pedir ayuda.

## Ajustes rápidos en `js/config.js`

- `minutosTotales: 35` → tiempo total de la evaluación. Si cambias `preguntasPorArea`, ajusta también este valor.
- `preguntasPorArea: 5` → si lo subes a 10, la evaluación tendrá 80 preguntas.
- `whatsapp` → número al que llegan los mensajes de los botones del resultado.

## Modos del simulador

- **Modo prueba** (dirección normal): 35 minutos, sin ver respuestas hasta el final.
- **Modo repaso**: agrega `?modo=repaso` al final de la dirección
  (`https://edwiningav-gif.github.io/simulador-gratuito/?modo=repaso`). Sin reloj; al elegir una opción se muestra al instante si es correcta y la explicación. Solo pide el nombre y no envía resultados.
