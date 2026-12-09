// Shut the Box Roguelite — silnik prototypu v0.1
// Reguły: DEC-005, DEC-011..019, DEC-021, DEC-025, DEC-026 (docs/DECISIONS.md).
// Parametry oznaczone [ZAŁ] to założenia prototypu do weryfikacji symulacją.
// Działa w przeglądarce (window.STB) i w Node (require).
(function (root) {
  'use strict';

  const CONFIG = {
    boards: 8,               // DEC-018
    rollsPerBoard: 6,        // DEC-013
    rerollsPerBoard: 2,      // DEC-013
    threshold1: 20,          // [ZAŁ] próg planszy 1, kalibrowany symulacją (sim/RESULTS.md)
    thresholdGrowth: 1.4,    // DEC-016
    stbMult: 3,              // DEC-015
    goldWin: 3,              // [ZAŁ] DEC-017: złoto za wygraną planszę
    goldPerUnusedRoll: 1,    // [ZAŁ] DEC-017
    goldStb: 3,              // [ZAŁ] DEC-017
    priceTab: 4,             // [ZAŁ]
    priceDie: 5,             // [ZAŁ]
    priceShopReroll: 1,      // [ZAŁ] rośnie o 1 przy każdym przerzucie w tym sklepie
    priceAddTab: 4,          // [ZAŁ] dodaje klapkę o wartości max+1 (do 12)
    priceRemoveTab: 3,       // [ZAŁ]
    minTabs: 4,
    maxTabValue: 12,
    // Liczby efektów z DEC-025 (do strojenia symulacją).
    fx: { fanPer: 1, twinMul: 2, cascade: 2, scope: 3, double: 4, gold9: 3, gambler: 2, keystone: 4 },
  };

  // DEC-025
  const CONTENT = [
    { id: 'domino', kind: 'tab', style: 'chain', name: 'Domino', desc: 'Po zamknięciu zamyka też klapkę o wartości +1, jeśli jest otwarta.' },
    { id: 'fan', kind: 'tab', style: 'chain', name: 'Wachlarz', desc: '+1 do mnożnika za każdą inną klapkę zamkniętą w tym samym rzucie.' },
    { id: 'twin', kind: 'tab', style: 'chain', name: 'Bliźniak', desc: 'Liczy się jako dwie klapki dla łańcuchów; daje 2× swoją wartość.' },
    { id: 'cascade', kind: 'tab', style: 'chain', name: 'Kaskada', desc: 'Zamknięta razem z 2+ innymi klapkami: +2 do mnożnika serii.' },
    { id: 'scope', kind: 'tab', style: 'precision', name: 'Celownik', desc: '+3 do mnożnika, gdy zamkniesz ją jako jedyną klapkę w rzucie.' },
    { id: 'double', kind: 'tab', style: 'precision', name: 'Dubel', desc: '+4 do mnożnika, gdy zamkniesz ją rzutem z dubletem.' },
    { id: 'anchor', kind: 'tab', style: 'precision', name: 'Kotwica', desc: 'Po zamknięciu: +1 przerzut na tę planszę.' },
    { id: 'gold9', kind: 'tab', style: 'precision', name: 'Złota Dziewiątka', desc: 'Jej wartość liczy się ×3.', fixedValue: 9 },
    { id: 'gambler', kind: 'tab', style: 'risk', name: 'Hazardzista', desc: 'Rzut, w którym ją zamkniesz, podnosi mnożnik serii o +2 zamiast +1.' },
    { id: 'net', kind: 'tab', style: 'risk', name: 'Siatka', desc: 'Raz na planszę pierwsze pęknięcie nie kasuje niezabankowanych punktów.' },
    { id: 'piggy', kind: 'tab', style: 'risk', name: 'Skarbonka', desc: 'Przy Shut the Box: +1 złota za każdy rzut serii.' },
    { id: 'keystone', kind: 'tab', style: 'risk', name: 'Zwornik', desc: 'Shut the Box daje ×4 zamiast ×3.' },
    { id: 'heavy', kind: 'die', style: 'chain', name: 'Kość ciężka', desc: 'Ścianki 4–9.', faces: [4, 5, 6, 7, 8, 9] },
    { id: 'echo', kind: 'die', style: 'chain', name: 'Kość echo', desc: 'Do rzutu dochodzi trzecia kość 1–3.', faces: [1, 2, 3], extra: true },
    { id: 'd4', kind: 'die', style: 'precision', name: 'Kość k4', desc: 'Ścianki 1–4.', faces: [1, 2, 3, 4] },
    { id: 'settable', kind: 'die', style: 'precision', name: 'Kość ustawialna', desc: 'Raz na planszę ustawiasz jej wynik (1–6).', faces: [1, 2, 3, 4, 5, 6] },
    { id: 'wild', kind: 'die', style: 'risk', name: 'Kość dzika', desc: 'Ścianka 6 to joker: wybierasz 1–6.', faces: [1, 2, 3, 4, 5, 6] },
    { id: 'golddie', kind: 'die', style: 'risk', name: 'Kość złota', desc: 'Wyrzucona 6: +1 do mnożnika serii.', faces: [1, 2, 3, 4, 5, 6] },
  ];
  const D6 = { id: 'd6', kind: 'die', name: 'k6', faces: [1, 2, 3, 4, 5, 6] };
  const BY_ID = Object.fromEntries(CONTENT.map(c => [c.id, c]));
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

  function threshold(cfg, i) { return Math.round(cfg.threshold1 * Math.pow(cfg.thresholdGrowth, i)); }

  function newRun(seed, overrides) {
    const cfg = Object.assign({}, CONFIG, overrides || {});
    cfg.fx = Object.assign({}, CONFIG.fx, (overrides && overrides.fx) || {});
    const s = {
      cfg, seed, rng: mulberry32(seed >>> 0),
      boardIndex: 0, gold: 0,
      tabs: [1, 2, 3, 4, 5, 6, 7, 8, 9].map(v => ({ v, sp: null })), // DEC-021
      dice: ['d6', 'd6'], echo: false,
      phase: 'board', board: null, shop: null, log: [],
      stats: { stb: 0, busts: 0, banks: 0 },
    };
    startBoard(s);
    return s;
  }

  function log(s, msg) { s.log.push(msg); if (s.log.length > 200) s.log.shift(); }

  function startBoard(s) {
    s.phase = 'board';
    s.board = {
      target: threshold(s.cfg, s.boardIndex),
      open: s.tabs.map(() => true),
      rollsLeft: s.cfg.rollsPerBoard, rerolls: s.cfg.rerollsPerBoard,
      banked: 0, unbanked: 0, mult: 1, seriesRolls: 0,
      netUsed: false, setUsed: false, roll: null,
    };
    log(s, `Plansza ${s.boardIndex + 1}/${s.cfg.boards}, próg ${s.board.target}.`);
  }

  const has = (s, sp) => s.tabs.some(t => t.sp === sp);
  const openTabs = s => s.tabs.map((t, i) => i).filter(i => s.board.open[i]);
  // Klasyczna reguła: gdy zamknięte wszystkie klapki ≥7, wolno rzucać jedną kością.
  function canOneDie(s) { return s.tabs.every((t, i) => t.v < 7 || !s.board.open[i]); }

  function rollDice(s, oneDie) {
    const types = oneDie ? [s.dice[0]] : s.dice.slice();
    if (s.echo) types.push('echo');
    return types.map(id => {
      const f = BY_ID[id].faces;
      return { id, value: f[Math.floor(s.rng() * f.length)], set: false };
    });
  }

  function roll(s, oneDie) {
    const b = s.board;
    if (s.phase !== 'board' || b.roll || b.rollsLeft <= 0) return false;
    oneDie = !!oneDie && canOneDie(s);
    b.rollsLeft--;
    b.roll = { dice: rollDice(s, oneDie), oneDie };
    log(s, `Rzut: ${b.roll.dice.map(d => d.value).join(' + ')} = ${rollSum(b.roll)}`);
    if (!anyClosurePossible(s) && b.rerolls === 0) bust(s);
    return true;
  }

  function reroll(s) {
    const b = s.board;
    if (!b.roll || b.rerolls <= 0) return false;
    b.rerolls--;
    b.roll.dice = rollDice(s, b.roll.oneDie);
    log(s, `Przerzut: ${b.roll.dice.map(d => d.value).join(' + ')} = ${rollSum(b.roll)}`);
    if (!anyClosurePossible(s) && b.rerolls === 0) bust(s);
    return true;
  }

  // Kość dzika: wyrzucona 6 = joker (wartość 1–6). Kość ustawialna: raz na planszę dowolna wartość 1–6.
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

  const rollSum = r => r.dice.reduce((a, d) => a + d.value, 0);
  const isDoublet = r => r.dice.length >= 2 && r.dice[0].value === r.dice[1].value;

  function subsetsWithSum(s, target) {
    const idx = openTabs(s), out = [];
    const n = idx.length;
    for (let m = 1; m < (1 << n); m++) {
      let sum = 0; const sel = [];
      for (let k = 0; k < n; k++) if (m & (1 << k)) { sum += s.tabs[idx[k]].v; sel.push(idx[k]); }
      if (sum === target) out.push(sel);
    }
    return out;
  }

  // Wszystkie sumy osiągalne z bieżącego rzutu z użyciem jokera i kości ustawialnej.
  function possibleSums(s) {
    const r = s.board.roll; if (!r) return [];
    let sums = [0];
    r.dice.forEach((d, i) => {
      const vals = canAdjust(s, i) ? [1, 2, 3, 4, 5, 6] : [d.value];
      const next = new Set();
      sums.forEach(a => vals.forEach(v => next.add(a + v)));
      sums = [...next];
    });
    return sums;
  }
  function anyClosurePossible(s) {
    const r = s.board.roll; if (!r) return false;
    return possibleSums(s).some(t => subsetsWithSum(s, t).length > 0);
  }

  // Podgląd zamknięcia bez zmiany stanu (używany też przez boty).
  function previewClose(s, sel) {
    const b = s.board, r = b.roll;
    const closed = new Set(sel);
    // Domino: zamyka klapkę o wartości +1 (łańcuchowo).
    let changed = true;
    while (changed) {
      changed = false;
      for (const i of [...closed]) {
        if (s.tabs[i].sp !== 'domino') continue;
        const j = s.tabs.findIndex((t, k) => t.v === s.tabs[i].v + 1 && b.open[k] && !closed.has(k));
        if (j >= 0) { closed.add(j); changed = true; }
      }
    }
    const list = [...closed];
    const fx = s.cfg.fx;
    let base = 0, count = 0;
    for (const i of list) {
      const t = s.tabs[i];
      const mul = t.sp === 'twin' ? fx.twinMul : t.sp === 'gold9' ? fx.gold9 : 1;
      base += t.v * mul;
      count += t.sp === 'twin' ? 2 : 1;
    }
    let rollMult = b.mult;
    for (const i of list) {
      const sp = s.tabs[i].sp;
      if (sp === 'fan') rollMult += fx.fanPer * (count - 1);
      if (sp === 'scope' && count === 1) rollMult += fx.scope;
      if (sp === 'double' && isDoublet(r)) rollMult += fx.double;
    }
    let inc = list.some(i => s.tabs[i].sp === 'gambler') ? fx.gambler : 1;
    for (const i of list) if (s.tabs[i].sp === 'cascade' && count >= 3) inc += fx.cascade;
    inc += r.dice.filter(d => d.id === 'golddie' && d.value === 6).length;
    const rerollGain = list.filter(i => s.tabs[i].sp === 'anchor').length;
    const remaining = openTabs(s).filter(i => !closed.has(i)).length;
    return { closed: list, base, count, rollMult, points: base * rollMult, inc, rerollGain, stb: remaining === 0 };
  }

  function close(s, sel) {
    const b = s.board, r = b.roll;
    if (!r || !sel.length) return false;
    if (sel.some(i => !b.open[i])) return false;
    if (sel.reduce((a, i) => a + s.tabs[i].v, 0) !== rollSum(r)) return false;
    const p = previewClose(s, sel);
    p.closed.forEach(i => { b.open[i] = false; });
    b.unbanked += p.points;
    b.seriesRolls++;
    b.mult += p.inc;
    b.rerolls += p.rerollGain;
    b.roll = null;
    log(s, `Zamknięte: ${p.closed.map(i => s.tabs[i].v).join(', ')} → ${p.base} × ${p.rollMult} = ${p.points}. Mnożnik serii ×${b.mult}.`);
    if (p.stb) shutTheBox(s);
    afterAction(s);
    return true;
  }

  function shutTheBox(s) {
    const b = s.board;
    const m = has(s, 'keystone') ? s.cfg.fx.keystone : s.cfg.stbMult;
    const gold = s.cfg.goldStb + (has(s, 'piggy') ? b.seriesRolls : 0);
    b.unbanked *= m;
    s.gold += gold;
    s.stats.stb++;
    log(s, `SHUT THE BOX! Seria ×${m} = ${b.unbanked}, +${gold} złota.`);
    doBank(s);
    b.open = s.tabs.map(() => true);
  }

  function doBank(s) {
    const b = s.board;
    b.banked += b.unbanked; b.unbanked = 0; b.mult = 1; b.seriesRolls = 0;
  }

  function bank(s) {
    const b = s.board;
    if (s.phase !== 'board' || b.roll || b.unbanked <= 0) return false;
    log(s, `Bank: +${b.unbanked} (razem ${b.banked + b.unbanked}/${b.target}).`);
    doBank(s);
    s.stats.banks++;
    afterAction(s);
    return true;
  }

  function bust(s) {
    const b = s.board;
    s.stats.busts++;
    if (has(s, 'net') && !b.netUsed) {
      b.netUsed = true;
      log(s, `Pęknięcie! Siatka ratuje ${b.unbanked} pkt.`);
      doBank(s);
    } else {
      log(s, `Pęknięcie! Tracisz ${b.unbanked} niezabankowanych pkt.`);
      b.unbanked = 0; b.mult = 1; b.seriesRolls = 0;
    }
    b.open = s.tabs.map(() => true);
    b.roll = null;
    afterAction(s);
  }

  // Gracz rezygnuje z rzutu bez możliwego zamknięcia (gdy zostały przerzuty).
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
    openShop(s);
  }

  // DEC-019
  function makeOffer(s) {
    const pool = CONTENT.filter(c => !(c.id === 'echo' && s.echo));
    const c = pool[Math.floor(s.rng() * pool.length)];
    const o = { id: c.id, kind: c.kind, price: c.kind === 'tab' ? s.cfg.priceTab : s.cfg.priceDie, sold: false };
    if (c.kind === 'tab') {
      const values = [...new Set(s.tabs.map(t => t.v))];
      o.value = c.fixedValue || values[Math.floor(s.rng() * values.length)];
    }
    return o;
  }
  function openShop(s) {
    s.phase = 'shop';
    s.shop = { offers: [0, 1, 2].map(() => makeOffer(s)), rerollPrice: s.cfg.priceShopReroll };
  }
  function shopReroll(s) {
    if (s.phase !== 'shop' || s.gold < s.shop.rerollPrice) return false;
    s.gold -= s.shop.rerollPrice; s.shop.rerollPrice++;
    s.shop.offers = [0, 1, 2].map(() => makeOffer(s));
    return true;
  }
  // slot: dla kości — który slot zastąpić (0/1); dla klapki ignorowane.
  function buy(s, k, slot) {
    const o = s.shop && s.shop.offers[k];
    if (s.phase !== 'shop' || !o || o.sold || s.gold < o.price) return false;
    if (o.kind === 'tab') {
      const j = s.tabs.findIndex(t => t.v === o.value);
      if (j >= 0) s.tabs[j] = { v: o.value, sp: o.id }; else s.tabs.push({ v: o.value, sp: o.id });
      s.tabs.sort((a, b) => a.v - b.v);
    } else if (o.id === 'echo') {
      if (s.echo) return false; s.echo = true;
    } else {
      slot = slot === undefined ? (s.dice[0] === 'd6' ? 0 : s.dice[1] === 'd6' ? 1 : 0) : slot;
      s.dice[slot] = o.id;
    }
    s.gold -= o.price; o.sold = true;
    log(s, `Kupiono: ${BY_ID[o.id].name}${o.value ? ' (' + o.value + ')' : ''}.`);
    return true;
  }
  function addTab(s) {
    const max = Math.max(...s.tabs.map(t => t.v));
    if (s.phase !== 'shop' || s.gold < s.cfg.priceAddTab || max >= s.cfg.maxTabValue) return false;
    s.gold -= s.cfg.priceAddTab; s.tabs.push({ v: max + 1, sp: null });
    log(s, `Dodano klapkę ${max + 1}.`);
    return true;
  }
  function removeTab(s, i) {
    if (s.phase !== 'shop' || s.gold < s.cfg.priceRemoveTab || s.tabs.length <= s.cfg.minTabs || !s.tabs[i]) return false;
    s.gold -= s.cfg.priceRemoveTab;
    log(s, `Usunięto klapkę ${s.tabs[i].v}.`);
    s.tabs.splice(i, 1);
    return true;
  }
  function leaveShop(s) {
    if (s.phase !== 'shop') return false;
    s.boardIndex++; s.shop = null; startBoard(s);
    return true;
  }

  // Prawdopodobieństwo pęknięcia następnego rzutu (bez przerzutów), dokładnie.
  // Uwzględnia jokera (kość dzika) i niewykorzystaną kość ustawialną.
  function bustChance(s, oneDie) {
    const types = (oneDie ? [s.dice[0]] : s.dice.slice()).concat(s.echo ? ['echo'] : []);
    const reach = reachableSums(s);
    let outcomes = [{ sums: [0], p: 1 }];
    for (const id of types) {
      const f = BY_ID[id].faces, next = [];
      for (const o of outcomes) for (const v of f) {
        const flex = (id === 'wild' && v === 6) || (id === 'settable' && !s.board.setUsed);
        const vals = flex ? [1, 2, 3, 4, 5, 6] : [v];
        const sums = [...new Set(o.sums.flatMap(a => vals.map(x => a + x)))];
        next.push({ sums, p: o.p / f.length });
      }
      outcomes = next;
    }
    let bustP = 0;
    for (const o of outcomes) if (!o.sums.some(x => reach.has(x))) bustP += o.p;
    return bustP;
  }
  function reachableSums(s) {
    const idx = openTabs(s), set = new Set();
    const n = idx.length;
    for (let m = 1; m < (1 << n); m++) {
      let sum = 0;
      for (let k = 0; k < n; k++) if (m & (1 << k)) sum += s.tabs[idx[k]].v;
      set.add(sum);
    }
    return set;
  }

  const API = {
    CONFIG, CONTENT, BY_ID, STYLE_NAMES, threshold,
    newRun, roll, reroll, adjust, canAdjust, close, bank, giveUp, previewClose,
    subsetsWithSum, possibleSums, anyClosurePossible, rollSum, isDoublet, canOneDie,
    buy, addTab, removeTab, shopReroll, leaveShop, bustChance, openTabs, has,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.STB = API;
})(typeof window !== 'undefined' ? window : globalThis);
