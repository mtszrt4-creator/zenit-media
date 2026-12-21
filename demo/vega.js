// Vega nel sito: la scena parte quando si vede. In Funzioni dice una frase per scheda, una volta sola, poi si ferma. Senza JavaScript resta tutto visibile e fermo.
{
  const fermo = matchMedia('(prefers-reduced-motion: reduce)'), scene = [...document.querySelectorAll('.vg-scena')];
  document.documentElement.classList.add('vg-js');
  const guarda = (sc, x, y) => { const b = sc.querySelector('.vg b'); b.style.setProperty('--gx', x + '%'); b.style.setProperty('--gy', y + '%'); };
  let parti = () => {};
  const sc = document.querySelector('[data-vega=giro]');
  if (sc) {
    const f = sc.querySelector('.vg-f'), ciao = f.textContent, sch = [...document.querySelectorAll('#vega [data-dice]')];
    let timer = 0, cambio = 0;
    const dice = n => {
      clearTimeout(cambio); f.classList.add('via');
      cambio = setTimeout(() => { f.textContent = n < 0 ? ciao : sch[n].dataset.dice; f.classList.remove('via'); }, fermo.matches ? 0 : 320);
      sch.forEach((d, i) => d.classList.toggle('ora', i === n));
      guarda(sc, n < 0 ? 0 : (n - 1) * 9, n < 0 ? 0 : 8);
    };
    const ferma = () => { clearTimeout(timer); timer = 0; };
    const giro = n => { dice(n); timer = setTimeout(() => n < sch.length - 1 ? giro(n + 1) : (ferma(), dice(-1)), 4500); };
    parti = () => { if (!fermo.matches) giro(-1); };
    sch.forEach((d, i) => d.querySelector('summary').addEventListener('click', () => { ferma(); dice(i); }));
    sc.querySelector('.vg-v').addEventListener('click', () => timer ? ferma() : fermo.matches ? dice((sch.findIndex(d => d.classList.contains('ora')) + 2) % (sch.length + 1) - 1) : giro(0));
  }
  for (const s of scene) if (s !== sc) guarda(s, 8, 0);
  const vede = new IntersectionObserver(v => { for (const e of v) if (e.isIntersecting) { vede.unobserve(e.target); e.target.classList.add('su'); if (e.target === sc) parti(); } }, { threshold: .6 });
  scene.forEach(s => vede.observe(s));
}
