# Wyniki symulacji — prototyp v0.2 (2026-12-10)

Uruchomienie: `node sim/run.js --runs 500 --t1 20`. Treść: DEC-033, kryterium G2: DEC-024 + DEC-034.

## Wnioski

1. **Style grają już inaczej.** Profile układów się rozjechały: Precyzja robi ok. 19 Solo na run, Łańcuchy ok. 7,6 Łańcucha (inne style 1–2), Ryzyko najwięcej Stritów i Serii. W v0.1 wszystkie boty grały tak samo.
2. **Wynik rośnie przez run.** Najlepsze pojedyncze zamknięcie: 44 pkt bez buildu, 110–223 z buildem.
3. **G2 dalej niespełnione.** Łańcuchy 97,8%, Precyzja 24,6%, Ryzyko 14,8%; losowy build (71,2%) jest silniejszy od dwóch stylów.
4. **Rdzeń Trzy kości jest za silny dla każdego stylu** — tabela poniżej (próg 25, 150 runów): z nim Precyzja wygrywa 87%, bez niego 8–10%. Nawet wariant „tylko suma 3 kości” (`threePick: false`) daje Precyzji 39%.
5. **Ulepszenia Łańcuchów są najmocniejsze** — Łańcuchy wygrywają 70–75% także z cudzym rdzeniem.

## Styl × rdzeń (próg 25, 150 runów)

| Bot | Osobno | Trzy kości | Różnica |
| --- | ---: | ---: | ---: |
| Łańcuchy | 75% | 91% | 70% |
| Precyzja | 10% | 87% | 8% |
| Ryzyko | 2% | 69% | 4% |
| Bez buildu | 0% | 15% | 0% |

## Próg planszy 1 = 20 (×1,4 na planszę), 500 runów na bota

| Bot | Wygrane runy | Śr. plansz | Najlepszy rzut (śr.) | Pęknięcia / run | Solo / Łańcuch / Strit / Dublet / Seria na run |
| --- | ---: | ---: | ---: | ---: | --- |
| Bez buildu | 9.8% | 5.64 | 44 | 0.6 | 12.8 / 2.7 / 2.5 / 5.9 / 5.5 |
| Losowy build | 71.2% | 7.39 | 154 | 0.4 | 10.5 / 5.9 / 3.6 / 6.0 / 2.6 |
| Łańcuchy | 97.8% | 7.95 | 223 | 0.0 | 4.6 / 7.6 / 2.8 / 7.1 / 0.5 |
| Precyzja | 24.6% | 6.35 | 110 | 0.4 | 18.9 / 1.7 / 2.5 / 4.1 / 6.2 |
| Ryzyko | 14.8% | 6.28 | 70 | 0.7 | 14.9 / 1.1 / 4.1 / 4.1 / 6.3 |

G2 — style ≥30% i ≤2× (DEC-024): **nie** · losowy build najsłabszy (DEC-034): **nie**

---

# Archiwum: v0.1

Uruchomienie: `node sim/run.js --runs 1000 --sweep 15,20,25` (boty w `sim/bots.js`, silnik `prototype/engine.js`).
Kryterium G2 (DEC-024): bot każdego stylu wygrywa ≥30% runów i żaden styl nie jest >2× lepszy od innego.

## Wnioski

1. **Warunek symulacyjny G2 jest niespełniony** przy liczbach z DEC-025 i każdym sprawdzonym progu.
2. **Łańcuchy dominują** (68,5% przy progu 20), Precyzja (7%) i Ryzyko (2,3%) zostają daleko w tyle.
3. **Ryzyko jest słabe strukturalnie, nie liczbowo.** Shut the Box zdarza się 0,1–0,4 razy na run: suma klapek 1–9 to 45, średni rzut 2k6 to 7, a plansza ma 6 rzutów. Efekty stylu Ryzyko odpalają się więc za rzadko, nawet po podkręceniu liczb.
4. Bez kupowania gra jest nie do przejścia (0%), czyli budowanie jest potrzebne — to dobry znak.
5. Sam wzrost liczb Precyzji (Celownik +8, Dubel +10, Złota 9 ×6) podnosi ją do ok. 26%; osłabienie Wachlarza do +0,5 zbija Łańcuchy do ok. 50%.

Prototyp używa progu planszy 1 = 20 (założenie do decyzji).

## Próg planszy 1 = 15 (×1.4 na planszę), 1000 runów na bota

| Bot | Wygrane runy | Śr. plansz | Shut the Box / run | Pęknięcia / run |
| --- | ---: | ---: | ---: | ---: |
| Bez buildu |   0.2% | 5.83 | 0.10 | 0.8 |
| Losowy build |  64.0% | 7.38 | 0.31 | 0.6 |
| Łańcuchy |  88.5% | 7.78 | 0.18 | 0.5 |
| Precyzja |  24.0% | 6.46 | 0.07 | 0.7 |
| Ryzyko |   9.4% | 6.01 | 0.19 | 1.1 |

Warunek symulacyjny G2: **niespełniony**

## Próg planszy 1 = 20 (×1.4 na planszę), 1000 runów na bota

| Bot | Wygrane runy | Śr. plansz | Shut the Box / run | Pęknięcia / run |
| --- | ---: | ---: | ---: | ---: |
| Bez buildu |   0.0% | 4.98 | 0.10 | 0.9 |
| Losowy build |  29.0% | 6.47 | 0.38 | 0.9 |
| Łańcuchy |  68.5% | 7.29 | 0.36 | 1.2 |
| Precyzja |   7.0% | 5.61 | 0.10 | 0.8 |
| Ryzyko |   2.3% | 5.22 | 0.18 | 1.1 |

Warunek symulacyjny G2: **niespełniony**

## Próg planszy 1 = 25 (×1.4 na planszę), 1000 runów na bota

| Bot | Wygrane runy | Śr. plansz | Shut the Box / run | Pęknięcia / run |
| --- | ---: | ---: | ---: | ---: |
| Bez buildu |   0.0% | 4.35 | 0.09 | 0.9 |
| Losowy build |  12.1% | 5.64 | 0.45 | 1.0 |
| Łańcuchy |  41.4% | 6.48 | 0.45 | 1.6 |
| Precyzja |   1.3% | 4.86 | 0.13 | 0.8 |
| Ryzyko |   1.2% | 4.74 | 0.22 | 1.0 |

Warunek symulacyjny G2: **niespełniony**

## Próg planszy 1 = 20 (×1.4 na planszę), 1000 runów na bota, efekty {"scope":8,"double":10,"gold9":6,"gambler":4,"keystone":8,"fanPer":0.5}

| Bot | Wygrane runy | Śr. plansz | Shut the Box / run | Pęknięcia / run |
| --- | ---: | ---: | ---: | ---: |
| Łańcuchy |  50.1% | 6.89 | 0.46 | 1.6 |
| Precyzja |  25.8% | 6.12 | 0.06 | 0.7 |
| Ryzyko |   7.3% | 5.55 | 0.17 | 1.1 |

Warunek symulacyjny G2: **niespełniony**
