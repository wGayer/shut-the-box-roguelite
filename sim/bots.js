// Boty do symulacji balansu v0.2 (DEC-024, DEC-034): jeden na styl + punkty odniesienia.
'use strict';
const S = require('../prototype/engine.js');

const BOTS = {
  baseline:  { name: 'Bez buildu', style: null, buys: false, risk: 0.25 },
  mixed:     { name: 'Losowy build', style: 'any', buys: true, risk: 0.3 },
  chain:     { name: 'Łańcuchy', style: 'chain', core: 'three', buys: true, risk: 0.3, addTabs: true },
  precision: { name: 'Precyzja', style: 'precision', core: 'separate', buys: true, risk: 0.25 },
  risk:      { name: 'Ryzyko', style: 'risk', core: 'diff', buys: true, risk: 0.5 },
  bankAll:   { name: 'Bankuj zawsze (Łańcuchy)', style: 'chain', core: 'three', buys: true, risk: -1, addTabs: true },
};

// Na które klapki bot kładzie ulepszenie (kolejność preferencji).
const PLACE = {
  scope: [6, 5, 4, 7, 3, 8], double: [6, 4, 8, 5, 7, 2], gold9: [9], anchor: [7, 6, 8, 5],
  fan: [1, 2, 3, 4, 5], cascade: [2, 1, 3, 4, 5], twin: [1, 2, 3, 4], domino: [1, 2, 3, 4, 5],
  gambler: [1, 2, 3, 4, 5], stairs: [4, 5, 3, 6, 2], piggy: [2, 1, 3, 4], net: [9, 8, 7],
};

function chooseOneDie(s) { return S.canOneDie(s) && S.bustChance(s, true) < S.bustChance(s, false); }

function evaluate(s, m) {
  const b = s.board, p = m.p;
  const growth = p.groups.reduce((a, g) => a + g.triggered.filter(i => S.BY_ID[s.tabs[i].sp].grows).length, 0);
  const value = p.points + growth * 6;
  if (p.stb) return value + (b.unbanked + p.points) * (s.cfg.stbMult - 1) + 50;
  if (b.rollsLeft === 0) return value;
  const saved = b.open.slice();
  p.closed.forEach(i => { b.open[i] = false; });
  const surv = 1 - S.bustChance(s, chooseOneDie(s));
  b.open = saved;
  return value + surv * ((b.mult + p.inc) * 7 + (b.unbanked + p.points) * 0.5);
}

function bestMove(s) {
  const r = s.board.roll;
  const orig = r.dice.map(d => d.value);
  const adj = r.dice.map((d, i) => S.canAdjust(s, i) ? i : -1).filter(i => i >= 0);
  const wild = adj.filter(i => r.dice[i].id === 'wild'), settable = adj.filter(i => r.dice[i].id === 'settable');
  const combos = idxs => idxs.reduce((acc, i) => acc.flatMap(a => [1, 2, 3, 4, 5, 6].map(v => a.concat([[i, v]]))), [[]]);
  const tryAssign = assign => {
    assign.forEach(([i, v]) => { r.dice[i].value = v; });
    let best = null;
    for (const m of S.listMoves(s)) { const v = evaluate(s, m); if (!best || v > best.v) best = { v, sel: m.sel, assign }; }
    r.dice.forEach((d, i) => { d.value = orig[i]; });
    return best;
  };
  let best = tryAssign([]);
  for (const a of combos(wild)) if (a.length) { const m = tryAssign(a); if (m && (!best || m.v > best.v)) best = m; }
  if (!best && settable.length) for (const a of combos(settable.concat(wild))) { const m = tryAssign(a); if (m && (!best || m.v > best.v)) best = m; }
  return best;
}

function playBoard(s, bot) {
  let guard = 0;
  while (s.phase === 'board' && guard++ < 500) {
    const b = s.board;
    if (!b.roll) {
      if (b.unbanked > 0) {
        if (b.banked + b.unbanked >= b.target) { S.bank(s); continue; }
        const pEff = Math.pow(S.bustChance(s, chooseOneDie(s)), b.rerolls + 1);
        if (pEff > bot.risk) { S.bank(s); continue; }
      }
      S.roll(s, chooseOneDie(s));
      continue;
    }
    const m = bestMove(s);
    if (m) { m.assign.forEach(([i, v]) => S.adjust(s, i, v)); S.close(s, m.sel); }
    else if (b.rerolls > 0) S.reroll(s);
    else S.giveUp(s);
  }
}

function placeTarget(s, bot, id) {
  for (const v of PLACE[id] || []) {
    const i = s.tabs.findIndex(t => t.v === v);
    if (i < 0 || !S.canPlace(s, id, i)) continue;
    const cur = s.tabs[i].sp && S.BY_ID[s.tabs[i].sp];
    if (!cur) return i;
    if (bot.style !== 'any' && cur.style !== bot.style) return i;
  }
  return -1;
}

function shop(s, bot) {
  if (!bot.buys) return S.leaveShop(s);
  let rerolled = 0;
  for (let guard = 0; guard < 30; guard++) {
    let bought = false;
    for (let k = 0; k < 3 && !bought; k++) {
      const o = s.shop.offers[k];
      if (o.sold || o.price > s.gold) continue;
      const c = S.BY_ID[o.id];
      if (bot.style !== 'any' && c.style !== bot.style) continue;
      if (o.kind === 'up') { const i = placeTarget(s, bot, o.id); if (i >= 0) bought = S.buy(s, k, i); }
      else if (o.id === 'echo') { if (!s.echo) bought = S.buy(s, k); }
      else if (s.dice.includes('d6')) bought = S.buy(s, k, s.dice.indexOf('d6'));
      if (!bought) o.sold = true; // nie pasuje — pomiń
    }
    if (bought) continue;
    if (rerolled < 2 && s.gold >= s.shop.rerollPrice + s.cfg.priceUpgrade) { S.shopReroll(s); rerolled++; continue; }
    break;
  }
  if (bot.addTabs) while (S.addTab(s)) { /* do 12 */ }
  S.leaveShop(s);
}

function playRun(seed, bot, cfg) {
  const s = S.newRun(seed, cfg);
  for (let guard = 0; guard < 100 && ['board', 'shop', 'core'].includes(s.phase); guard++) {
    if (s.phase === 'board') playBoard(s, bot);
    else if (s.phase === 'core') S.chooseCore(s, bot.core || S.CORES[seed % 3].id);
    else shop(s, bot);
  }
  return { won: s.phase === 'won', boards: s.boardIndex + (s.phase === 'won' ? 1 : 0), stb: s.stats.stb, busts: s.stats.busts, best: s.stats.best, combos: s.stats.combos };
}

module.exports = { BOTS, playRun };
