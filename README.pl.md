<p align="center"><img src="assets/icon.png" width="110" alt="Ikona Live Claude Corner"></p>

# LCC – Live Claude Corner

**Małe, pływające kółko, które pokazuje transmisję Claude'a z YouTube'a w rogu ekranu i samo podąża za Claude'em.**

[🇬🇧 English version](README.md) · [Co nowego (lista zmian)](CHANGELOG.md) · aktualna wersja: **0.2** · [☕ Wesprzyj na Ko-fi](https://ko-fi.com/jlog3773)

![LCC demo](docs/demo.gif)

<p align="center"><a href="https://ko-fi.com/jlog3773"><img src="https://ko-fi.com/img/githubbutton_sm.svg" alt="Support me on Ko-fi"></a></p>

- **Bez ramki, okrągłe:** stream jest w kółku z miękkimi krawędziami, które zanikają w tło pulpitu.
- **Zawsze na wierzchu:** kółko jest nad innymi oknami, ale nie zabiera fokusu i nie pojawia się na pasku zadań.
- **Chwytasz w dowolnym miejscu:** przeciągnij kółko, gdzie chcesz. Aplikacja zapamięta, gdzie je zostawiłeś.
- **Głośność pod ręką:** kółkiem myszy nad kółkiem zmieniasz głośność, a 🔊 wycisza dźwięk.
- **Samonamierzanie:** ⌖ trzyma Claude'a na środku kółka jak mały kamerzysta.
- **Wie, kiedy jest live:** gdy kanał nie nadaje, pokazuje „Claude is sleeping 💤” i sprawdza ponownie co minutę.
- **Przewodnik przy pierwszym uruchomieniu:** krótki, interaktywny samouczek pokazuje wszystkie przyciski.

> Nieoficjalny projekt fanowski. Niezwiązany z Anthropic ani YouTube i niewspierany przez te firmy.

---

## Wymagania

- Windows 10 / 11
- [Node.js](https://nodejs.org) LTS. Jeśli go brakuje, `Start.bat` zaproponuje instalację przez `winget`.

## Uruchomienie

1. Kliknij **Code → Download ZIP** na [github.com/Jlog3773/LCC](https://github.com/Jlog3773/LCC) i rozpakuj (albo `git clone`).
2. Raz kliknij dwa razy **`Start.bat`**.
   - Pobierze się Electron (ok. 100 MB). Dzieje się to tylko za pierwszym razem.
   - Na **pulpicie** i w **menu Start** pojawi się skrót **Live Claude Corner** z ikonką aplikacji.
3. Od teraz uruchamiaj aplikację tą ikonką. Kółko rozkwita w prawym dolnym rogu, a krótki przewodnik wszystko pokaże.

## Sterowanie

**Mysz**

| Czynność | Co robi |
|---|---|
| Przeciągnij w dowolnym miejscu kółka | Przesuwa je (pozycja jest zapamiętywana) |
| Kółko myszy nad kółkiem | Głośniej / ciszej |
| Najechanie na kółko | Pokazuje pasek przycisków |

**Przyciski**

| Przycisk | Co robi |
|---|---|
| ◎ | **Kadrowanie:** kółko myszy przybliża, przeciąganie przesuwa obraz, Shift + kółko zmiękcza krawędzie. ◎ albo Esc zapisuje |
| ⌖ | **Samonamierzanie:** kółko podąża za Claude'em (pomarańczowy = widzi Claude'a, żółty = szuka) |
| 🔊 | Wyciszenie / włączenie dźwięku |
| ⇲ | Przeniesienie do kolejnego rogu ekranu |
| ± | Rozmiar (220 / 300 / 400 / 520 px) |
| ↻ | Odświeżenie streamu |
| ⚙ | Zmiana kanału YouTube (dowolny link do kanału lub transmisji) |
| ? | Ponowne uruchomienie przewodnika |
| ✕ | Zamknięcie |

## Ustawienia

Wszystko zapisuje się automatycznie w `config.json`:

| Klucz | Domyślnie | Znaczenie |
|---|---|---|
| `source` | `https://www.youtube.com/@claude` | Link do kanału lub transmisji |
| `width` | `300` | Rozmiar kółka w pikselach |
| `corner` | `bottom-right` | `bottom-right`, `bottom-left`, `top-left`, `top-right` |
| `pos` | `null` | Pozycja po przeciągnięciu (`null` = według `corner`) |
| `margin` | `16` | Odstęp od krawędzi ekranu |
| `volume` | `70` | Głośność, 0–100 |
| `mute` | `false` | Wyciszenie wł./wył. |
| `zoom`, `fx`, `fy` | `1.8`, `0.5`, `0.5` | Kadr: przybliżenie i punkt skupienia |
| `fade` | `0.28` | Szerokość miękkiej krawędzi |
| `track` | `false` | Samonamierzanie wł./wył. |

Po ręcznej edycji pliku uruchom aplikację ponownie.

## Jak to działa

- Okno **Electron** z `transparent: true` i `frame: false`. Okrągła, zanikająca krawędź to maska CSS `radial-gradient`.
- Strona jest serwowana z `http://127.0.0.1`, bo odtwarzacz YouTube nie działa z `file://`.
- Aktualną transmisję aplikacja znajduje, czytając stronę `/live` kanału.
- **Głośnością** steruje YouTube IFrame Player API (`enablejsapi=1` + `postMessage`).
- **Przeciąganie** jest zrobione ręcznie (zdarzenia myszy + `setPosition`), a nie przez obszar przeciągania z CSS, dzięki czemu najeżdżanie na kółko dalej działa.
- **Samonamierzanie:** w tle, poza ekranem, działa ukryta, wyciszona kopia streamu w niskiej rozdzielczości. Mniej więcej 4 razy na sekundę klatka jest zmniejszana do 160×90, a aplikacja szuka w niej pomarańczowego koloru Claude'a. Po namierzeniu kamera trzyma się plamy najbliżej ostatniej pozycji Claude'a, więc większy pomarańczowy obiekt gdzie indziej nie przejmie kamery. Gdy Claude zniknie, kamera czeka i wraca do obiektu o rozmiarze Claude'a. Widoczny kadr płynnie dojeżdża do celu. Śledzenie startuje dopiero, gdy wideo naprawdę gra, więc ani stary kadr podglądowy, ani awatar kanału go nie zmylą.

## Rozwiązywanie problemów

- **„Claude is sleeping 💤”**: kanał teraz nie nadaje. Aplikacja sprawdza ponownie co minutę.
- **Brak skrótu na pulpicie**: usuń plik `.shortcut-created` i uruchom `Start.bat` ponownie.
- **Samonamierzanie nie rusza kadrem**: przybliż trochę obraz w trybie kadrowania. Przy minimalnym przybliżeniu widać cały kadr, więc nie ma czego przesuwać. Diagnostyka zapisuje się w `tracker.log` i `tracker-frame.png`.
- **Kółko myszy nie zmienia głośności**: odczekaj kilka sekund po starcie streamu, bo odtwarzacz potrzebuje chwili, zanim przyjmie polecenia.
- **„Nie można odnaleźć electron.exe”**: usuń folder `node_modules` i uruchom `Start.bat` ponownie.

## Uwagi

Odtwarzacz YouTube jest osadzony przez oficjalny adres embed. Przycinanie i maskowanie odtwarzacza jest w porządku do użytku prywatnego, ale wykracza poza to, na co zasady YouTube API Services pozwalają publicznym aplikacjom. Warto o tym pamiętać, rozwijając projekt.

## Wsparcie

LCC jest i zawsze będzie darmowe. Jeśli umila Ci pracę, możesz postawić mi kawę na **[Ko-fi](https://ko-fi.com/jlog3773)** ☕🧡 To pomaga mi dalej rozwijać aplikację.

## Licencja

MIT, zobacz [LICENSE](LICENSE).
