/* Carambeí Clínico — instalação como programa (PWA).
   Registra o service worker e oferece o botão "Instalar no computador"
   quando o Edge ou o Chrome permitem a instalação. */
(function () {
  'use strict';
  var inFrame = false;
  try { inFrame = window.self !== window.top; } catch (e) { inFrame = true; }
  var secure = location.protocol === 'https:' ||
    location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if (inFrame || !secure) return;

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }

  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) ||
    navigator.standalone === true;
  if (standalone) return;

  var KEY = 'cc-install-dismissed';
  function dismissed() {
    try { var t = Number(localStorage.getItem(KEY) || 0); return t && Date.now() - t < 30 * 864e5; }
    catch (e) { return false; }
  }

  var deferred = null, chip = null;

  function hide() { if (chip && chip.parentNode) chip.parentNode.removeChild(chip); chip = null; }

  function show() {
    if (chip || dismissed()) return;
    var css = document.createElement('style');
    css.textContent =
      '.cc-install{position:fixed;right:16px;bottom:16px;z-index:60;display:flex;align-items:stretch;' +
      'border-radius:999px;background:#1360c5;color:#fff;box-shadow:0 6px 20px rgba(11,52,112,.35);' +
      'font:600 14px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;overflow:hidden}' +
      '.cc-install button{all:unset;cursor:pointer;padding:11px 14px;display:flex;align-items:center;gap:8px}' +
      '.cc-install button:focus-visible{outline:3px solid #fff;outline-offset:-3px}' +
      '.cc-install .cc-x{padding:11px 13px 11px 4px;opacity:.8;font-size:18px;line-height:1}' +
      '.cc-install button:hover{background:rgba(255,255,255,.14)}' +
      '@media print{.cc-install{display:none}}';
    document.head.appendChild(css);
    chip = document.createElement('div');
    chip.className = 'cc-install';
    chip.setAttribute('role', 'region');
    chip.setAttribute('aria-label', 'Instalar o Carambeí Clínico');
    var go = document.createElement('button');
    go.type = 'button';
    go.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0 4-4m-4 4-4-4M5 19h14"/></svg>Instalar no computador';
    go.addEventListener('click', function () {
      if (!deferred) return;
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; hide(); }).catch(function () {});
    });
    var x = document.createElement('button');
    x.type = 'button';
    x.className = 'cc-x';
    x.setAttribute('aria-label', 'Dispensar');
    x.textContent = '×';
    x.addEventListener('click', function () {
      try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
      hide();
    });
    chip.appendChild(go);
    chip.appendChild(x);
    document.body.appendChild(chip);
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
  });
  window.addEventListener('appinstalled', function () { deferred = null; hide(); });
})();
