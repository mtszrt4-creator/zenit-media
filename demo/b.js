/* 29/11/2026, sito nello stile B: il movimento del primo schermo 3D (da home.js del 24-25/11) e il listino di prezzi.html.
   Con «riduci movimento» o senza IntersectionObserver resta tutto fermo e finito (è lo stato dell'HTML). */
(function () {
  'use strict';
  var ferma = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var conIO = 'IntersectionObserver' in window;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // una conversazione a passi: ogni [data-p] compare al suo passo; [data-solo] (i puntini) solo durante il suo passo
  function scena(box, tempi, alPasso) {
    if (!box || ferma || !conIO) { return; }
    var pezzi = $$('[data-p]', box), passo = 0, t = null, vista = false, max = tempi.length;
    function disegna() {
      pezzi.forEach(function (x) {
        var p = Number(x.getAttribute('data-p')), solo = x.hasAttribute('data-solo');
        x.classList.toggle('su', solo ? p === passo : p <= passo);
      });
      if (alPasso) { alPasso(passo); }
    }
    function avanti() {
      if (!vista) { return; }
      passo = passo >= max ? 0 : passo + 1;
      disegna();
      t = setTimeout(avanti, passo === 0 ? 600 : tempi[passo - 1]);
    }
    box.classList.add('in-scena'); disegna();
    new IntersectionObserver(function (v) {
      vista = v[0].isIntersecting; clearTimeout(t);
      if (vista) { t = setTimeout(avanti, 400); }
    }, { threshold: 0.3 }).observe(box);
  }

  // primo schermo: promemoria, Disdici premuto, puntini, nuovi orari, scelta, conferma; la scheda dell'agenda segue con un sobbalzo
  var wa = $('#scena-wa'), riga = wa && $('.ag-riga', wa), ora = wa && $('[data-ag="ora"]', wa), stato = wa && $('[data-ag="stato"]', wa), tasto = wa && $('[data-premi]', wa);
  var AGENDA = { 0: ['ok', 'Mer 18:30', 'Confermata'], 2: ['no', 'Mer 18:30', 'Disdetta'], 6: ['ok', 'Gio 19:00', 'Spostata'] };
  scena(wa, [1300, 700, 1300, 1400, 1100, 4200], function (p) {
    if (tasto) { tasto.classList.toggle('premuto', p === 1); }
    var a = AGENDA[p];
    if (a && riga) {
      riga.setAttribute('data-stato', a[0]); ora.textContent = a[1]; stato.textContent = a[2];
      riga.classList.remove('cambia'); void riga.offsetWidth; riga.classList.add('cambia');
      var sch = riga.closest('.vola--agenda');
      if (sch && p > 0) { sch.classList.remove('sobbalza'); void sch.offsetWidth; sch.classList.add('sobbalza'); }
    }
  });

  // la camera gira attorno al telefono mentre si scorre il primo schermo (--k da 0 a 1); al computer il mouse la inclina di poco
  var eroe = $('.eroe'), studio = $('.set3d');
  if (studio && eroe && !ferma) {
    var att = false, mx = 0, my = 0;
    var cam = function () {
      att = false;
      var k = Math.min(1, Math.max(0, scrollY / (eroe.offsetHeight * 0.9)));
      studio.style.setProperty('--k', k.toFixed(3));
      studio.style.setProperty('--mx', mx.toFixed(3)); studio.style.setProperty('--my', my.toFixed(3));
    };
    var chiedi = function () { if (!att) { att = true; requestAnimationFrame(cam); } };
    addEventListener('scroll', chiedi, { passive: true });
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      eroe.addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; chiedi(); });
    }
    cam();
  }

  // 30/11 home snella: i numeri grandi salgono da 0 quando entrano nello schermo (nell'HTML c'è già il numero finale)
  function sali(durata, passo) {
    var t0 = 0;
    function f(t) { if (!t0) { t0 = t; } var k = Math.min(1, (t - t0) / durata); passo(1 - Math.pow(1 - k, 3)); if (k < 1) { requestAnimationFrame(f); } }
    requestAnimationFrame(f);
  }
  var conta = $$('b[data-conta]');
  if (conta.length && !ferma && conIO) {
    var ioC = new IntersectionObserver(function (v) {
      v.forEach(function (x) {
        if (!x.isIntersecting) { return; }
        ioC.unobserve(x.target);
        var el = x.target, fine = Number(el.getAttribute('data-fine'));
        sali(1100, function (k) { el.textContent = String(Math.round(fine * k)); });
      });
    }, { threshold: 0.6 });
    conta.forEach(function (el) { el.setAttribute('data-fine', el.textContent); el.textContent = '0'; ioC.observe(el); });
  }

  // home: il cursore dei clienti dà il prezzo al mese della fascia (listino v19: 19/29/57/79/99, oltre 100 clienti 1 € in più a cliente)
  var cur = $('#sn-clienti'), outP = $('#sn-prezzo');
  if (cur && outP) {
    var FASCE = [[10, 19, 'fino a 10'], [25, 29, '11-25'], [50, 57, '26-50'], [75, 79, '51-75'], [100, 99, '76-100']];
    var prezzo = function (n) {
      var f = FASCE.filter(function (x) { return n <= x[0]; })[0];
      return f ? [f[1], n + (n === 1 ? ' cliente' : ' clienti') + ', fascia ' + f[2]] : [99 + n - 100, n + ' clienti: 99 € più 1 € per ogni cliente oltre i 100'];
    };
    var scrivi = function () {
      var n = Number(cur.value), p = prezzo(n);
      outP.firstChild.firstChild.nodeValue = p[0] + ' € ';
      outP.lastChild.textContent = p[1];
    };
    cur.addEventListener('input', scrivi);
    // entrando nello schermo il cursore corre da 1 cliente al valore di partenza, e il prezzo sale con lui
    if (!ferma && conIO) {
      // durante la corsa il lettore di schermo non annuncia ogni numero
      var meta = Number(cur.value); outP.setAttribute('aria-live', 'off'); cur.value = 1; scrivi();
      var ioP = new IntersectionObserver(function (v) {
        if (!v[0].isIntersecting) { return; }
        ioP.disconnect();
        sali(1200, function (k) {
          if (!cur.dataset.toccato) { cur.value = Math.round(1 + (meta - 1) * k); scrivi(); }
          if (k >= 1) { outP.setAttribute('aria-live', 'polite'); }
        });
      }, { threshold: 0.6 });
      cur.addEventListener('pointerdown', function () { cur.dataset.toccato = '1'; });
      cur.addEventListener('keydown', function () { cur.dataset.toccato = '1'; });
      ioP.observe(cur);
    }
  }

  // prezzi.html: Mensile/Annuale cambia prezzo, riga sotto e link di Stripe (data-mese / data-anno, gli stessi 10 link di prima)
  var seg = $$('.seg button[data-per]');
  seg.forEach(function (b) {
    b.addEventListener('click', function () {
      var anno = b.getAttribute('data-per') === 'anno';
      seg.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      $$('[data-mese][data-anno]').forEach(function (el) {
        var v = el.getAttribute(anno ? 'data-anno' : 'data-mese');
        if (el.tagName === 'A') { el.setAttribute('href', v); } else { el.textContent = v; }
      });
    });
  });

  // a quante lezioni equivale il canone
  var inp = $('#lez'), out = $('#lez-out');
  if (inp && out) {
    var canoni = [['Fino a 10', 19], ['11-25', 29], ['26-50', 57], ['51-75', 79], ['76-100', 99]];
    var vuoto = out.textContent;
    inp.addEventListener('input', function () {
      var v = parseFloat(inp.value.replace(',', '.'));
      if (!(v > 0)) { out.textContent = vuoto; return; }
      out.textContent = canoni.map(function (c) { return c[0] + ': ' + String(Math.round(c[1] / v * 10) / 10).replace('.', ',') + ' lezioni'; }).join(' · ');
    });
  }
})();
