// Boty do symulacji balansu (DEC-024): jeden na styl + punkty odniesienia.
'use strict';
const S = require('../prototype/engine.js');

const BOTS = {
  baseline:  { name: 'Bez buildu', style: null, buys: false, risk: 0.25 },
  mixed:     { name: 'Losowy build', style: 'any', buys: true, risk: 0.3 },
  chain:     { name: 'Łańcuchy', style: 'chain', buys: true, risk: 0.3 },
  precision: { name: 'Precyzja', style: 'precision', buys: true, risk: 0.25 },
  risk:      { name: 'Ryzyko', style: 'risk', buys: true, risk: 0.45, removeTabs: true },
};

function chooseOneDie(s) {
  if (!S.canOneDie(s)) return false;
  return S.bustChance(s, true) < S.bustChance(s, false);
}

// Ocena zamknięcia: punkty teraz + szansa przeżycia następnego rzutu × wartość kontynuacji.
function evaluate(s, sel, bot) {
  const b = s.board;
  const p = S.previewClose(s, sel);
  let value = p.points;
  if (p.stb) {
    const m = S.has(s, 'keystone') ? s.cfg.fx.keystone : s.cfg.stbMult;
    return value + (b.unbanked + p.points) * (m - 1) + 50;
  }
  if (b.rollsLeft === 0) return value;
  const saved = b.open.slice();
  p.closed.forEach(i => { b.open[i] = false; });
  const savedMult = b.mult; b.mult += p.inc;
  const surv = 1 - S.bustChance(s, chooseOneDie(s));
  b.mult = savedMult; b.open = saved;
  const cont = (b.mult + p.inc) * 7 + (b.unbanked + p.points) * 0.5;
  return value + surv * cont;
}

function bestMove(s, bot) {
  const r = s.board.roll;
  const adj = r.dice.map((d, i) => S.canAdjust(s, i) ? i : -1).filter(i => i >= 0);
  const orig = r.dice.map(d => d.value);
  const tryAssign = (assign) => {
    assign.forEach(([i, v]) => { r.dice[i].value = v; });
    const subs = S.subsetsWithSum(s, S.rollSum(r));
    let best = null;
    for (const sel of subs) {
      const v = evaluate(s, sel, bot);
      if (!best || v > best.v) best = { v, sel, assign };
    }
    r.dice.forEach((d, i) => { d.value = orig[i]; });
    return best;
  };
  let best = tryAssign([]);
  // Joker zawsze wolno ustawić; kość ustawialną bot zużywa tylko w razie pęknięcia.
  const wild = adj.filter(i => r.dice[i].id === 'wild');
  const settable = adj.filter(i => r.dice[i].id === 'settable');
  const combos = (idxs) => idxs.reduce((acc, i) => acc.flatMap(a => [1, 2, 3, 4, 5, 6].map(v => a.concat([[i, v]]))), [[]]);
  if (wild.length) for (const a of combos(wild)) { const m = tryAssign(a); if (m && (!best || m.v > best.v)) best = m; }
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
    const m = bestMove(s, bot);
    if (m) {
      m.assign.forEach(([i, v]) => S.adjust(s, i, v));
      S.close(s, m.sel);
    } else if (b.rerolls > 0) S.reroll(s);
    else S.giveUp(s);
  }
}

function wantOffer(s, bot, o) {
  const c = S.BY_ID[o.id];
  if (bot.style !== 'any' && c.style !== bot.style) return false;
  if (o.kind === 'tab') {
    const t = s.tabs.find(t => t.v === o.value);
    if (t && t.sp && (bot.style === 'any' || S.BY_ID[t.sp].style === bot.style)) return false;
  } else if (o.id === 'echo') {
    if (s.echo) return false;
  } else {
    if (!s.dice.includes('d6')) return false;
  }
  return true;
}

function shop(s, bot) {
  if (!bot.buys) return S.leaveShop(s);
  let rerolled = 0;
  for (;;) {
    const k = s.shop.offers.findIndex(o => !o.sold && o.price <= s.gold && wantOffer(s, bot, o));
    if (k >= 0 && S.buy(s, k)) continue;
    if (k >= 0) s.shop.offers[k].sold = true; // nie da się kupić — pomiń
    if (rerolled < 2 && s.gold >= s.shop.rerollPrice + s.cfg.priceTab) { S.shopReroll(s); rerolled++; continue; }
    break;
  }
  if (bot.removeTabs) {
    while (s.tabs.length > 7 && s.gold >= s.cfg.priceRemoveTab) {
      const i = s.tabs.findIndex(t => !t.sp);
      if (i < 0) break;
      S.removeTab(s, i);
    }
  }
  S.leaveShop(s);
}

function playRun(seed, bot, cfg) {
  const s = S.newRun(seed, cfg);
  while (s.phase === 'board' || s.phase === 'shop') {
    if (s.phase === 'board') playBoard(s, bot); else shop(s, bot);
  }
  return { won: s.phase === 'won', boards: s.boardIndex + (s.phase === 'won' ? 1 : 0), stb: s.stats.stb, busts: s.stats.busts };
}

module.exports = { BOTS, playRun };
