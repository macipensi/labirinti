/* L'identità di questa suite, letta dal nucleo comune (https://github.com/prof-pedrelli/nucleo).
   Va caricato per primo, prima di settings.js. Non cambiare `chiave`: le sessioni salvate si perderebbero. */
window.LogicaLab = window.LogicaLab || {};
LogicaLab.suite = {
  nome: 'Labirinti',
  motto: 'trovare, spiegare e costruire percorsi',
  chiave: 'labirinti',
  chiaveFile: 'labirinti',
  lezioneComune: true,          // la lezione è una sola per tutte le suite (README del nucleo, «Lezione comune»)
  logo: null,
  esempio: { titolo: 'Guida il robot', pulsante: 'Avvia' }
};
