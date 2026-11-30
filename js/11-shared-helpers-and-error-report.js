/* FILE: js/11-shared-helpers-and-error-report.js
 أدوات مشتركة window.HZ (guide/undoBar/tipify) + wasOn/pctOn + إبلاغ أخطاء JS للسيرفر
 (جزء من HoodZilla — بيتحمّل بالترتيب من index.html، والـ global scope مشترك بين كل الملفات. راجع MAP-Web.md) */
(function () {
window.wasOn = function () { return !(window.__hzSET && window.__hzSET['عرض_السعر_قبل_الخصم'] === 'لا'); };
window.pctOn = function () { return !(window.__hzSET && window.__hzSET['عرض_نسبة_الخصم'] === 'لا'); };
/* ستايل شريط التراجع (hzun) وفريم المنتج الخالص في السلة (hzso/hzsom): هنا بدل ملف css */
var st = document.createElement('style');
st.textContent = '.hzun{display:flex;align-items:center;gap:10px;margin:0 0 10px;padding:10px 12px;border:1px dashed rgba(216,180,114,.5);border-radius:14px;background:var(--panel);color:var(--ink);font-size:13px}' +
 '.hzun span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
 '.hzunu{flex:none;background:transparent;border:1px solid var(--gold);color:var(--gold-2);border-radius:20px;padding:5px 14px;font-family:inherit;font-size:12px;font-weight:700;cursor:pointer}' +
 '.hzunx{flex:none;width:28px;height:28px;border:0;border-radius:50%;background:transparent;color:var(--muted);font-family:inherit;font-size:20px;line-height:1;cursor:pointer}' +
 '.citem.hzso{outline:2px solid var(--red,#e56b58);outline-offset:-2px;border-radius:14px;background:rgba(229,107,88,.08)}' +
 '.hzsom{font-size:12px;font-weight:700;line-height:1.6;color:var(--red,#e56b58);margin-top:4px}';
document.head.appendChild(st);
/* أدوات مشتركة: إرشاد العميل (سكرول + إطار ذهبي نابض + رسالة) وشريط التراجع في السلة */
var HZ = window.HZ = {
 edit: null,
 _u: null,
 tipify: function (b) { // اسم الأيقونة بالـ hover وبالضغط المطوّل (زي باقي الأيقونات)
 var tm = null, lp = false;
 b.addEventListener('touchstart', function () { lp = false; tm = setTimeout(function () { lp = true; b.classList.add('tipon'); }, 450); }, { passive: true });
 function end() { clearTimeout(tm); if (lp) setTimeout(function () { b.classList.remove('tipon'); }, 1400); }
 b.addEventListener('touchend', end); b.addEventListener('touchcancel', end);
 b.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
 b.addEventListener('click', function (ev) { if (lp) { ev.preventDefault(); ev.stopImmediatePropagation(); lp = false; } }, true);
 },
 guide: function (target, msg) {
 var e = typeof target === 'string' ? document.getElementById(target) : target;
 if (msg && typeof showToast === 'function') showToast(msg);
 if (!e) return;
 try { e.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (x) { e.scrollIntoView(); }
 e.classList.remove('hzpulse'); void e.offsetWidth; e.classList.add('hzpulse');
 clearTimeout(e._hzp); e._hzp = setTimeout(function () { e.classList.remove('hzpulse'); }, 2300);
 },
 /* شريط التراجع: بيظهر مكان المنتج اللي اتشال جوه قايمة السلة (الخطوة 1 بس)، وبيختفي بعد 7 ثواني أو بالـ × */
 undoStep2: function () { var p = document.getElementById('cpanel'); return !!(p && p.classList.contains('s2')); },
 undoClear: function () {
 var u = HZ._u; HZ._u = null; if (!u) return;
 clearTimeout(u.t); if (u.bar.parentNode) u.bar.parentNode.removeChild(u.bar);
 },
 undoPlace: function () { // بيتنادى من renderCart كل مرة السلة بتتعاد رسمها، عشان الشريط يفضل في مكانه
 var u = HZ._u, list = document.getElementById('clist'); if (!u || !list) return;
 if (HZ.undoStep2()) { HZ.undoClear(); return; }
 var rows = Array.prototype.filter.call(list.children, function (c) { return c !== u.bar && c.classList.contains('citem'); });
 var ref = rows[u.idx] || null;
 if (ref) list.insertBefore(u.bar, ref);
 else if (rows.length) list.insertBefore(u.bar, rows[rows.length - 1].nextSibling);
 else list.insertBefore(u.bar, list.firstChild);
 },
 undoBar: function (item, idx) {
 HZ.undoClear();
 if (HZ.undoStep2()) return;
 var bar = document.createElement('div'); bar.className = 'hzun';
 var sp = document.createElement('span'); sp.textContent = 'اتشال: ' + item.name;
 var b = document.createElement('button'); b.type = 'button'; b.className = 'hzunu'; b.textContent = 'تراجع';
 var x = document.createElement('button'); x.type = 'button'; x.className = 'hzunx'; x.textContent = '\u00d7'; x.setAttribute('aria-label', 'close');
 b.addEventListener('click', function () { HZ.undoClear(); cart.splice(Math.min(idx, cart.length), 0, item); saveCart(); updateBadge(); renderCart(); });
 x.addEventListener('click', function () { HZ.undoClear(); });
 bar.appendChild(sp); bar.appendChild(b); bar.appendChild(x);
 HZ._u = { bar: bar, idx: idx, t: setTimeout(HZ.undoClear, 7000) };
 HZ.undoPlace();
 }
};
 var seen = {}, cnt = 0, T0 = Date.now();
 window.hzReport = function (where, msg, extra) {
 try {
 var k = where + '|' + String(msg).slice(0, 80); if (seen[k] || cnt >= 12) return; seen[k] = 1; cnt++;
 fetch(API_URL, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ type: 'cerr', where: String(where).slice(0, 60), msg: String(msg).slice(0, 300), ua: navigator.userAgent, url: location.href.slice(0, 120), extra: extra || (navigator.onLine === false ? 'offline' : '') }) }).catch(function () {});
 } catch (e) {}
 };
 window.addEventListener('error', function (e) { if (e && e.message && !/ResizeObserver|Script error/i.test(e.message)) window.hzReport('js', e.message + ' @' + String(e.filename || '').split('/').pop() + ':' + (e.lineno || '')); });
 window.addEventListener('unhandledrejection', function (e) { var r = e && e.reason; window.hzReport('promise', r && r.message ? r.message : String(r)); });
})();
