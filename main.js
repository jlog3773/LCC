// LCC – Live Claude Corner – okrągłe, półprzezroczyste okienko z transmisją YouTube w rogu ekranu
const { app, BrowserWindow, ipcMain, screen } = require("electron");
const http = require("http");
const fs = require("fs");
const path = require("path");

const CFG = path.join(__dirname, "config.json");
const UI = path.join(__dirname, "ui");
const DEFAULTS = {
  source: "https://www.youtube.com/@claude", width: 300, height: 300, corner: "bottom-right", margin: 16,
  mute: false, volume: 70, pos: null, zoom: 1.8, fx: 0.5, fy: 0.5, fade: 0.28, tutorial_done: false, track: false,
};
const loadCfg = () => {
  try { return { ...DEFAULTS, ...JSON.parse(fs.readFileSync(CFG, "utf8")) }; }
  catch { return { ...DEFAULTS }; }
};
const saveCfg = (c) => fs.writeFileSync(CFG, JSON.stringify(c, null, 2));

async function fetchText(url) {
  const r = await fetch(url, { headers: {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36",
    "Accept-Language": "en-US,en;q=0.9",
    "Cookie": "SOCS=CAI; CONSENT=YES+1", // omija stronę zgody na cookies w UE
  } });
  return r.text();
}

// Zwraca ID aktualnie nadawanego filmu albo null
async function resolve(source) {
  const s = (source || "").trim();
  if (!s) return null;
  let m = s.match(/(?:v=|youtu\.be\/|\/live\/|\/embed\/)([A-Za-z0-9_-]{11})/);
  if (m) return m[1];
  let base;
  m = s.match(/(UC[A-Za-z0-9_-]{22})/);
  if (m) base = "https://www.youtube.com/channel/" + m[1];
  else {
    m = s.match(/youtube\.com\/(@[^/?#]+)/);
    let handle = m ? m[1] : s.replace(/\s/g, "");
    if (!handle.startsWith("@")) handle = "@" + handle;
    base = "https://www.youtube.com/" + encodeURIComponent(handle).replace("%40", "@");
  }
  const html = await fetchText(base + "/live");
  m = html.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/watch\?v=([A-Za-z0-9_-]{11})"/);
  if (m && (html.includes('"isLiveNow":true') || html.includes('"isLive":true'))) return m[1];
  return null;
}

let win, serverPort;

// --- Samonamierzanie: ukryta, wyciszona, mała kopia streamu analizowana pod kątem koloru Claude'a ---
let tracker = null;
const LOG = path.join(__dirname, "tracker.log");
const FRAME = path.join(__dirname, "tracker-frame.png");
function tlog(...a) {
  try { fs.appendFileSync(LOG, new Date().toISOString().slice(11, 19) + " " + a.join(" ") + "\n"); } catch {}
}
function isClaude(r, g, b) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  if (max < 130 || max !== r) return false;          // jasność > 0.6, dominuje czerwony
  const s = (max - min) / max;
  if (s < 0.25 || s > 0.85) return false;
  const h = ((g - b) / (max - min)) / 6;             // odcień dla max = R
  return h > 0.005 && h < 0.09;                     // ok. 5°–27°: pomarańcz/łosoś
}
function analyze(image) {
  const W = 160, H = 90;
  const bmp = image.resize({ width: W, height: H, quality: "good" }).toBitmap(); // BGRA
  const mask = new Uint8Array(W * H);
  let n = 0;
  for (let i = 0; i < W * H; i++) {
    if (isClaude(bmp[i * 4 + 2], bmp[i * 4 + 1], bmp[i * 4])) { mask[i] = 1; n++; }
  }
  if (n < 4) return { n, blobs: [] };
  // wszystkie spójna plama (z tolerancją 1 piksela przerwy) = Claude
  const seen = new Uint8Array(W * H);
  const blobs = [];
  for (let start = 0; start < W * H; start++) {
    if (!mask[start] || seen[start]) continue;
    const stack = [start]; seen[start] = 1;
    let cnt = 0, sx = 0, sy = 0;
    while (stack.length) {
      const i = stack.pop(), x = i % W, y = (i / W) | 0;
      cnt++; sx += x; sy += y;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const j = ny * W + nx;
        if (mask[j] && !seen[j]) { seen[j] = 1; stack.push(j); }
      }
    }
    if (cnt >= 4) blobs.push({ cnt, fx: (sx / cnt + 0.5) / W, fy: (sy / cnt + 0.5) / H });
  }
  return { n, blobs };
}
function startTracker(embedUrl) {
  if (tracker && tracker.url === embedUrl) return;
  stopTracker();
  const w = new BrowserWindow({
    width: 480, height: 270, show: false, skipTaskbar: true,
    webPreferences: { offscreen: true, backgroundThrottling: false },
  });
  w.webContents.setAudioMuted(true);
  w.webContents.setFrameRate(4);
  try { fs.writeFileSync(LOG, ""); } catch {}
  tlog("start", embedUrl);
  w.webContents.on("did-finish-load", () => tlog("loaded", w.webContents.getURL()));
  w.webContents.on("did-fail-load", (_e, code, desc) => tlog("FAIL", code, desc));
  w.webContents.on("console-message", (e) => tlog("console:", (e.message || "").slice(0, 200)));
  w.webContents.on("render-process-gone", (_e, d) => tlog("GONE", d.reason));
  // Ciągłość śledzenia: trzymaj się obiektu blisko poprzedniej pozycji.
  // Nowy, daleki obiekt (np. pomarańczowy kubek) nie przejmie kamery,
  // dopóki dotychczasowy cel jest widoczny.
  let cur = null, ref = 0, cand = null, candHits = 0, lostFor = 0;
  const near = (a, b) => Math.hypot(a.fx - b.fx, (a.fy - b.fy) * 9 / 16) < 0.12;
  const dist = (a, b) => Math.hypot(a.fx - b.fx, a.fy - b.fy);
  const similar = (b) => b.cnt > ref * 0.4 && b.cnt < ref * 2.5;   // rozmiar podobny do Claude'a
  function lock(b) { cur = b; ref = ref ? ref * 0.9 + b.cnt * 0.1 : b.cnt; candHits = 0; lostFor = 0; return cur; }
  function pickTarget(blobs) {
    if (!cur) return blobs.length ? lock(blobs.reduce((a, b) => (b.cnt > a.cnt ? b : a))) : null;
    // 1) dotychczasowy cel wciąż widoczny -> trzymaj się go, nic innego nie przejmie kamery
    const close = blobs.filter((b) => near(b, cur)).sort((a, b) => dist(a, cur) - dist(b, cur))[0];
    if (close) return lock(close);
    lostFor++;
    // 2) cel zniknął z miejsca -> szukaj obiektu o podobnym rozmiarze (Claude, a nie duży kubek)
    const like = blobs.filter(similar).sort((a, b) => dist(a, cur) - dist(b, cur))[0];
    if (like) {
      candHits = cand && near(cand, like) ? candHits + 1 : 1; cand = like;
      if (candHits >= 2) return lock(like);
    }
    // 3) długo nic podobnego (~3 s) -> zacznij od nowa od największego obiektu
    if (lostFor > 12) { cur = null; ref = 0; return pickTarget(blobs); }
    return cur; // przez chwilę trzymaj kamerę w miejscu
  }
  let last = 0, frames = 0, found = 0, lastLog = Date.now(), lastSave = 0, playing = false, playingAt = 0;
  // Celuj dopiero, gdy wideo naprawdę gra (wcześniej widać stary kadr podglądowy z inną pozycją Claude'a)
  let prevT = -1;
  const poll = setInterval(() => {
    if (w.isDestroyed()) return clearInterval(poll);
    w.webContents.executeJavaScript(
      "(()=>{const v=document.querySelector('video'); if(!v) return -1; if(v.paused){v.muted=true; v.play().catch(()=>{});} return (v.readyState>=3 && !v.paused) ? v.currentTime : -1})()"
    ).then(t => {
      if (t > 0 && prevT > 0 && t > prevT) {
        if (!playing) tlog("video playing, t=" + t.toFixed(1));
        playing = true; playingAt = Date.now(); clearInterval(poll);
      }
      prevT = t;
    }).catch(() => {});
  }, 500);
  w.webContents.on("paint", (_e, _dirty, image) => {
    frames++;
    const now = Date.now();
    if (now - lastSave > 5000) { lastSave = now; try { fs.writeFileSync(FRAME, image.toPNG()); } catch {} }
    // przez pierwsze 6 s YouTube pokazuje w rogu pomarańczowy awatar kanału – nie celuj w niego
    if (!playing || now - playingAt < 6000 || now - last < 250 || !win || win.isDestroyed()) return;
    last = now;
    const res = analyze(image);
    const pos = pickTarget(res.blobs) || { n: res.n };
    if (pos.fx !== undefined) { found++; win.webContents.send("track", pos); }
    win.webContents.send("track-status", { found: pos.fx !== undefined });
    if (now - lastLog > 3000) {
      lastLog = now;
      const sz = image.getSize();
      tlog(`frames=${frames} size=${sz.width}x${sz.height} found=${found} pixels=${pos.n}` +
        (pos.fx !== undefined ? ` at=${pos.fx.toFixed(2)},${pos.fy.toFixed(2)}` : ""));
    }
  });
  // jeśli w ogóle nie ma klatek, zapisz to w logu
  setTimeout(() => { if (!frames) tlog("NO FRAMES after 8s"); }, 8000);
  const url = embedUrl.replace(/([?&])mute=1&?/, "$1") + "&mute=1&vq=small";
  w.loadURL(url, { httpReferrer: `http://127.0.0.1:${serverPort}/` });
  tracker = { win: w, url: embedUrl };
}
function stopTracker() {
  if (tracker && !tracker.win.isDestroyed()) tracker.win.destroy();
  tracker = null;
}

function placeWindow() {
  const c = loadCfg();
  const s = c.width, m = c.margin;
  // Pozycja zapisana po przeciągnięciu (o ile wciąż mieści się na którymś ekranie)
  if (c.pos && Number.isFinite(c.pos.x) && Number.isFinite(c.pos.y)) {
    const wa = screen.getDisplayMatching({ x: c.pos.x, y: c.pos.y, width: s, height: s }).workArea;
    const onScreen = c.pos.x + s / 2 >= wa.x && c.pos.x + s / 2 <= wa.x + wa.width &&
                     c.pos.y + s / 2 >= wa.y && c.pos.y + s / 2 <= wa.y + wa.height;
    if (onScreen) { win.setBounds({ x: Math.round(c.pos.x), y: Math.round(c.pos.y), width: s, height: s }); return c; }
  }
  const wa = screen.getPrimaryDisplay().workArea; // bez paska zadań
  const x = c.corner.includes("left") ? wa.x + m : wa.x + wa.width - s - m;
  const y = c.corner.includes("top") ? wa.y + m : wa.y + wa.height - s - m;
  win.setBounds({ x: Math.round(x), y: Math.round(y), width: s, height: s });
  return c;
}

// Przeciąganie kółka za dowolne miejsce (ręcznie, żeby nie psuć najeżdżania myszą)
let dragFrom = null;

const handlers = {
  async get_state() {
    const c = loadCfg();
    if (!c.source) return { status: "need_source" };
    try {
      const vid = await resolve(c.source);
      if (!vid) return { status: "offline", source: c.source };
      let q = "autoplay=1&playsinline=1&rel=0&modestbranding=1&controls=0&iv_load_policy=3&disablekb=1&fs=0";
      if (c.mute) q += "&mute=1";
      return { status: "live", url: `https://www.youtube.com/embed/${vid}?${q}`, source: c.source };
    } catch (e) {
      return { status: "error", message: String(e), source: c.source };
    }
  },
  set_source(src) { const c = loadCfg(); c.source = String(src).trim(); saveCfg(c); return true; },
  place_window() { return placeWindow(); },
  set_size(s) { const c = loadCfg(); c.width = c.height = Number(s); saveCfg(c); return placeWindow(); },
  set_corner(k) { const c = loadCfg(); c.corner = String(k); c.pos = null; saveCfg(c); return placeWindow(); },
  drag_start() { const [x, y] = win.getPosition(); dragFrom = { x, y }; return true; },
  drag_move(dx, dy) {
    if (dragFrom) win.setPosition(Math.round(dragFrom.x + dx), Math.round(dragFrom.y + dy));
    return true;
  },
  drag_end() {
    if (!dragFrom) return true;
    dragFrom = null;
    const [x, y] = win.getPosition(); const c = loadCfg(); c.pos = { x, y }; saveCfg(c); return true;
  },
  set_audio(volume, muted) {
    const c = loadCfg(); c.volume = Math.max(0, Math.min(100, Math.round(+volume))); c.mute = !!muted; saveCfg(c); return true;
  },
  set_view(zoom, fx, fy, fade) {
    const c = loadCfg(); Object.assign(c, { zoom: +zoom, fx: +fx, fy: +fy, fade: +fade }); saveCfg(c); return true;
  },
  set_tutorial_done() { const c = loadCfg(); c.tutorial_done = true; saveCfg(c); return true; },
  set_track(on) { const c = loadCfg(); c.track = !!on; saveCfg(c); if (!on) stopTracker(); return true; },
  track_start(url) { startTracker(String(url)); return true; },
  track_stop() { stopTracker(); return true; },
  close() { app.quit(); },
};
ipcMain.handle("api", (_e, name, ...args) => handlers[name] ? handlers[name](...args) : null);

// Strona musi być serwowana z http://127.0.0.1, inaczej odtwarzacz YouTube odmawia działania (błąd 153)
function startServer() {
  const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css" };
  return new Promise((res) => {
    const srv = http.createServer((req, resp) => {
      let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
      if (p === "/") p = "/index.html";
      const f = path.join(UI, path.normalize(p));
      if (!f.startsWith(UI)) { resp.writeHead(403); return resp.end(); }
      fs.readFile(f, (err, data) => {
        if (err) { resp.writeHead(404); return resp.end(); }
        resp.writeHead(200, { "Content-Type": types[path.extname(f)] || "application/octet-stream" });
        resp.end(data);
      });
    });
    srv.listen(0, "127.0.0.1", () => res(srv.address().port));
  });
}

app.commandLine.appendSwitch("autoplay-policy", "no-user-gesture-required");
if (!app.requestSingleInstanceLock()) app.quit();

app.setName("Live Claude Corner");
if (process.platform === "win32") app.setAppUserModelId("LiveClaudeCorner");
app.whenReady().then(async () => {
  const port = serverPort = await startServer();
  const c = loadCfg();
  win = new BrowserWindow({
    width: c.width, height: c.width,
    frame: false, transparent: true, backgroundColor: "#00000000",
    hasShadow: false, resizable: false, maximizable: false, fullscreenable: false,
    skipTaskbar: true, alwaysOnTop: true, show: false, title: "Live Claude Corner",
    icon: path.join(__dirname, "assets", process.platform === "win32" ? "icon.ico" : "icon.png"),
    webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true },
  });
  win.setAlwaysOnTop(true, "screen-saver");
  placeWindow();
  win.once("ready-to-show", () => win.showInactive());
  win.loadURL(`http://127.0.0.1:${port}/index.html`);
});
app.on("window-all-closed", () => app.quit());
