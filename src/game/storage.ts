import type { Difficulty, Prefs, Stats } from "./types";

const STATS_KEY = "getaway-bhabhi-stats-v1";
const PREFS_KEY = "getaway-bhabhi-prefs-v1";

interface ElectronStorage {
  loadStats: () => unknown;
  saveStats: (stats: Stats) => unknown;
  recordGameResult: (didBhabhi: boolean, firstOut: boolean, escaped: boolean) => unknown;
  loadPrefs: () => unknown;
  savePrefs: (prefs: Prefs) => unknown;
}

function electronStorage(): ElectronStorage | null {
  const api = (window as any)?.electronAPI;
  if (api?.isElectron && api.electronStorage) {
    return api.electronStorage as ElectronStorage;
  }
  return null;
}

function readRaw(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeRaw(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore quota */
  }
}

function toInt(value: unknown, fallback: number, min: number, max: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.trunc(n)));
}

export function sanitizeStats(raw: unknown): Stats {
  const source = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return {
    gamesPlayed: toInt(source.gamesPlayed, 0, 0, Number.MAX_SAFE_INTEGER),
    timesBhabhi: toInt(source.timesBhabhi, 0, 0, Number.MAX_SAFE_INTEGER),
    timesFirstOut: toInt(source.timesFirstOut, 0, 0, Number.MAX_SAFE_INTEGER),
    timesEscaped: toInt(source.timesEscaped, 0, 0, Number.MAX_SAFE_INTEGER),
    lastPlayed: typeof source.lastPlayed === "string" ? source.lastPlayed : null,
  };
}

export function sanitizePrefs(raw: unknown): Prefs {
  const source = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const difficulty: Difficulty =
    source.difficulty === "cautious" || source.difficulty === "reckless"
      ? source.difficulty
      : "average";
  const aiSpeed: 1 | 2 | 3 = source.aiSpeed === 1 ? 1 : source.aiSpeed === 3 ? 3 : 2;
  const name = String(source.playerName ?? "You")
    .trim()
    .slice(0, 16);
  return {
    playerName: name || "You",
    playerCount: toInt(source.playerCount, 4, 3, 8),
    soundEnabled: typeof source.soundEnabled === "boolean" ? source.soundEnabled : true,
    difficulty,
    aiSpeed,
  };
}

function isDefaultStats(stats: Stats): boolean {
  return (
    stats.gamesPlayed === 0 &&
    stats.timesBhabhi === 0 &&
    stats.timesFirstOut === 0 &&
    stats.timesEscaped === 0 &&
    stats.lastPlayed === null
  );
}

function isDefaultPrefs(prefs: Prefs): boolean {
  const d = defaultPrefs();
  return (
    prefs.playerName === d.playerName &&
    prefs.playerCount === d.playerCount &&
    prefs.soundEnabled === d.soundEnabled &&
    prefs.difficulty === d.difficulty &&
    prefs.aiSpeed === d.aiSpeed
  );
}

/**
 * Electron storage is authoritative. The first time it is used (older builds
 * failed to load the preload), migrate any data previously saved in
 * localStorage so existing players do not lose stats or preferences.
 */
export function loadStats(): Stats {
  const api = electronStorage();
  if (api) {
    try {
      const stats = sanitizeStats(api.loadStats());
      if (isDefaultStats(stats)) {
        const local = readRaw(STATS_KEY);
        const migrated = sanitizeStats(local);
        if (!isDefaultStats(migrated)) {
          api.saveStats(migrated);
          return migrated;
        }
      }
      return stats;
    } catch {
      /* fall through to localStorage */
    }
  }
  return sanitizeStats(readRaw(STATS_KEY));
}

export function saveStats(stats: Stats) {
  const clean = sanitizeStats(stats);
  const api = electronStorage();
  if (api) {
    try {
      api.saveStats(clean);
      return;
    } catch {
      /* fall through */
    }
  }
  writeRaw(STATS_KEY, clean);
}

export function recordGameResult(didBhabhi: boolean, firstOut: boolean, escaped: boolean): Stats {
  const stats = loadStats();
  stats.gamesPlayed += 1;
  if (didBhabhi) stats.timesBhabhi += 1;
  if (firstOut) stats.timesFirstOut += 1;
  if (escaped) stats.timesEscaped += 1;
  stats.lastPlayed = new Date().toISOString();
  saveStats(stats);
  return stats;
}

export function loadPrefs(): Prefs {
  const api = electronStorage();
  if (api) {
    try {
      const prefs = sanitizePrefs(api.loadPrefs());
      if (isDefaultPrefs(prefs)) {
        const local = readRaw(PREFS_KEY);
        const migrated = sanitizePrefs(local);
        if (!isDefaultPrefs(migrated)) {
          api.savePrefs(migrated);
          return migrated;
        }
      }
      return prefs;
    } catch {
      /* fall through to localStorage */
    }
  }
  return sanitizePrefs(readRaw(PREFS_KEY));
}

export function savePrefs(prefs: Prefs) {
  const clean = sanitizePrefs(prefs);
  const api = electronStorage();
  if (api) {
    try {
      api.savePrefs(clean);
      return;
    } catch {
      /* fall through */
    }
  }
  writeRaw(PREFS_KEY, clean);
}

function defaultPrefs(): Prefs {
  return {
    playerName: "You",
    playerCount: 4,
    soundEnabled: true,
    difficulty: "average",
    aiSpeed: 2,
  };
}
