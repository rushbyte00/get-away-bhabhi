const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  platform: process.platform,
  isElectron: true,
  electronStorage: {
    loadStats: () => ipcRenderer.sendSync("storage:loadStats"),
    saveStats: (stats) => ipcRenderer.sendSync("storage:saveStats", stats),
    recordGameResult: (didBhabhi, firstOut, escaped) =>
      ipcRenderer.sendSync("storage:recordGameResult", didBhabhi, firstOut, escaped),
    loadPrefs: () => ipcRenderer.sendSync("storage:loadPrefs"),
    savePrefs: (prefs) => ipcRenderer.sendSync("storage:savePrefs", prefs),
  },
});
