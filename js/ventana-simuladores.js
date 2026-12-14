/* Ventana "Elige tu simulador": botón Cerrar.
   Si hay otra pestaña de la web del Pre abierta, cierra esta ventana.
   Si no la hay (o el navegador no deja cerrarla), lleva a la página principal. */
(function () {
  'use strict';
  var btn = document.getElementById('vs-cerrar');
  if (!btn) return;
  btn.addEventListener('click', function () {
    var hayWeb = false, canal = null;
    try {
      canal = new BroadcastChannel('pre-equinoccio-web');
      canal.onmessage = function (e) { if (e.data === 'hay-web') hayWeb = true; };
      canal.postMessage('¿hay-web?');
    } catch (err) { /* sin BroadcastChannel: se va a la página principal */ }
    btn.disabled = true;
    setTimeout(function () {
      if (canal) canal.close();
      if (hayWeb) {
        window.close();
        // Si el navegador no permitió cerrarla, seguimos en esta ventana
        setTimeout(function () { location.href = 'index.html'; }, 400);
      } else {
        location.href = 'index.html';
      }
    }, 350);
  });
})();
