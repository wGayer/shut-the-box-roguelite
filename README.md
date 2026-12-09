# Shut the Box Roguelite

Roguelite oparty na klasycznej grze Shut the Box (klapki 1–9 i kości), tworzony w Godot z myślą o wydaniu na Steam.

## Dokument projektu

Źródło prawdy dla designu, roadmapy i decyzji:
**[Shut the Box Roguelite — Dokument Projektu](https://claude.ai/artifact/PKXgoT1EKPFmNZDpzAV3uh)**

## Decyzje

Wszystkie decyzje zatwierdza Wiktor. Każda ma ID `DEC-NNN`, otwarte pytania `Q-NNN`.
Lustro rejestru: [`docs/DECISIONS.md`](docs/DECISIONS.md).

## Struktura

```
/game        projekt Godot (sceny, skrypty, zasoby)
/prototype   wersja przeglądarkowa do testów
/sim         symulacje balansu
/docs        DECISIONS.md, notatki
```

## Konwencje

- Commity: `typ: opis [DEC-NNN]`, np. `feat: talizman Siódemka [DEC-012]`
- Issue powiązane z decyzją: etykieta `decision`, ID w tytule
- `main` zawsze grywalny; praca na gałęziach `feat/…`, merge przez PR
- Tagi: `v0.1-proto`, `v0.5-slice`, `v0.9-demo`, `v1.0`
