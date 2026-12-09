// Symulacja balansu: node sim/run.js [--runs 2000] [--t1 40] [--sweep 20,30,40]
// Kryterium G2 (DEC-024): każdy bot stylu wygrywa ≥30% runów i żaden nie jest >2× lepszy od innego.
'use strict';
const { BOTS, playRun } = require('./bots.js');

const args = process.argv.slice(2);
const arg = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const runs = +arg('runs', 2000);
const t1s = arg('sweep', arg('t1', '40')).split(',').map(Number);
const fx = JSON.parse(arg('fx', '{}'));
const only = arg('bots', null);
const STYLES = ['chain', 'precision', 'risk'];

function simulate(t1) {
  const res = {};
  for (const [key, bot] of Object.entries(BOTS)) {
    if (only && !only.split(',').includes(key)) continue;
    let won = 0, boards = 0, stb = 0, busts = 0;
    for (let i = 0; i < runs; i++) {
      const r = playRun(1000 + i, bot, { threshold1: t1, fx });
      won += r.won; boards += r.boards; stb += r.stb; busts += r.busts;
    }
    res[key] = { name: bot.name, win: won / runs, boards: boards / runs, stb: stb / runs, busts: busts / runs };
  }
  const wins = STYLES.filter(k => res[k]).map(k => res[k].win);
  const g2 = wins.every(w => w >= 0.3) && Math.max(...wins) <= 2 * Math.min(...wins);
  return { t1, res, g2 };
}

const pct = x => (100 * x).toFixed(1).padStart(5) + '%';
const out = [];
for (const t1 of t1s) {
  const { res, g2 } = simulate(t1);
  out.push(`\n## Próg planszy 1 = ${t1} (×1.4 na planszę), ${runs} runów na bota${Object.keys(fx).length ? ', efekty ' + JSON.stringify(fx) : ''}\n`);
  out.push('| Bot | Wygrane runy | Śr. plansz | Shut the Box / run | Pęknięcia / run |');
  out.push('| --- | ---: | ---: | ---: | ---: |');
  for (const r of Object.values(res)) out.push(`| ${r.name} | ${pct(r.win)} | ${r.boards.toFixed(2)} | ${r.stb.toFixed(2)} | ${r.busts.toFixed(1)} |`);
  out.push(`\nWarunek symulacyjny G2: **${g2 ? 'spełniony' : 'niespełniony'}**`);
}
console.log(out.join('\n'));
