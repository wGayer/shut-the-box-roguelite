// Shut the Box Roguelite — silnik prototypu v0.3
// Reguły: DEC-005, DEC-011..019, DEC-026..035 (docs/DECISIONS.md).
// Parametry [ZAŁ] to założenia prototypu (DEC-030), do weryfikacji symulacją.
// Działa w przeglądarce (window.STB) i w Node (require).
(function (root) {
  'use strict';

  const CONFIG = {
    version: '0.3',
    boards: 8,               // DEC-018
    rollsPerBoard: 6,        // DEC-013
    rerollsPerBoard: 2,      // DEC-013
    threshold1: 20,          // [ZAŁ] DEC-030
    thresholdGrowth: 1.4,    // DEC-016
    stbMult: 3,              // DEC-015
    goldWin: 3, goldPerUnusedRoll: 1, goldStb: 3,   // [ZAŁ] DEC-017, DEC-030
    priceUpgrade: 4, priceDie: 5, priceShopReroll: 1, priceAddTab: 4, priceRemoveTab: 3, // [ZAŁ]
    coreAfterBoard: 2,       // DEC-033: rdzeń po planszy 2
    seriaFrom: 4,            // DEC-033: Seria = 4. lub dalszy rzut serii
    threePick: true,         // [ZAŁ] Trzy kości: czy wolno użyć sumy dowolnych 2 kości
    minTabs: 4, maxTabValue: 12,
  };

  // DEC-033. base = siła na poziomie 0; rośnie o +1 za każde zadziałanie układu (DEC-031).
  const CONTENT = [
    { id: 'scope', kind: 'up', style: 'precision', name: 'Celownik', combo: 'solo', base: 2, grows: true, desc: 'Solo: +{x} do mnożnika. Rośnie +1 po każdym Solo.' },
    { id: 'double', kind: 'up', style: 'precision', name: 'Dubel', combo: 'dublet', base: 3, grows: true, desc: 'Dublet: +{x} do mnożnika. Rośnie +1 po każdym Dublecie.' },
    { id: 'gold9', kind: 'up', style: 'precision', name: 'Złota Dziewiątka', combo: 'solo', base: 3, grows: true, only: 9, desc: 'Wartość klapki ×{x}. Rośnie +1 po każdym Solo. Tylko na 9.' },
    { id: 'anchor', kind: 'up', style: 'precision', name: 'Kotwica', combo: 'solo', base: 1, desc: 'Solo: +1 przerzut na tę planszę.' },
    { id: 'fan', kind: 'up', style: 'chain', name: 'Wachlarz', combo: 'lancuch', base: 2, grows: true, desc: 'Łańcuch: +{x} do mnożnika. Rośnie +1 po każdym Łańcuchu.' },
    { id: 'cascade', kind: 'up', style: 'chain', name: 'Kaskada', combo: 'lancuch', base: 2, grows: true, desc: 'Łańcuch: +{x} do mnożnika serii. Rośnie +1 po każdym Łańcuchu.' },
    { id: 'twin', kind: 'up', style: 'chain', name: 'Bliźniak', combo: null, base: 2, desc: 'Liczy się jako 2 klapki; jej punkty ×2.' },
    { id: 'domino', kind: 'up', style: 'chain', name: 'Domino', combo: null, base: 0, desc: 'Po zamknięciu zamyka też klapkę o wartości +1.' },
    { id: 'gambler', kind: 'up', style: 'risk', name: 'Hazardzista', combo: 'seria', base: 3, grows: true, desc: 'Seria: +{x} do mnożnika. Rośnie +1 po każdej Serii.' },
    { id: 'stairs', kind: 'up', style: 'risk', name: 'Schodek', combo: 'strit', base: 2, grows: true, desc: 'Strit: +{x} do mnożnika. Rośnie +1 po każdym Stricie.' },
    { id: 'piggy', kind: 'up', style: 'risk', name: 'Skarbonka', combo: 'seria', base: 1, grows: true, desc: 'Seria: +{x} złota. +1 złota co 3 Serie.' },
    { id: 'net', kind: 'up', style: 'risk', name: 'Siatka', combo: null, base: 0, desc: 'Raz na planszę pęknięcie nie kasuje punktów serii.' },
    { id: 'd4', kind: 'die', style: 'precision', name: 'Kość k4', faces: [1, 2, 3, 4], desc: 'Ścianki 1–4.' },
    { id: 'settable', kind: 'die', style: 'precision', name: 'Kość ustawialna', faces: [1, 2, 3, 4, 5, 6], desc: 'Raz na planszę ustawiasz jej wynik 1–6.' },
    { id: 'heavy', kind: 'die', style: 'chain', name: 'Kość ciężka', faces: [4, 5, 6, 7, 8, 9], desc: 'Ścianki 4–9.' },
    { id: 'echo', kind: 'die', style: 'chain', name: 'Kość echo', faces: [1, 2, 3], extra: true, desc: 'Trzecia kość 1–3 dodawana do sumy.' },
    { id: 'wild', kind: 'die', style: 'risk', name: 'Kość dzika', faces: [1, 2, 3, 4, 5, 6], desc: 'Wyrzucona 6 to joker: wybierasz 1–6.' },
    { id: 'golddie', kind: 'die', style: 'risk', name: 'Kość złota', faces: [1, 2, 3, 4, 5, 6], desc: 'Wyrzucona 6: +1 do mnożnika serii.' },
  ];
  const CORES = [
    { id: 'separate', style: 'precision', name: 'Osobno', desc: 'Każda kość może zamknąć osobną klapkę o swojej wartości (każda liczy się jako Solo).' },
    { id: 'three', style: 'chain', name: 'Trzy kości', desc: 'Rzucasz trzecią k6 i używasz sumy dowolnych 2 albo wszystkich 3 kości.' },
    { id: 'diff', style: 'risk', name: 'Różnica', desc: 'Możesz użyć różnicy dwóch pierwszych kości zamiast sumy.' },
  ];
  const COMBOS = { solo: 'Solo', lancuch: 'Łańcuch', strit: 'Strit', dublet: 'Dublet', seria: 'Seria' };
  const D6 = { id: 'd6', kind: 'die', name: 'k6', faces: [1, 2, 3, 4, 5, 6], desc: 'Zwykła kość.' };
  const BY_ID = Object.fromEntries(CONTENT.concat(CORES).map(c => [c.id, c]));
  BY_ID.d6 = D6;
  const STYLE_NAMES = { chain: 'Łańcuchy', precision: 'Precyzja', risk: 'Ryzyko' };

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const threshold = (cfg, i) => Math.round(cfg.threshold1 * Math.pow(cfg.thresholdGrowth, i));
  const upPower = t => t.sp ? BY_ID[t.sp].base + (BY_ID[t.sp].grows ? t.lvl : 0) : 0;
  function upDesc(t) {
    const c = BY_ID[t.sp]; if (!c) return '';
    const x = c.id === 'piggy' ? 1 + Math.floor(t.lvl / 3) : upPower(t);
    return c.desc.replace('{x}', x);
  }

  function newRun(seed, overrides) {
    const cfg = Object.assign({}, CONFIG, overrides || {});
    const s = {
      cfg, seed, rng: mulberry32(seed >>> 0),
      boardIndex: 0, gold: 0, core: null,
      tabs: [1, 2, 3, 4, 5, 6, 7, 8, 9].map(v => ({ v, sp: null, lvl: 0 })),
      dice: ['d6', 'd6'], echo: false,
      phase: 'board', board: null, shop: null, log: [], last: null,
      stats: { stb: 0, busts: 0, banks: 0, best: 0, combos: {} },
    };
    startBoard(s);
    return s;
  }
  function log(s, msg) { s.log.push(msg); if (s.log.length > 300) s.log.shift(); }

  function startBoard(s) {
    s.phase = 'board';
    s.board = {
      target: threshold(s.cfg, s.boardIndex), open: s.tabs.map(() => true),
      rollsLeft: s.cfg.rollsPerBoard, rerolls: s.cfg.rerollsPerBoard,
      banked: 0, unbanked: 0, mult: 1, seriesRolls: 0, netUsed: false, setUsed: false, roll: null,
    };
    log(s, `Plansza ${s.boardIndex + 1}/${s.cfg.boards}, próg ${s.board.target}.`);
  }

  const has = (s, sp) => s.tabs.some(t => t.sp === sp);
  const openTabs = s => s.tabs.map((t, i) => i).filter(i => s.board.open[i]);
  const canOneDie = s => s.tabs.every((t, i) => t.v < 7 || !s.board.open[i]);

  function diceTypes(s, oneDie) {
    const t = oneDie ? [s.dice[0]] : s.dice.slice();
    if (s.core === 'three' && !oneDie) t.push('d6');
    if (s.echo) t.push('echo');
    return t;
  }
  function rollDice(s, oneDie) {
    return diceTypes(s, oneDie).map(id => { const f = BY_ID[id].faces; return { id, value: f[Math.floor(s.rng() * f.length)], set: false }; });
  }

  function roll(s, oneDie) {
    const b = s.board;
    if (s.phase !== 'board' || b.roll || b.rollsLeft <= 0) return false;
    oneDie = !!oneDie && canOneDie(s);
    b.rollsLeft--;
    b.roll = { dice: rollDice(s, oneDie), oneDie };
    log(s, `Rzut: ${b.roll.dice.map(d => d.value).join(' · ')}`);
    if (!anyClosurePossible(s) && b.rerolls === 0) bust(s);
    return true;
  }
  function reroll(s) {
    const b = s.board;
    if (!b.roll || b.rerolls <= 0) return false;
    b.rerolls--;
    b.roll.dice = rollDice(s, b.roll.oneDie);
    log(s, `Przerzut: ${b.roll.dice.map(d => d.value).join(' · ')}`);
    if (!anyClosurePossible(s) && b.rerolls === 0) bust(s);
    return true;
  }

  function canAdjust(s, i) {
    const d = s.board.roll && s.board.roll.dice[i];
    if (!d) return false;
    if (d.id === 'wild' && (d.rolled === undefined ? d.value === 6 : d.rolled === 6)) return true;
    if (d.id === 'settable' && (!s.board.setUsed || d.set)) return true;
    return false;
  }
  function adjust(s, i, v) {
    const d = s.board.roll.dice[i];
    if (!canAdjust(s, i) || v < 1 || v > 6) return false;
    if (d.rolled === undefined) d.rolled = d.value;
    if (d.id === 'settable' && !d.set) { s.board.setUsed = true; d.set = true; }
    d.value = v;
    return true;
  }

  const hasDoublet = vals => vals.some((v, i) => vals.indexOf(v) !== i);

  // Interpretacje zaznaczonych klapek wobec wartości kości.
  function interpretations(s, sel, vals) {
    const out = [];
    if (!sel.length) return out;
    const sum = sel.reduce((a, i) => a + s.tabs[i].v, 0);
    const total = vals.reduce((a, v) => a + v, 0);
    if (sum === total) out.push({ mode: 'sum', label: 'suma', groups: [sel] });
    if (s.core === 'three' && s.cfg.threePick && sum !== total) {
      let ok = false;
      for (let a = 0; a < vals.length && !ok; a++) for (let b = a + 1; b < vals.length && !ok; b++) if (vals[a] + vals[b] === sum) ok = true;
      if (ok) out.push({ mode: 'pick', label: 'suma 2 kości', groups: [sel] });
    }
    if (s.core === 'diff' && vals.length >= 2 && sum > 0 && Math.abs(vals[0] - vals[1]) === sum)
      out.push({ mode: 'diff', label: 'różnica', groups: [sel] });
    if (s.core === 'separate' && sel.length <= vals.length) {
      const pool = vals.slice(); let ok = true;
      for (const i of sel) { const k = pool.indexOf(s.tabs[i].v); if (k < 0) { ok = false; break; } pool.splice(k, 1); }
      if (ok) out.push({ mode: 'separate', label: 'osobno', groups: sel.map(i => [i]) });
    }
    return out;
  }

  // Wynik jednej grupy (DEC-014, DEC-026, DEC-031, DEC-033).
  function scoreGroup(s, group, vals, closedSet, seriaActive) {
    const b = s.board;
    const g = group.slice();
    let changed = true;
    while (changed) { // Domino
      changed = false;
      for (const i of g.slice()) {
        if (s.tabs[i].sp !== 'domino') continue;
        const j = s.tabs.findIndex((t, k) => t.v === s.tabs[i].v + 1 && b.open[k] && !closedSet.has(k));
        if (j >= 0) { g.push(j); closedSet.add(j); changed = true; }
      }
    }
    const count = g.reduce((a, i) => a + (s.tabs[i].sp === 'twin' ? 2 : 1), 0);
    const sorted = g.map(i => s.tabs[i].v).sort((a, c) => a - c);
    const combos = {
      solo: count === 1,
      lancuch: count >= 3,
      strit: g.length >= 2 && sorted.every((v, k) => k === 0 || v === sorted[k - 1] + 1),
      dublet: hasDoublet(vals),
      seria: seriaActive,
    };
    let base = 0;
    for (const i of g) {
      const t = s.tabs[i];
      const mul = t.sp === 'twin' ? BY_ID.twin.base : t.sp === 'gold9' ? upPower(t) : 1;
      base += t.v * mul;
    }
    const parts = [{ label: 'seria', value: b.mult }], triggered = [];
    let mult = b.mult, inc = 0, rerolls = 0, gold = 0;
    for (const i of g) {
      const t = s.tabs[i], c = t.sp && BY_ID[t.sp];
      if (!c) continue;
      if (c.combo && !combos[c.combo]) continue;
      const x = upPower(t);
      if (['scope', 'double', 'fan', 'gambler', 'stairs'].includes(c.id)) { mult += x; parts.push({ label: c.name, value: x }); }
      if (c.id === 'cascade') { inc += x; parts.push({ label: c.name + ' (seria)', value: x, series: true }); }
      if (c.id === 'gold9') parts.push({ label: c.name + ' (wartość ×' + x + ')', value: 0, info: true });
      if (c.id === 'anchor') rerolls += 1;
      if (c.id === 'piggy') gold += 1 + Math.floor(t.lvl / 3);
      if (c.combo || c.id === 'twin') triggered.push(i);
    }
    return { tabs: g, base, mult, points: base * mult, parts, combos, triggered, inc, rerolls, gold };
  }

  function evalInterp(s, it, vals) {
    const b = s.board;
    const closedSet = new Set(it.groups.flat());
    const seriaActive = b.seriesRolls + 1 >= s.cfg.seriaFrom;
    const groups = it.groups.map(g => scoreGroup(s, g, vals, closedSet, seriaActive));
    const points = groups.reduce((a, g) => a + g.points, 0);
    let inc = 1 + groups.reduce((a, g) => a + g.inc, 0);
    inc += b.roll.dice.filter(d => d.id === 'golddie' && d.value === 6).length;
    const closed = [...closedSet];
    const remaining = openTabs(s).filter(i => !closedSet.has(i)).length;
    return {
      mode: it.mode, label: it.label, groups, points, inc, closed, stb: remaining === 0,
      rerollGain: groups.reduce((a, g) => a + g.rerolls, 0), gold: groups.reduce((a, g) => a + g.gold, 0),
    };
  }

  // Najlepsza interpretacja zaznaczenia (albo null, jeśli niepoprawne).
  function previewClose(s, sel) {
    const r = s.board.roll;
    if (!r || !sel.length || sel.some(i => !s.board.open[i])) return null;
    const vals = r.dice.map(d => d.value);
    let best = null;
    for (const it of interpretations(s, sel, vals)) {
      const p = evalInterp(s, it, vals);
      if (!best || p.points > best.points) best = p;
    }
    return best;
  }

  function close(s, sel) {
    const b = s.board;
    const p = previewClose(s, sel);
    if (!p) return false;
    p.closed.forEach(i => { b.open[i] = false; });
    b.unbanked += p.points;
    b.seriesRolls++;
    b.mult += p.inc;
    b.rerolls += p.rerollGain;
    s.gold += p.gold;
    for (const g of p.groups) for (const i of g.triggered) { const c = BY_ID[s.tabs[i].sp]; if (c && c.grows) s.tabs[i].lvl++; }
    for (const g of p.groups) for (const [k, on] of Object.entries(g.combos)) if (on) s.stats.combos[k] = (s.stats.combos[k] || 0) + 1;
    s.stats.best = Math.max(s.stats.best, p.points);
    s.last = p;
    const desc = p.groups.map(g => `${g.base} × ${g.mult}`).join(' + ');
    const cmb = [...new Set(p.groups.flatMap(g => Object.keys(g.combos).filter(k => g.combos[k]).map(k => COMBOS[k])))];
    log(s, `Zamknięte ${p.closed.map(i => s.tabs[i].v).join(', ')} (${p.label}${cmb.length ? '; ' + cmb.join(', ') : ''}): ${desc} = ${p.points}${p.gold ? `, +${p.gold} zł.` : ''}`);
    b.roll = null;
    if (p.stb) shutTheBox(s);
    afterAction(s);
    return true;
  }

  function shutTheBox(s) {
    const b = s.board;
    b.unbanked *= s.cfg.stbMult;
    s.gold += s.cfg.goldStb;
    s.stats.stb++;
    log(s, `SHUT THE BOX! Seria ×${s.cfg.stbMult} = ${b.unbanked}, +${s.cfg.goldStb} złota.`);
    doBank(s);
    b.open = s.tabs.map(() => true);
  }
  function doBank(s) { const b = s.board; b.banked += b.unbanked; b.unbanked = 0; b.mult = 1; b.seriesRolls = 0; }
  function bank(s) {
    const b = s.board;
    if (s.phase !== 'board' || b.roll || b.unbanked <= 0) return false;
    log(s, `Bank: +${b.unbanked} (razem ${b.banked + b.unbanked}/${b.target}). Plansza otwarta.`);
    doBank(s); s.stats.banks++;
    b.open = s.tabs.map(() => true); // DEC-035
    afterAction(s);
    return true;
  }
  function bust(s) {
    const b = s.board;
    s.stats.busts++;
    if (has(s, 'net') && !b.netUsed) { b.netUsed = true; log(s, `Pęknięcie! Siatka ratuje ${b.unbanked} pkt.`); doBank(s); }
    else { log(s, `Pęknięcie! Tracisz ${b.unbanked} pkt serii.`); b.unbanked = 0; b.mult = 1; b.seriesRolls = 0; }
    b.open = s.tabs.map(() => true); b.roll = null;
    afterAction(s);
  }
  function giveUp(s) { if (!s.board.roll) return false; bust(s); return true; }

  function afterAction(s) {
    const b = s.board;
    if (s.phase !== 'board') return;
    if (b.banked >= b.target) return winBoard(s);
    if (b.rollsLeft === 0 && !b.roll) {
      if (b.unbanked > 0) { log(s, `Koniec rzutów, auto-bank +${b.unbanked}.`); doBank(s); }
      if (b.banked >= b.target) return winBoard(s);
      s.phase = 'lost';
      log(s, `Porażka na planszy ${s.boardIndex + 1}: ${b.banked}/${b.target}.`);
    }
  }
  function winBoard(s) {
    const b = s.board;
    const gold = s.cfg.goldWin + b.rollsLeft * s.cfg.goldPerUnusedRoll;
    s.gold += gold;
    log(s, `Plansza ${s.boardIndex + 1} wygrana (${b.banked}/${b.target}), +${gold} złota.`);
    if (s.boardIndex + 1 >= s.cfg.boards) { s.phase = 'won'; log(s, 'Run wygrany!'); return; }
    if (s.boardIndex + 1 === s.cfg.coreAfterBoard && !s.core) { s.phase = 'core'; return; }
    openShop(s);
  }
  function chooseCore(s, id) {
    if (s.phase !== 'core' || !CORES.some(c => c.id === id)) return false;
    s.core = id; log(s, `Rdzeń: ${BY_ID[id].name}.`);
    openShop(s);
    return true;
  }

  // Sklep (DEC-019, DEC-027)
  function makeOffer(s) {
    const pool = CONTENT.filter(c => !(c.id === 'echo' && s.echo) && !(c.only && !s.tabs.some(t => t.v === c.only)));
    const c = pool[Math.floor(s.rng() * pool.length)];
    return { id: c.id, kind: c.kind, price: c.kind === 'up' ? s.cfg.priceUpgrade : s.cfg.priceDie, sold: false };
  }
  function openShop(s) { s.phase = 'shop'; s.shop = { offers: [0, 1, 2].map(() => makeOffer(s)), rerollPrice: s.cfg.priceShopReroll }; }
  function shopReroll(s) {
    if (s.phase !== 'shop' || s.gold < s.shop.rerollPrice) return false;
    s.gold -= s.shop.rerollPrice; s.shop.rerollPrice++;
    s.shop.offers = [0, 1, 2].map(() => makeOffer(s));
    return true;
  }
  function canPlace(s, id, i) { const c = BY_ID[id], t = s.tabs[i]; return !!t && (!c.only || t.v === c.only); }
  // arg: indeks klapki dla ulepszenia; slot (0/1) dla kości.
  function buy(s, k, arg) {
    const o = s.shop && s.shop.offers[k];
    if (s.phase !== 'shop' || !o || o.sold || s.gold < o.price) return false;
    if (o.kind === 'up') {
      if (!canPlace(s, o.id, arg)) return false;
      s.tabs[arg] = { v: s.tabs[arg].v, sp: o.id, lvl: 0 };
      log(s, `${BY_ID[o.id].name} na klapce ${s.tabs[arg].v}.`);
    } else if (o.id === 'echo') {
      if (s.echo) return false; s.echo = true; log(s, 'Kupiono Kość echo.');
    } else {
      const slot = arg === 0 || arg === 1 ? arg : (s.dice[0] === 'd6' ? 0 : 1);
      s.dice[slot] = o.id; log(s, `Kupiono ${BY_ID[o.id].name}.`);
    }
    s.gold -= o.price; o.sold = true;
    return true;
  }
  function addTab(s) {
    const max = Math.max(...s.tabs.map(t => t.v));
    if (s.phase !== 'shop' || s.gold < s.cfg.priceAddTab || max >= s.cfg.maxTabValue) return false;
    s.gold -= s.cfg.priceAddTab; s.tabs.push({ v: max + 1, sp: null, lvl: 0 });
    log(s, `Dodano klapkę ${max + 1}.`);
    return true;
  }
  function removeTab(s, i) {
    if (s.phase !== 'shop' || s.gold < s.cfg.priceRemoveTab || s.tabs.length <= s.cfg.minTabs || !s.tabs[i]) return false;
    s.gold -= s.cfg.priceRemoveTab; log(s, `Usunięto klapkę ${s.tabs[i].v}.`); s.tabs.splice(i, 1);
    return true;
  }
  function leaveShop(s) { if (s.phase !== 'shop') return false; s.boardIndex++; s.shop = null; startBoard(s); return true; }

  function reachInfo(s) {
    const idx = openTabs(s), sums = new Set(), vals = new Set(idx.map(i => s.tabs[i].v));
    const n = idx.length;
    for (let m = 1; m < (1 << n); m++) { let a = 0; for (let k = 0; k < n; k++) if (m & (1 << k)) a += s.tabs[idx[k]].v; sums.add(a); }
    return { sums, vals };
  }
  function closableWith(s, vals, R) {
    const total = vals.reduce((a, v) => a + v, 0);
    if (R.sums.has(total)) return true;
    if (s.core === 'three' && s.cfg.threePick) for (let a = 0; a < vals.length; a++) for (let b = a + 1; b < vals.length; b++) if (R.sums.has(vals[a] + vals[b])) return true;
    if (s.core === 'diff' && vals.length >= 2) { const d = Math.abs(vals[0] - vals[1]); if (d > 0 && R.sums.has(d)) return true; }
    if (s.core === 'separate' && vals.some(v => R.vals.has(v))) return true;
    return false;
  }
  function anyClosurePossible(s) {
    const r = s.board.roll; if (!r) return false;
    const R = reachInfo(s);
    let combos = [[]];
    r.dice.forEach((d, i) => { const vs = canAdjust(s, i) ? [1, 2, 3, 4, 5, 6] : [d.value]; combos = combos.flatMap(c => vs.map(v => c.concat(v))); });
    return combos.some(v => closableWith(s, v, R));
  }
  // Dokładne prawdopodobieństwo pęknięcia następnego rzutu (bez przerzutów).
  function bustChance(s, oneDie) {
    const R = reachInfo(s);
    let outs = [{ sets: [[]], p: 1 }];
    for (const id of diceTypes(s, oneDie)) {
      const f = BY_ID[id].faces, next = [];
      for (const o of outs) for (const v of f) {
        const flex = (id === 'wild' && v === 6) || (id === 'settable' && !s.board.setUsed);
        const vs = flex ? [1, 2, 3, 4, 5, 6] : [v];
        next.push({ sets: o.sets.flatMap(a => vs.map(x => a.concat(x))), p: o.p / f.length });
      }
      outs = next;
    }
    let bp = 0;
    for (const o of outs) if (!o.sets.some(v => closableWith(s, v, R))) bp += o.p;
    return bp;
  }

  // Wszystkie poprawne ruchy dla bieżącego rzutu (boty).
  function listMoves(s) {
    const idx = openTabs(s), n = idx.length, out = [];
    for (let m = 1; m < (1 << n); m++) {
      const sel = []; for (let k = 0; k < n; k++) if (m & (1 << k)) sel.push(idx[k]);
      const p = previewClose(s, sel);
      if (p) out.push({ sel, p });
    }
    return out;
  }

  const API = {
    CONFIG, CONTENT, CORES, COMBOS, BY_ID, STYLE_NAMES, threshold, upPower, upDesc,
    newRun, roll, reroll, adjust, canAdjust, close, bank, giveUp, previewClose, listMoves,
    anyClosurePossible, canOneDie, chooseCore, canPlace,
    buy, addTab, removeTab, shopReroll, leaveShop, bustChance, openTabs, has,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.STB = API;
})(typeof window !== 'undefined' ? window : globalThis);
