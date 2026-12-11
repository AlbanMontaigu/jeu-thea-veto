// Scénario de mesure pour ../jeux-thea/tools/perf-check.js (FRAMEWORK § 17) :
//   node ../jeux-thea/tools/perf-check.js . 2>&1 | tail -30
// la fièvre du chien, niveau 3 : il arrive en sautillant → repos (l'indice pulse et tremble) → examen raté (loupe, tout va bien)
// → thermomètre (bulle) → linge → couverture → fête (confetti), départ, le suivant arrive → aide 👆 (voile + main)
const outil = t => `.outil[data-tool="${t}"]`;
module.exports = {
  hash: '#a=chien&b=fievre&n=3',
  phases: [
    { name: 'arrivee', ms: 2500, run: async (page, h) => { await h.wait(100); } },
    { name: 'repos', ms: 5000, rest: true },
    { name: 'jeu', run: async (page, h) => {
      for (const t of ['loupe', 'thermometre', 'linge', 'couverture']) { await h.tapEl(outil(t)); await h.wait(3200); }
      await h.wait(4500);
    } },
    { name: 'aide', ms: 4000, run: async (page, h) => { await h.tapEl('.tk-help'); } },
  ],
};
