/* L'identità di questa suite, letta dal nucleo comune (https://github.com/macipensi/nucleo).
   Va caricato per primo, prima di settings.js. Non cambiare `chiave`: le sessioni salvate si perderebbero. */
window.LogicaLab = window.LogicaLab || {};
LogicaLab.suite = {
  nome: 'Labirinti',
  motto: 'trovare, spiegare e costruire percorsi',
  chiave: 'labirinti',
  chiaveFile: 'labirinti',
  lezioneComune: true,          // la lezione è una sola per tutte le suite (README del nucleo, «Lezione comune»)
  colonna: true,                // nuovo ordine della colonna di destra sul PC (README del nucleo)
  concludiSchede: true,         // «Concludi lezione» a schede e resoconto a striscia (README del nucleo)
  logo: null,
  esempio: { titolo: 'Guida il robot', pulsante: 'Avvia' }
};
