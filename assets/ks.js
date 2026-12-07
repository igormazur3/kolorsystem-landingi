/*
  Kolor System – data layer landingów.
  Każde ważne działanie klienta wysyła zdarzenie do window.dataLayer.
  Google Tag Manager (kontener już działający na kolorsystem.com.pl) odczytuje te zdarzenia
  i przekazuje je jako konwersje do GA4, Google Ads i Meta (Pixel / Conversions API).
  Do data layer NIE trafiają dane osobowe (imię, telefon), tylko informacja, że coś się stało.

  Zdarzenia używane na landingach:
    view_item        – obejrzenie produktu (Meta: ViewContent)
    add_to_cart      – dodanie zestawu / produktu do zapytania (Meta: AddToCart)
    generate_lead    – wysłanie formularza wyceny (Meta: Lead, Google Ads: konwersja główna)
    quiz_start, quiz_step, quiz_complete – postęp w kalkulatorze wyceny
    calculator_use   – użycie kalkulatora ilości
    stain_test       – interakcja z testem plamy
    checklist_complete, select_item, cta_click – zaangażowanie w advertorialu
    click_to_call    – kliknięcie w numer telefonu
*/
window.dataLayer = window.dataLayer || [];
(function () {
  var log = [], panel = null;
  function esc(t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; }
  function render() {
    if (!panel) return;
    panel.innerHTML = '<div style="font:700 12px Poppins,sans-serif;color:#8CFF50;margin-bottom:6px;letter-spacing:.04em">PODGLĄD DATA LAYER (widoczny tylko w makiecie)</div>' +
      (log.length ? log.map(function (o, i) {
        var p = {}; for (var k in o) if (k !== 'event') p[k] = o[k];
        return '<div style="padding:5px 0;' + (i ? 'border-top:1px solid #1d2435;opacity:.65' : '') + '">event: <b style="color:#8CFF50">' + esc(o.event) + '</b><br><span style="opacity:.85;overflow-wrap:anywhere;word-break:break-all">' + esc(JSON.stringify(p)).slice(0, 220) + '</span></div>';
      }).join('') : '<div style="opacity:.7">Kliknij coś na stronie, a tutaj zobaczysz zdarzenie, które dostaną Google i Meta.</div>');
  }
  function sync() { if (panel) panel.style.display = document.body.classList.contains('no-notes') ? 'none' : 'block'; }
  function mount() {
    panel = document.createElement('aside');
    panel.setAttribute('aria-live', 'polite');
    panel.setAttribute('aria-label', 'Podgląd zdarzeń data layer');
    panel.style.cssText = 'position:fixed;left:20px;bottom:20px;z-index:60;width:340px;max-width:calc(100vw - 40px);background:#040A17;color:#fff;border:3px solid #8CFF50;border-radius:6px;font:12px/1.5 ui-monospace,Menlo,Consolas,monospace;padding:12px 14px;box-shadow:5px 4px 0 #8CFF50';
    document.body.appendChild(panel);
    new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    sync(); render();
  }
  window.ksTrack = function (event, params) {
    var o = { event: event };
    if (params) for (var k in params) o[k] = params[k];
    if (o.ecommerce) window.dataLayer.push({ ecommerce: null });
    window.dataLayer.push(o);
    log.unshift(o); log = log.slice(0, 3); render();
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="tel:"]');
    if (a) window.ksTrack('click_to_call', { phone: a.getAttribute('href').slice(4), location: a.dataset.loc || 'strona' });
    var t = e.target.closest && e.target.closest('[data-toggle-notes]');
    if (t) {
      var off = document.body.classList.toggle('no-notes');
      t.textContent = off ? 'Pokaż opisy zmian' : 'Ukryj opisy zmian';
      t.setAttribute('aria-pressed', String(!off));
    }
  });
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
