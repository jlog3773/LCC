const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("lc", {
  call: (name, ...args) => ipcRenderer.invoke("api", name, ...args),
  onTrack: (cb) => ipcRenderer.on("track", (_e, pos) => cb(pos)),
  onTrackStatus: (cb) => ipcRenderer.on("track-status", (_e, st) => cb(st)),
});
