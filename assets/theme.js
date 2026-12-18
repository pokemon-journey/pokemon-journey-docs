(function () {
  var d = document.documentElement, k = 'frj-theme', s;
  try { s = localStorage.getItem(k); } catch (e) {}
  if (s) d.setAttribute('data-theme', s);
  var mq = window.matchMedia('(prefers-color-scheme: dark)');
  function cur() { return d.getAttribute('data-theme') || (mq.matches ? 'dark' : 'light'); }
  var L = ({ pt: ['Modo claro', 'Modo escuro'], es: ['Modo claro', 'Modo oscuro'] })[(d.lang || 'en').slice(0, 2).toLowerCase()] || ['Light mode', 'Dark mode'];
  function add() {
    var box = document.querySelector('.langs'); if (!box) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'theme';
    function lbl() { b.textContent = cur() === 'dark' ? L[0] : L[1]; }
    lbl();
    b.onclick = function () { var t = cur() === 'dark' ? 'light' : 'dark'; d.setAttribute('data-theme', t); try { localStorage.setItem(k, t); } catch (e) {} lbl(); };
    if (mq.addEventListener) mq.addEventListener('change', lbl);
    box.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
})();
