/* Service worker kaydı. Android uygulamasında (Capacitor) dosyalar zaten cihazda olduğu için kaydedilmez. */
(function () {
  var native = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform();
  if (native || !("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) return;
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("service-worker.js").catch(function () {});
  });
})();
