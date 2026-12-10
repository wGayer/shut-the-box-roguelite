# Rejestr decyzji

Lustro rejestru z [dokumentu projektu](https://claude.ai/artifact/PKXgoT1EKPFmNZDpzAV3uh). W razie rozbieżności wygrywa dokument.

Statusy: Proponowana → Zaakceptowana / Odrzucona. Zmiana zaakceptowanej decyzji = nowa decyzja „zastępuje DEC-NNN”.

| ID | Decyzja | Status | Data |
| --- | --- | --- | --- |
| DEC-035 | Bank otwiera wszystkie klapki (zastępuje punkt DEC-030 „po banku klapki zostają zamknięte”); warunek: bot „bankuj zawsze” wyraźnie gorszy od botów ryzykujących, inaczej limit banków (DEC-011) (zamyka Q-016) | Zaakceptowana | 2026-12-10 |
| DEC-034 | Bramka G2 dodatkowo: bot „losowy build” wygrywa rzadziej niż bot każdego stylu (uzupełnia DEC-024) | Zaakceptowana | 2026-12-10 |
| DEC-033 | Treść v0.2: 5 układów, 3 rdzenie, 12 ulepszeń, 6 kości wg dokumentu projektu, sekcja „Treść prototypu v0.2” (zastępuje DEC-025) | Zaakceptowana | 2026-12-10 |
| DEC-032 | Różne buildy przez 3 warstwy: układy zamknięcia jako cel buildu, rdzenie zmieniające reguły (warianty z DEC-005), sprzeczne potrzeby kości i planszy (zamyka Q-015) | Zaakceptowana | 2026-12-10 |
| DEC-031 | Skalowanie: w v0.2 klapki z ulepszeniem rosną na stałe po każdym zamknięciu; talizmany dochodzą przy vertical slice (zamyka Q-012) | Zaakceptowana | 2026-12-10 |
| DEC-030 | Parametry [ZAŁ] prototypu zostają tymczasowo do v0.2: próg planszy 1 = 20; złoto 3/1/3; ceny klapka 4, kość 5; po banku klapki zostają zamknięte; auto-bank po ostatnim rzucie; jedna kość, gdy 7–9 zamknięte; balans (Q-011) odłożony do Q-012 | Zaakceptowana | 2026-12-10 |
| DEC-029 | Styl Ryzyko opiera się na długości serii bez banku (np. bonus od 4. rzutu), nie na Shut the Box; efekty Ryzyka z DEC-025 do przeprojektowania (zamyka Q-010) | Zaakceptowana | 2026-12-10 |
| DEC-028 | v0.2 pokazuje build: rozpisanie wyniku krok po kroku, podświetlenie efektów, które zadziałały, opis efektu po dotknięciu klapki (zamyka Q-014) | Zaakceptowana | 2026-12-10 |
| DEC-027 | Kupujesz samo ulepszenie i kładziesz je na wybraną klapkę; Złota Dziewiątka tylko na 9 (zamyka Q-013) | Zaakceptowana | 2026-12-10 |
| DEC-026 | Mnożnik serii startuje od ×1 i rośnie o +1 za każdy rzut z zamknięciem; bankowanie zeruje go do ×1 (doprecyzowuje DEC-014) | Zaakceptowana | 2026-12-09 |
| DEC-025 | Treść v0.1: 12 klapek i 6 kości wg [docs/content-v0.1.md](content-v0.1.md) | Zaakceptowana | 2026-12-09 |
| DEC-024 | Bramka G2 = symulacja + runy Wiktora: bot każdego stylu wygrywa ≥30% runów i żaden styl nie jest >2× lepszy od innego; Wiktor wygrywa 3 różnymi stylami w ≤15 runach (Q-009) | Zaakceptowana | 2026-12-09 |
| DEC-023 | Liczbę stylów na premierę ustalamy po vertical slice; cel roboczy 6–8 (Q-009) | Zaakceptowana | 2026-12-09 |
| DEC-022 | Prototyp v0.1 ma dać 3 różne style gry (np. łańcuchy klapek, precyzja kości, push your luck / Shut the Box) (Q-009) | Zaakceptowana | 2026-12-09 |
| DEC-021 | v0.1: jedna plansza startowa — klasyczna (klapki 1–9, 2k6); bez talizmanów (Q-008) | Zaakceptowana | 2026-12-09 |
| DEC-020 | Treść v0.1: 12 klapek specjalnych + 6 modyfikacji kości (Q-008) | Zaakceptowana | 2026-12-09 |
| DEC-019 | Sklep po każdej planszy: 3 oferty (klapki/kości), przerzut oferty za złoto, usługa dodaj/usuń klapkę (Q-008) | Zaakceptowana | 2026-12-09 |
| DEC-018 | Run w v0.1: 8 plansz liniowo, bez mapy i bossów (Q-008) | Zaakceptowana | 2026-12-09 |
| DEC-017 | Złoto za: wygraną planszę, niewykorzystane rzuty, Shut the Box | Zaakceptowana | 2026-12-09 |
| DEC-016 | Progi punktowe rosną o ok. 40% z planszy na planszę; wartość do weryfikacji symulacją | Zaakceptowana | 2026-12-09 |
| DEC-015 | Shut the Box: ×3 na wynik serii + złoto; plansza się resetuje, gra toczy się dalej (zamyka Q-007) | Zaakceptowana | 2026-12-09 |
| DEC-014 | Formuła: (suma wartości zamkniętych klapek) × (mnożnik serii + mnożniki z klapek i kości) | Zaakceptowana | 2026-12-09 |
| DEC-013 | 6 rzutów na planszę; 2 przerzuty na planszę (przed zamknięciem, nie zużywają rzutu) | Zaakceptowana | 2026-12-09 |
| DEC-012 | Kształt planszy: plansze startowe (jak talie w Balatro) + dodawanie i usuwanie klapek w trakcie runu | Zaakceptowana | 2026-12-09 |
| DEC-011 | Model rundy (hybryda): N rzutów na planszę; po każdym zamknięciu bank albo grasz dalej; pęknięcie = tracisz niezabankowane punkty, plansza się resetuje; każdy rzut zużywa jeden z N; bankowanie zeruje mnożnik serii; limit bankowań (np. 2) tylko w razie potrzeby (zamyka Q-006) | Zaakceptowana | 2026-12-09 |
| DEC-010 | Wynik = punkty × mnożnik; mnożniki z efektów klapek i kości | Zaakceptowana | 2026-12-09 |
| DEC-009 | Prototyp v0.1 od zera; prototyp v2.0 z listopada tylko jako źródło pomysłów | Zaakceptowana | 2026-12-09 |
| DEC-008 | Wygrana jak w Balatro: punkty do progu na każdej planszy, bez walki (zamyka Q-002) | Zaakceptowana | 2026-12-09 |
| DEC-007 | Osie buildów w v0.1: klapki z efektami + modyfikacje kości (zamyka Q-001) | Zaakceptowana | 2026-12-09 |
| DEC-006 | Dokument projektu + to repo jako źródła prawdy; commity tagowane ID decyzji | Zaakceptowana | 2026-12-09 |
| DEC-005 | Rdzeń: klasyczny Shut the Box (klapki 1–9, 2k6), roguelite na modyfikatorach; warianty (każda kość osobno, działania na kościach, 3 kości i wybór 2, plansza 1–12) jako ulepszenia w trakcie runu | Zaakceptowana | 2026-12-09 |
| DEC-004 | Silnik: Godot 4, GDScript | Zaakceptowana | 2026-12-09 |
| DEC-003 | Testy tylko na prototypie przeglądarkowym budowanym przez agenta | Zaakceptowana | 2026-12 |
| DEC-002 | Bez prototypu papierowego | Zaakceptowana | 2026-12 |
| DEC-001 | Baza: Shut the Box (zamiast Pai Gow) | Zaakceptowana | 2026-12 |

## Otwarte pytania

| ID | Pytanie | Status |
| --- | --- | --- |
| Q-016 | Jak usunąć ślepy zaułek, gdy na planszy zostaje 1–2 klapki, a próg jest daleko? (test v0.2) | Zamknięte → DEC-035 |
| Q-015 | Jak sprawić, by buildy grały naprawdę inaczej, a nie tylko dawały inne bonusy do tej samej akcji? | Zamknięte → DEC-032 |
| Q-014 | Jak pokazać działanie buildu na ekranie (rozpisanie wyniku, podświetlenie efektów, opisy)? | Zamknięte → DEC-028 |
| Q-013 | Czy gracz sam wybiera klapkę, na którą trafia kupione ulepszenie? | Zamknięte → DEC-027 |
| Q-012 | Jak sprawić, by wynik rósł przez cały run (trwałe skalowanie zamiast jednorazowych bonusów)? | Zamknięte → DEC-031 |
| Q-011 | Balans liczb: próg planszy 1 (prototyp: 20), osłabienie Łańcuchów (Wachlarz), wzmocnienie Precyzji, rdzeń Trzy kości za silny (sim/RESULTS.md) | Otwarte |
| Q-010 | Jak naprawić styl Ryzyko? Shut the Box ok. 0,2 razy na run (suma 45 przy 6 rzutach po śr. 7) | Zamknięte → DEC-029 |
| Q-009 | Ile stylów gry na premierę (propozycja: 3 w v0.1, 6–8 na premierę) i jak mierzymy bramkę G2? | Zamknięte → DEC-022..024 |
| Q-008 | Zakres prototypu v0.1: liczba plansz, sklep, liczba klapek specjalnych i kości | Zamknięte → DEC-018..021 |
| Q-007 | Jak duży bonus za Shut the Box i jak często ma być osiągalny? | Zamknięte → DEC-015 |
| Q-006 | Model rzutów i porażki: stałe rzuty, push your luck czy energia na run? | Zamknięte → DEC-011 |
| Q-005 | Cena i model sprzedaży | Otwarte |
| Q-004 | Styl graficzny i budżet na grafikę | Otwarte |
| Q-003 | Tytuł handlowy i języki premierowe | Otwarte |
| Q-002 | Wynik: punkty do progu czy walka z przeciwnikiem? | Zamknięte → DEC-008 |
| Q-001 | Jak przełamać problem „jednego builda”? | Zamknięte → DEC-007 |
