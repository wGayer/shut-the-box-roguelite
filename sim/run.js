// Symulacja balansu v0.2: node sim/run.js [--runs 1000] [--sweep 20,25] [--cfg '{"seriaFrom":3}'] [--bots chain,risk]
// G2 (DEC-024, DEC-034): każdy bot stylu wygrywa ≥30% runów, żaden nie jest >2× lepszy od innego,
// a „losowy build” wygrywa rzadziej niż każdy styl.
'use strict';
const { BOTS, playRun } = require('./bots.js');

const args = process.argv.slice(2);
const arg = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const runs = +arg('runs', 1000);
const t1s = arg('sweep', arg('t1', '20')).split(',').map(Number);
const extra = JSON.parse(arg('cfg', '{}'));
const only = arg('bots', null);
const STYLES = ['chain', 'precision', 'risk'];
const COMBOS = ['solo', 'lancuch', 'strit', 'dublet', 'seria'];

function simulate(t1) {
  const res = {};
  for (const [key, bot] of Object.entries(BOTS)) {
    if (only && !only.split(',').includes(key)) continue;
    const acc = { won: 0, boards: 0, busts: 0, best: 0, combos: {} };
    for (let i = 0; i < runs; i++) {
      const r = playRun(1000 + i, bot, Object.assign({ threshold1: t1 }, extra));
      acc.won += r.won; acc.boards += r.boards; acc.busts += r.busts; acc.best += r.best;
      for (const k of COMBOS) acc.combos[k] = (acc.combos[k] || 0) + (r.combos[k] || 0);
    }
    res[key] = { name: bot.name, win: acc.won / runs, boards: acc.boards / runs, busts: acc.busts / runs, best: acc.best / runs,
      combos: COMBOS.map(k => (acc.combos[k] / runs).toFixed(1)) };
  }
  const wins = STYLES.filter(k => res[k]).map(k => res[k].win);
  const g2a = wins.every(w => w >= 0.3) && Math.max(...wins) <= 2 * Math.min(...wins);
  const g2b = !res.mixed || wins.every(w => w > res.mixed.win);
  const pushOk = !res.bankAll || !res.chain || res.bankAll.win < res.chain.win * 0.75;
  return { res, g2a, g2b, pushOk };
}

const pct = x => (100 * x).toFixed(1) + '%';
const out = [];
for (const t1 of t1s) {
  const { res, g2a, g2b, pushOk } = simulate(t1);
  out.push(`\n## Próg planszy 1 = ${t1} (×1,4 na planszę), ${runs} runów na bota${Object.keys(extra).length ? ', ' + JSON.stringify(extra) : ''}\n`);
  out.push('| Bot | Wygrane runy | Śr. plansz | Najlepszy rzut (śr.) | Pęknięcia / run | Solo / Łańcuch / Strit / Dublet / Seria na run |');
  out.push('| --- | ---: | ---: | ---: | ---: | --- |');
  for (const r of Object.values(res)) out.push(`| ${r.name} | ${pct(r.win)} | ${r.boards.toFixed(2)} | ${Math.round(r.best)} | ${r.busts.toFixed(1)} | ${r.combos.join(' / ')} |`);
  out.push(`\nG2 — style ≥30% i ≤2× (DEC-024): **${g2a ? 'tak' : 'nie'}** · losowy build najsłabszy (DEC-034): **${g2b ? 'tak' : 'nie'}** · „bankuj zawsze” wyraźnie gorszy od Łańcuchów, <75% ich wygranych (DEC-035): **${pushOk ? 'tak' : 'nie'}**`);
}
console.log(out.join('\n'));
