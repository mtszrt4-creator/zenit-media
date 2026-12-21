/* 25/11/2026: linee verdi in 3D sullo sfondo di tutte le pagine (Mattias: «una o più linee verdi sottili in 3D che si muovono mentre scorri»).
   Crea il contenitore fisso dietro il contenuto e scrive --p (0-1, segue lo scorrimento in su e in giù) a ogni scorrimento: su e giù, le linee vanno avanti e indietro.
   Con «riduci movimento» restano ferme. Un solo rAF per evento di scorrimento, solo variabili CSS su un elemento. */
(function () {
  'use strict';
  if (!document.body || document.querySelector('.linee')) { return; }
  var NS = 'http://www.w3.org/2000/svg';
  // sei onde, ognuna con la sua curva (viewBox largo 1200 per 90 d'altezza, a 190vmax di larghezza)
  var CURVE = [
    'M0 45 C150 5 300 85 450 45 S750 5 900 45 S1100 70 1200 45',
    'M0 52 C200 90 380 0 600 45 S1000 90 1200 38',
    'M0 40 C120 40 240 10 400 30 S700 80 860 52 S1100 20 1200 44',
    'M0 48 C250 8 500 88 700 40 S1050 6 1200 50',
    'M0 38 C180 70 330 14 520 48 S880 84 1200 36',
    'M0 45 C300 45 450 5 700 45 S1000 85 1200 45'
  ];
  var box = document.createElement('div'), sc = document.createElement('div');
  box.className = 'linee'; box.setAttribute('aria-hidden', 'true'); sc.className = 'linee__s';
  CURVE.forEach(function (d) {
    var s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
    s.setAttribute('class', 'ln'); s.setAttribute('viewBox', '0 0 1200 90'); s.setAttribute('preserveAspectRatio', 'none');
    p.setAttribute('d', d); s.appendChild(p); sc.appendChild(s);
  });
  box.appendChild(sc); document.body.insertBefore(box, document.body.firstChild);

  var ferma = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (ferma) { box.style.setProperty('--p', '.35'); return; }
  var attesa = false, ultimo = -1;
  var muovi = function () {
    attesa = false;
    // una sinusoide dello scorrimento: va avanti e indietro, e vale per pagine corte e lunghe (un ciclo ogni ~8000 px)
    // 26/11 giro 2 (Mattias: «dai continuità scendendo col 3D»): l'avanzamento è lineare e continuo con lo scorrimento (inizio 0, fine 1),
    // non più una sinusoide che torna indietro: le linee scendono con la pagina, senza ripartenze
    var max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    var p = Math.min(1, Math.max(0, scrollY / max));
    if (Math.abs(p - ultimo) < 0.0004) { return; }
    ultimo = p; box.style.setProperty('--p', p.toFixed(4));
  };
  addEventListener('scroll', function () { if (!attesa) { attesa = true; requestAnimationFrame(muovi); } }, { passive: true });
  addEventListener('resize', function () { ultimo = -1; muovi(); });
  muovi();
})();
