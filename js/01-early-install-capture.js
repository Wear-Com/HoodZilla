/* FILE: js/01-early-install-capture.js — يلتقط beforeinstallprompt بدري (في الـ head) */
/* أ-11: التقاط حدث التثبيت بدري قبل ما السكربتات الكبيرة تتحمّل */
window.__hzdp = null; window.__hzdpT = null; var __hzT0 = Date.now();
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); window.__hzdp = e; if (!window.__hzdpT) window.__hzdpT = Date.now() - __hzT0; });
window.addEventListener('appinstalled', function () { window.__hzdp = null; });
/* تشخيص التثبيت (5-هـ): افتح الموقع بـ ?diag=install وهيظهر صندوق بنتيجة الفحص. مبيشتغلش من غير الرابط ده */
(function () {
  try { if (!/[?&]diag=install(&|$)/.test(location.search)) return; } catch (e) { return; }
  var out = {}, box = null;
  function put() {
    if (!box) { if (!document.body) return; box = document.createElement('pre'); box.style.cssText = 'position:fixed;left:6px;right:6px;bottom:6px;max-height:60vh;overflow:auto;z-index:2147483647;background:#111;color:#9f9;font:11px/1.5 monospace;padding:8px;border:1px solid #9f9;border-radius:8px;white-space:pre-wrap;direction:ltr;text-align:left'; box.onclick = function () { try { navigator.clipboard.writeText(box.textContent); } catch (e) {} }; document.body.appendChild(box); }
    out.beforeinstallprompt = window.__hzdpT != null ? 'جه بعد ' + window.__hzdpT + ' ms' : 'مجاش لحد دلوقتي (' + (Date.now() - __hzT0) + ' ms)';
    box.textContent = 'HZ install diag (دوس عليه لنسخ النتيجة)\n' + Object.keys(out).map(function (k) { return k + ': ' + out[k]; }).join('\n');
  }
  out.UA = navigator.userAgent; out.secure = String(window.isSecureContext); out.url = location.origin + location.pathname;
  try { out.standalone = String(window.navigator.standalone === true || (matchMedia && matchMedia('(display-mode: standalone)').matches)); } catch (e) {}
  out.getInstalledRelatedApps = String(!!navigator.getInstalledRelatedApps); out.serviceWorkerAPI = String('serviceWorker' in navigator);
  try { navigator.serviceWorker.getRegistration().then(function (r) { out.swRegistration = r ? ('scope ' + r.scope + ', active=' + !!r.active) : 'مفيش'; out.swController = String(!!navigator.serviceWorker.controller); put(); }); } catch (e) { out.swRegistration = 'error'; }
  try { var l = document.querySelector('link[rel="manifest"]'); out.manifestLink = l ? l.href : 'مفيش link'; if (l) fetch(l.href).then(function (r) { out.manifestFetch = r.status + ' ' + (r.headers.get('content-type') || ''); return r.json(); }).then(function (m) { out.manifest = 'name=' + m.name + ' start_url=' + m.start_url + ' display=' + m.display + ' icons=' + (m.icons || []).map(function (i) { return i.sizes + '/' + i.purpose; }).join(','); put(); }).catch(function (e) { out.manifestFetch = 'فشل: ' + e; put(); }); } catch (e) {}
  var n = 0, t = setInterval(function () { put(); if (++n > 40) clearInterval(t); }, 500);
  document.addEventListener('DOMContentLoaded', put);
})();
