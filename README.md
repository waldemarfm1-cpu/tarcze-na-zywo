# Tarcze na żywo – panel dla turniejów n01 (Nakka)

Strona: https://waldemarfm1-cpu.github.io/tarcze-na-zywo/?id=<id turnieju>&n=8

Panel jest tylko do odczytu – niczego nie zmienia w n01. Odświeża się sam (co kilkanaście sekund)
i sam przeładowuje się po wgraniu nowej wersji (zmienna `VER` w `index.html`).

## Parametry w adresie

| Parametr | Domyślnie | Znaczenie |
|---|---|---|
| `id` | turniej z ustawień | id turnieju z n01, np. `t_X3Y3_8497` |
| `n` | 8 | liczba tarcz (maksimum 8) |
| `bpg` | sam liczy | ile tarcz na grupę: liczba tarcz podzielona przez liczbę grup (8 grup na 8 tarczach = 1, 4 grupy na 8 tarczach = 2) |
| `nx` | 3 | ile meczów jednej grupy może być zaproponowanych naraz (1–3) |
| `late` | 2,5 | tarcze dla półfinałów, finału i meczu o 3. miejsce (numerowane od 1) |
| `sp` | 1,3,5,7 | tarcze „co druga” dla ćwierćfinałów |

## Zasady (ustalone na Turnieju Mikołajkowym, 6.12.2026)

**Faza grupowa**
- Grupa 1 gra na tarczach 1–2, grupa 2 na 3–4, grupa 3 na 5–6, grupa 4 na 7–8 (`bpg=2`).
- W jednej grupie może iść kilka meczów naraz; nadmiar trafia na najniższą wolną tarczę.
- Para nie może grać na dwóch tarczach naraz – panel pomija pary z trwających meczów.
- Kolejność meczów bierze z planu n01 (`rr_seq`), pomija rozegrane (wymagana liczba legów) i trwające.
- Wolna tarcza dostaje mecz z grupy, której zostało najwięcej meczów (wyrównywanie czasu grup).

**Drabinka**
- Wszystkie sugestie dla gotowych par (obie znane, brak wpisu w wynikach), z podaną tarczą.
- Ćwierćfinały: tarcze „co druga” (`sp`).
- Półfinały, finał i mecz o 3. miejsce: tylko tarcze `late` (2 i 5): półfinały 2 i 5, finał 2, mecz o 3. miejsce 5.
  Tarcz 7 i 8 w tych sugestiach się nie używa.
- Kafelki tarcz w półfinałach/finale są przypięte do tych samych tarcz, a nie do pierwszej wolnej.
- „Wkrótce” – panel pokazuje już następną rundę z planowaną tarczą i z tym, na czyj wynik czeka.

**Pasek „Co puścić teraz”**
- Pokazuje tylko tarcze z konkretnym meczem; wolnych tarcz bez meczu nie wypisuje (w fazie grupowej pokazuje
  jedną linię, gdy wolne tarcze czekają na pary).

## Dane z n01 (POST, `https://lbc.n01darts.com/n01/tournament/`)

- `n01_tournament.php?cmd=get_data&tdid=<id>`: `rr_table`, `rr_result`, `rr_seq`, `entry_list`, `t_table`, `t_result`, `t3_table`, `rr_setting`.
- `n01_tournament.php?cmd=get_live_list&tdid=<id>`: id trwających meczów (`_rr_<grupa>_<A>_<B>`, `_t_<runda>_<A>_<B>`).
- `n01_user_t.php?cmd=match_view` (body `{"tmid":id}`): wynik, średnie, legi.

## Uwagi

- Panel nie wie, przy którym fizycznym tablecie ktoś zaczął mecz – przypisuje według powyższych zasad.
- Motyw n01 (kolory klubu): `chld.css`, podpięty w ustawieniach turnieju (`?v=` trzeba zwiększyć po zmianie).
