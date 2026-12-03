# LCC – Live Claude Corner

**Małe, pływające kółko, które pokazuje transmisję Claude'a z YouTube'a w rogu ekranu i samo podąża za Claude'em.**

[🇬🇧 English version](README.md)

![LCC demo](docs/demo.gif)

- **Bez ramki, okrągłe:** stream jest w kółku z miękkimi krawędziami, które zanikają w tło pulpitu.
- **Zawsze na wierzchu:** kółko jest nad innymi oknami, ale nie zabiera fokusu i nie pojawia się na pasku zadań.
- **Samonamierzanie:** ⌖ trzyma Claude'a na środku kółka jak mały kamerzysta.
- **Wie, kiedy jest live:** gdy kanał nie nadaje, aplikacja sprawdza ponownie co minutę.
- **Przewodnik przy pierwszym uruchomieniu:** krótki, interaktywny samouczek pokazuje wszystkie przyciski.

> Nieoficjalny projekt fanowski. Niezwiązany z Anthropic ani YouTube i niewspierany przez te firmy.

---

## Wymagania

- Windows 10 / 11
- [Node.js](https://nodejs.org) LTS. Jeśli go brakuje, `Start.bat` zaproponuje instalację przez `winget`.

## Uruchomienie

1. Kliknij **Code → Download ZIP** na [github.com/Jlog3773/LCC](https://github.com/Jlog3773/LCC) i rozpakuj (albo `git clone`).
2. Kliknij dwa razy **`Start.bat`**.
   - Za pierwszym razem pobierze się Electron (ok. 100 MB). Kolejne starty są natychmiastowe.
3. Kółko pojawi się w prawym dolnym rogu, a krótki przewodnik wszystko pokaże.

## Sterowanie

Najedź myszą na kółko, żeby zobaczyć pasek przycisków.

| Przycisk | Co robi |
|---|---|
| ⠿ | Przeciągnij, żeby przesunąć kółko w dowolne miejsce |
| ◎ | **Kadrowanie:** kółko myszy przybliża, przeciąganie przesuwa obraz, Shift + kółko zmiękcza krawędzie. ◎ albo Esc zapisuje |
| ⌖ | **Samonamierzanie:** kółko podąża za Claude'em (pomarańczowy = widzi Claude'a, żółty = szuka) |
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
| `margin` | `16` | Odstęp od krawędzi ekranu |
| `mute` | `false` | Start transmisji bez dźwięku |
| `zoom`, `fx`, `fy` | `1.8`, `0.5`, `0.5` | Kadr: przybliżenie i punkt skupienia |
| `fade` | `0.28` | Szerokość miękkiej krawędzi |
| `track` | `false` | Samonamierzanie wł./wył. |

Po ręcznej edycji pliku uruchom aplikację ponownie.

## Jak to działa

- Okno **Electron** z `transparent: true` i `frame: false`. Okrągła, zanikająca krawędź to maska CSS `radial-gradient`.
- Strona jest serwowana z `http://127.0.0.1`, bo odtwarzacz YouTube nie działa z `file://`.
- Aktualną transmisję aplikacja znajduje, czytając stronę `/live` kanału.
- **Samonamierzanie:** w tle, poza ekranem, działa ukryta, wyciszona kopia streamu w niskiej rozdzielczości. Mniej więcej 4 razy na sekundę klatka jest zmniejszana do 160×90, a aplikacja szuka w niej pomarańczowego koloru Claude'a. Celem jest największa pomarańczowa plama, a widoczny kadr płynnie do niej dojeżdża. Śledzenie startuje dopiero, gdy wideo naprawdę gra, więc stary kadr podglądowy go nie zmyli.

## Nagrywanie GIF-a demo

`record.bat` uruchamia aplikację i nagrywa obszar ekranu wokół kółka do `recording.webm`. Nagrywanie startuje po 8 s i trwa 20 s. Konwersja przez ffmpeg:

```bash
ffmpeg -i recording.webm -vf "fps=15,scale=360:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse" docs/demo.gif
```

## Rozwiązywanie problemów

- **Kółko pokazuje „Claude teraz śpi 💤”**: kanał teraz nie nadaje. Aplikacja sprawdza ponownie co minutę.
- **Samonamierzanie nie rusza kadrem**: przybliż trochę obraz w trybie kadrowania. Przy minimalnym przybliżeniu widać cały kadr, więc nie ma czego przesuwać. Diagnostyka zapisuje się w `tracker.log` i `tracker-frame.png`.
- **„Nie można odnaleźć electron.exe”**: usuń folder `node_modules` i uruchom `Start.bat` ponownie.

## Uwagi

Odtwarzacz YouTube jest osadzony przez oficjalny adres embed. Przycinanie i maskowanie odtwarzacza jest w porządku do użytku prywatnego, ale wykracza poza to, na co zasady YouTube API Services pozwalają publicznym aplikacjom. Warto o tym pamiętać, rozwijając projekt.

## Licencja

MIT, zobacz [LICENSE](LICENSE).
