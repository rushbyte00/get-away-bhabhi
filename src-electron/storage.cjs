const fs = require("fs");
const path = require("path");

const STATS_FILE = "stats.json";
const PREFS_FILE = "prefs.json";

function defaultStats() {
  return {
    gamesPlayed: 0,
    timesBhabhi: 0,
    timesFirstOut: 0,
    timesEscaped: 0,
    lastPlayed: null,
  };
}

function defaultPrefs() {
  return {
    playerName: "You",
    playerCount: 4,
    soundEnabled: true,
    difficulty: "average",
    aiSpeed: 2,
  };
}

function safeInt(value, fallback, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.trunc(n)));
}

function sanitizeStats(raw) {
  const source = raw && typeof raw === "object" ? raw : {};
  return {
    gamesPlayed: safeInt(source.gamesPlayed, 0, 0, Number.MAX_SAFE_INTEGER),
    timesBhabhi: safeInt(source.timesBhabhi, 0, 0, Number.MAX_SAFE_INTEGER),
    timesFirstOut: safeInt(source.timesFirstOut, 0, 0, Number.MAX_SAFE_INTEGER),
    timesEscaped: safeInt(source.timesEscaped, 0, 0, Number.MAX_SAFE_INTEGER),
    lastPlayed: typeof source.lastPlayed === "string" ? source.lastPlayed : null,
  };
}

function sanitizePrefs(raw) {
  const source = raw && typeof raw === "object" ? raw : {};
  const prefs = { ...defaultPrefs(), ...source };
  prefs.playerCount = safeInt(prefs.playerCount, 4, 3, 8);
  prefs.playerName = String(prefs.playerName || "You").slice(0, 16);
  if (prefs.difficulty !== "cautious" && prefs.difficulty !== "reckless") {
    prefs.difficulty = "average";
  }
  if (prefs.aiSpeed !== 1 && prefs.aiSpeed !== 3) {
    prefs.aiSpeed = 2;
  }
  if (typeof prefs.soundEnabled !== "boolean") {
    prefs.soundEnabled = true;
  }
  return prefs;
}

function readJson(baseDir, filename, fallback, sanitize) {
  try {
    const filePath = path.join(baseDir, filename);
    if (!fs.existsSync(filePath)) return fallback();
    const raw = fs.readFileSync(filePath, "utf-8");
    return sanitize(JSON.parse(raw));
  } catch {
    return fallback();
  }
}

function writeJsonAtomic(baseDir, filename, value) {
  try {
    fs.mkdirSync(baseDir, { recursive: true });
    const target = path.join(baseDir, filename);
    const tmp = `${target}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(value, null, 2), "utf-8");
    fs.renameSync(tmp, target);
    return true;
  } catch {
    return false;
  }
}

function loadStats(baseDir) {
  return readJson(baseDir, STATS_FILE, defaultStats, sanitizeStats);
}

function saveStats(baseDir, stats) {
  return writeJsonAtomic(baseDir, STATS_FILE, sanitizeStats(stats));
}

function recordGameResult(baseDir, didBhabhi, firstOut, escaped) {
  const stats = loadStats(baseDir);
  stats.gamesPlayed += 1;
  if (didBhabhi) stats.timesBhabhi += 1;
  if (firstOut) stats.timesFirstOut += 1;
  if (escaped) stats.timesEscaped += 1;
  stats.lastPlayed = new Date().toISOString();
  saveStats(baseDir, stats);
  return stats;
}

function loadPrefs(baseDir) {
  return readJson(baseDir, PREFS_FILE, defaultPrefs, sanitizePrefs);
}

function savePrefs(baseDir, prefs) {
  return writeJsonAtomic(baseDir, PREFS_FILE, sanitizePrefs(prefs));
}

function registerIpc(ipcMain, baseDir) {
  ipcMain.on("storage:loadStats", (event) => {
    event.returnValue = loadStats(baseDir);
  });
  ipcMain.on("storage:saveStats", (event, stats) => {
    event.returnValue = saveStats(baseDir, stats);
  });
  ipcMain.on("storage:recordGameResult", (event, didBhabhi, firstOut, escaped) => {
    event.returnValue = recordGameResult(baseDir, didBhabhi, firstOut, escaped);
  });
  ipcMain.on("storage:loadPrefs", (event) => {
    event.returnValue = loadPrefs(baseDir);
  });
  ipcMain.on("storage:savePrefs", (event, prefs) => {
    event.returnValue = savePrefs(baseDir, prefs);
  });
}

module.exports = {
  loadStats,
  saveStats,
  recordGameResult,
  loadPrefs,
  savePrefs,
  registerIpc,
  sanitizeStats,
  sanitizePrefs,
};
