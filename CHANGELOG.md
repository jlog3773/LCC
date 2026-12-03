# Changelog / Lista zmian

## 1.1.0 – 2026-12-03

### 🇬🇧 English
**New**
- **Grab the circle anywhere** and drag it. The position is remembered between launches (⇲ snaps it back to a corner).
- **Volume control:** scroll over the circle to change the volume, click 🔊 to mute. A small on-screen indicator shows the level. Volume and mute are saved.
- **App icon** and a **Live Claude Corner** shortcut on the Desktop and in the Start menu, created on the first run of `Start.bat`. No more launching through a `.bat` file.
- **Opening animation:** the circle blooms open with a warm glow when the app starts.
- The whole interface is now in English ("Claude is sleeping 💤", "Looking for Claude…").
- The tour covers dragging and volume.

**Improved**
- Auto-tracking sticks to Claude once locked, so other orange things on screen can't steal the camera. If Claude disappears for a moment, the camera holds still and then re-acquires him.
- Auto-tracking ignores the first seconds of the video, when YouTube shows its orange channel avatar.

**Removed**
- The ⠿ drag handle (you can grab the circle anywhere now).
- The demo GIF recording tool (`record.bat`, `recorder.html`). It was a developer-only helper.

### 🇵🇱 Polski
**Nowe**
- **Chwytanie kółka w dowolnym miejscu** i przeciąganie. Pozycja jest zapamiętywana między uruchomieniami (⇲ przywraca róg ekranu).
- **Głośność:** kółko myszy nad kółkiem zmienia głośność, 🔊 wycisza. Mały wskaźnik pokazuje poziom. Głośność i wyciszenie się zapisują.
- **Ikonka aplikacji** i skrót **Live Claude Corner** na pulpicie i w menu Start, tworzony przy pierwszym uruchomieniu `Start.bat`. Koniec z odpalaniem przez plik `.bat`.
- **Animacja otwarcia:** kółko rozkwita z ciepłą poświatą przy starcie aplikacji.
- Cały interfejs jest po angielsku („Claude is sleeping 💤”, „Looking for Claude…”).
- Przewodnik pokazuje przeciąganie i głośność.

**Ulepszone**
- Samonamierzanie po złapaniu Claude'a trzyma się go, więc inne pomarańczowe rzeczy na ekranie nie przejmą kamery. Gdy Claude na chwilę zniknie, kamera stoi w miejscu, a potem wraca do niego.
- Samonamierzanie ignoruje pierwsze sekundy wideo, gdy YouTube pokazuje pomarańczowy awatar kanału.

**Usunięte**
- Uchwyt ⠿ (kółko można teraz chwycić w dowolnym miejscu).
- Narzędzie do nagrywania GIF-a demo (`record.bat`, `recorder.html`). Było przydatne tylko przy tworzeniu projektu.

## 1.0.0 – 2026-12-03

### 🇬🇧 English
- First release: round, frameless, always-on-top window with the Claude live stream.
- Soft fading edges, crop mode (zoom, pan, edge softness).
- Auto-tracking that follows Claude.
- Interactive first-run tour.
- Live detection: checks again every minute when the channel is offline.

### 🇵🇱 Polski
- Pierwsze wydanie: okrągłe okno bez ramki, zawsze na wierzchu, z transmisją Claude'a.
- Miękko zanikające krawędzie, tryb kadrowania (przybliżenie, przesunięcie, miękkość krawędzi).
- Samonamierzanie, które podąża za Claude'em.
- Interaktywny przewodnik przy pierwszym uruchomieniu.
- Wykrywanie transmisji: gdy kanał nie nadaje, sprawdza ponownie co minutę.
