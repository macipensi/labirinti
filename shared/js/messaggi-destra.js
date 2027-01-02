/* Labirinti – sul PC anche i messaggi sulle mosse (#stato) stanno nella colonna di destra, nel riquadro degli aiuti e degli esiti,
   sopra #feedback. Sul telefono restano sotto lo schema. La soglia è quella del nucleo (actions-zone.js). */
(function () {
  'use strict';
  const stato = document.getElementById('stato'), riquadro = document.getElementById('pane-msg');
  if (!stato || !riquadro) return;
  const segno = document.createComment('stato');
  stato.parentNode.insertBefore(segno, stato);
  const largo = window.matchMedia('(min-width: 861px)');
  function sistema() {
    if (largo.matches) riquadro.insertBefore(stato, document.getElementById('feedback'));
    else segno.parentNode.insertBefore(stato, segno.nextSibling);
  }
  largo.addEventListener('change', sistema);
  sistema();

  /* Su uno schermo basso la colonna scorre: un messaggio nuovo si porta in vista, come fa il nucleo con #feedback,
     senza mai spingere Annulla, Ricomincia e Fornisci aiuto oltre la cima. */
  new MutationObserver(function () {
    const colonna = stato.closest('.col-nuova'), tre = colonna && colonna.querySelector('.col-tre');
    if (!tre || !stato.textContent) return;
    const sotto = stato.getBoundingClientRect().bottom - colonna.getBoundingClientRect().bottom;
    if (sotto <= 0) return;
    tre.style.position = 'static';    // tenuta in basso, la riga non dice dove sta davvero
    const spazio = tre.getBoundingClientRect().top - colonna.getBoundingClientRect().top - 1;
    tre.style.position = '';
    colonna.scrollTop += Math.max(0, Math.min(Math.ceil(sotto) + 8, Math.floor(spazio)));
  }).observe(stato, { childList: true, characterData: true, subtree: true });
})();
