/* Labirinti – parti dell'interfaccia comuni a «Guida il robot» e «Trova gli errori»: mappa con il robot, icone, posizione a parole.
   Usa robot.js; gli stili sono in shared/css/robot.css. */
window.MappaRobot = (function () {
'use strict';

const R = window.Robot;
const NOMI = { A: 'avanti', S: 'gira a sinistra', D: 'gira a destra' };
const DURATA_USCITA = 1500;   // millisecondi
const DIREZIONI = ['in alto', 'a destra', 'in basso', 'a sinistra'];
const TRATTI = {
  A: 'M12 20V5M6 11l6-6 6 6',
  S: 'M18 20v-7a4 4 0 0 0-4-4H5M10 4L5 9l5 5',
  D: 'M6 20v-7a4 4 0 0 1 4-4h9M14 4l5 5-5 5',
  R: 'M4 11V9a3 3 0 0 1 3-3h12M16 3l3 3-3 3M20 13v2a3 3 0 0 1-3 3H5M8 15l-3 3 3 3',
  F: 'M5 12l5 5 9-10',
  X: 'M6 6l12 12M18 6L6 18'
};
function icona(k) { return `<svg class="icona" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${TRATTI[k]}"/></svg>`; }

function nomeCasella(l, c) { return 'riga ' + (Math.floor(c / l.n) + 1) + ', colonna ' + (c % l.n + 1); }
/* La posizione a parole, per chi usa un lettore di schermo. */
function racconta(l, s) {
  const v = [[0, 'davanti'], [1, 'a destra'], [3, 'a sinistra'], [2, 'dietro']]
    .filter(([k]) => { const c = R.davanti(l.n, s.casella, (s.dir + k) % 4); return c !== null && l.aperte[s.casella].includes(c); }).map(x => x[1]);
  return 'Il robot è in ' + nomeCasella(l, s.casella) + ', girato ' + DIREZIONI[s.dir] + '. Strada libera: ' + v.join(', ') + '. Uscita in ' + nomeCasella(l, l.uscita) + '.' +
    (l.batteria === null ? '' : s.batteria ? ' Batteria presa.' : ' Batteria in ' + nomeCasella(l, l.batteria) + '.');
}

/* La mappa dentro `svg`; `voce` è l'elemento nascosto che la racconta a parole. */
function crea(svg, voce) {
  let lab, angolo = 0, uscita = null;   // uscita = animazione dal portale in corso
  const X = c => c % lab.n + .5, Y = c => Math.floor(c / lab.n) + .5;
  const linea = v => v.map((c, i) => (i ? 'L' : 'M') + X(c) + ' ' + Y(c)).join('');

  /* segni: meta (casella colorata), cerchio (casella con il cerchio tratteggiato), via (strada della soluzione); null = niente. */
  function disegna(l, segni, stato, traccia) {
    interrompi();
    lab = l;
    const n = lab.n, u = lab.uscita, { meta, cerchio, via } = segni;
    let muri = '';
    for (let c = 0; c < n * n; c++) {
      const k = c % n, r = Math.floor(c / n);
      if (k < n - 1 && !lab.aperte[c].includes(c + 1)) muri += `M${k + 1} ${r}v1`;
      if (r < n - 1 && !lab.aperte[c].includes(c + n)) muri += `M${k} ${r + 1}h1`;
      [[r === 0, 0, `M${k} 0h1`], [k === n - 1, 1, `M${n} ${r}v1`], [r === n - 1, 2, `M${k} ${n}h1`], [k === 0, 3, `M0 ${r}v1`]]
        .forEach(([bordo, lato, d]) => { if (bordo && !(c === u && lato === lab.lato)) muri += d; });
    }
    let h = `<rect width="${n}" height="${n}" fill="var(--surface)"/>`;
    h += `<rect x="${u % n}" y="${Math.floor(u / n)}" width="1" height="1" fill="var(--ok-soft)"/>`;
    h += `<path d="${Array.from({ length: n - 1 }, (_, i) => `M${i + 1} 0V${n}M0 ${i + 1}H${n}`).join('')}" fill="none" stroke="var(--text)" stroke-opacity=".26" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
    if (meta !== null) h += `<rect x="${X(meta) - .43}" y="${Y(meta) - .43}" width=".86" height=".86" rx=".14" fill="var(--hint-soft)" stroke="var(--hint)" stroke-width=".05"/>`;
    if (cerchio !== null) h += `<circle cx="${X(cerchio)}" cy="${Y(cerchio)}" r=".4" fill="var(--hint-soft)" stroke="var(--hint)" stroke-width=".06" stroke-dasharray=".14 .1"/>`;
    h += `<circle cx="${X(lab.partenza)}" cy="${Y(lab.partenza)}" r=".42" fill="none" stroke="var(--control-line)" stroke-width=".035" stroke-dasharray=".08 .08"/>`;
    if (via) h += `<path d="${linea(via)}" fill="none" stroke="var(--hint)" stroke-width=".08" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray=".16 .18"/>`;
    h += `<path id="traccia" fill="none" stroke="var(--brand)" stroke-width=".14" stroke-linecap="round" stroke-linejoin="round" opacity=".45"/>`;
    h += `<path d="${muri}" fill="none" stroke="var(--text)" stroke-width=".08" stroke-linecap="round"/>`;
    if (lab.batteria !== null) h += `<g id="batteria" transform="translate(${X(lab.batteria)} ${Y(lab.batteria)})"><rect x="-.16" y="-.2" width=".32" height=".46" rx=".06" fill="var(--hint-soft)" stroke="var(--hint)" stroke-width=".06"/><path d="M-.07 -.27h.14" stroke="var(--hint)" stroke-width=".09" stroke-linecap="round"/><path d="M.04 -.1l-.1 .15h.12l-.08 .14" fill="none" stroke="var(--hint)" stroke-width=".05" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    /* Il portale sta a cavallo del bordo, sul lato aperto dell'uscita: chiuso (scala 0) finché il robot non arriva. */
    h += `<g transform="translate(${X(u)} ${Y(u)}) rotate(${lab.lato * 90}) translate(0 -.5)"><g id="portale" transform="scale(0)">` +
      `<ellipse rx=".48" ry=".095" fill="var(--brand)"/><ellipse rx=".36" ry=".058" fill="var(--brand-soft)"/><ellipse rx=".23" ry=".03" fill="var(--text)"/></g></g>`;
    /* Il ritaglio, usato solo in uscita: oltre il bordo, da quella parte, il robot non si vede più. */
    const t = [[-1, 0, n + 2, n + 1], [-1, -1, n + 1, n + 2], [-1, -1, n + 2, n + 1], [0, -1, n + 1, n + 2]][lab.lato];
    h += `<clipPath id="mappa-dentro"><rect x="${t[0]}" y="${t[1]}" width="${t[2]}" height="${t[3]}"/></clipPath>`;
    /* Il robot guarda verso l'alto; occhi e freccia dicono dov'è il davanti. */
    h += `<g id="ritaglio"><g id="robot" class="subito"><rect x="-.33" y="-.2" width=".1" height=".42" rx=".04" fill="var(--text)"/><rect x=".23" y="-.2" width=".1" height=".42" rx=".04" fill="var(--text)"/>` +
      `<rect x="-.26" y="-.26" width=".52" height=".54" rx=".12" fill="var(--brand)" stroke="var(--surface)" stroke-width=".04"/>` +
      `<path d="M-.1 -.31L0 -.42L.1 -.31Z" fill="var(--brand)" stroke="var(--brand)" stroke-width=".05" stroke-linejoin="round"/>` +
      `<circle cx="-.11" cy="-.11" r=".07" fill="var(--on-brand)"/><circle cx=".11" cy="-.11" r=".07" fill="var(--on-brand)"/>` +
      `<path d="M-.11 .13h.22" stroke="var(--on-brand)" stroke-width=".05" stroke-linecap="round"/></g></g>`;
    svg.setAttribute('viewBox', `-.1 -.1 ${n + .2} ${n + .2}`);
    svg.innerHTML = h;
    muovi(stato, traccia, true);
  }
  /* Sposta il robot senza ridisegnare il resto; traccia = caselle percorse, null = nessuna.
     angolo cresce o cala di 90 gradi, così il robot non fa mai il giro lungo. */
  function muovi(s, traccia, subito) {
    const r = svg.querySelector('#robot'), b = svg.querySelector('#batteria'), diff = ((s.dir * 90 - angolo) % 360 + 540) % 360 - 180;
    angolo = subito ? s.dir * 90 : angolo + diff;
    r.classList.toggle('subito', !!subito);
    r.removeAttribute('visibility');
    svg.querySelector('#ritaglio').removeAttribute('clip-path');
    svg.querySelector('#portale').setAttribute('transform', 'scale(0)');
    r.style.transform = `translate(${X(s.casella)}px,${Y(s.casella)}px) rotate(${angolo}deg)`;
    if (subito) r.getBoundingClientRect();   // la posizione vale subito, prima del movimento seguente
    svg.querySelector('#traccia').setAttribute('d', traccia ? linea(traccia) : '');
    if (b) b.setAttribute('visibility', s.batteria ? 'hidden' : 'visible');
    svg.setAttribute('data-casella', s.casella);
    voce.textContent = racconta(lab, s);
  }
  function menoMovimento() {
    return document.documentElement.dataset.reduceMotion === 'true' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  /* Durante l'uscita comandi e schema sono fermi, come nella pausa tra due schemi (layout.js, nel nucleo). */
  function interrompi() {
    if (!uscita) return;
    clearTimeout(uscita.timer); cancelAnimationFrame(uscita.fotogramma);
    uscita.fermi.forEach(el => { el.inert = false; });
    uscita = null;
  }
  /* Il robot, arrivato all'uscita, attraversa il portale; poi fatto(). s = lo stato finale del robot.
     In 1,5 secondi: si apre il portale (e il robot si volta, se serve), il robot passa senza cambiare misura, il portale si chiude.
     Con «Meno movimento» il robot sparisce e basta. */
  function esci(s, fatto) {
    interrompi();
    const r = svg.querySelector('#robot');
    if (menoMovimento()) { r.setAttribute('visibility', 'hidden'); fatto(); return; }
    const premuto = document.activeElement;
    const fermi = Array.from(document.querySelectorAll('.game-col, .side-panel > :not(.ses-details)')).filter(el => !el.inert);
    fermi.forEach(el => { el.inert = true; });
    const portale = svg.querySelector('#portale'), verso = [[0, -1], [1, 0], [0, 1], [-1, 0]][lab.lato];
    const giro = ((lab.lato * 90 - angolo) % 360 + 540) % 360 - 180;
    const morbido = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
    const tra = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
    let inizio = null;
    const passa = function (ora) {
      if (inizio === null) inizio = ora;
      const t = Math.min(DURATA_USCITA, ora - inizio), apre = morbido(tra(t, 0, 350)), aperto = apre * (1 - morbido(tra(t, 1200, 1500)));
      const respiro = 1 + .06 * Math.sin(t / 60) * tra(t, 350, 500) * (1 - tra(t, 1050, 1200)), d = .9 * morbido(tra(t, 350, 1200));
      portale.setAttribute('transform', `scale(${aperto} ${aperto * respiro})`);
      r.style.transform = `translate(${X(s.casella) + verso[0] * d}px,${Y(s.casella) + verso[1] * d}px) rotate(${angolo + giro * apre}deg)`;
      if (t >= 1200) r.setAttribute('visibility', 'hidden');
      if (t < DURATA_USCITA) { uscita.fotogramma = requestAnimationFrame(passa); return; }
      interrompi();
      fatto();
      const attivo = document.activeElement;
      if (premuto && premuto !== document.body && !premuto.disabled && (!attivo || attivo === document.body) && !document.querySelector('dialog[open]')) premuto.focus({ preventScroll: true });
    };
    uscita = { fermi, fotogramma: 0, timer: setTimeout(function () {   // prima finisce l'ultimo passo
      r.classList.add('subito');
      svg.querySelector('#ritaglio').setAttribute('clip-path', 'url(#mappa-dentro)');
      uscita.fotogramma = requestAnimationFrame(passa);
    }, 300) };
  }
  /* Un programma lungo può spingere il labirinto fuori dallo schermo: quando il robot parte, lo si riporta in vista. */
  function mostra() {
    svg.scrollIntoView({ block: 'nearest', behavior: menoMovimento() ? 'auto' : 'smooth' });
  }
  return { disegna, muovi, mostra, esci };
}

return { NOMI, icona, crea };
})();
