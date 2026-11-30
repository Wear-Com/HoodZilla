/* FILE: js/02-boot-splash.js — شاشة البداية #hzboot (اللوجو + HoodZilla Store) في المتصفح والتطبيق المتثبت لحد ما الصفحة تحمل (بند 9-د/هـ).
 الستايل بتاعها inline في <head> في index.html عشان تظهر من أول لحظة قبل ما ملفات css تحمل. */
(function () {
 var bt = document.getElementById('hzboot'); if (!bt) return;
 var app = false;
 try { app = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; } catch (e) {}
 document.documentElement.classList.add(app ? 'hzapp' : 'hzweb');
 var done = false;
 function kill() {
  if (done) return; done = true;
  bt.style.opacity = '0';
  setTimeout(function () { if (bt.parentNode) bt.parentNode.removeChild(bt); }, 450);
 }
 window.addEventListener('load', function () { setTimeout(kill, app ? 600 : 250); });
 setTimeout(kill, 4000); /* أمان: متفضلش ظاهرة لو حاجة اتأخرت */
 window.__hzBootKill = kill;
})();
