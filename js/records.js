/**
 * records.js — Persistent storage for run history (localStorage).
 *
 * Schema stored under key `speedmath_records_v1`:
 *   {
 *     [genId]: {
 *       best: RunRecord | null,
 *       runs: RunRecord[]        // newest first, capped at 100
 *     }
 *   }
 *
 * RunRecord: { date: number, totalMs: number, avgMs: number, stars: number }
 */

const KEY = 'speedmath_records_v1';

function load() {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}'); }
  catch { return {}; }
}

function persist(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* quota */ }
}

/**
 * Save a completed session.
 * Returns true if this run is a new personal best.
 */
export function saveRun(genId, totalMs, avgMs, stars) {
  const data = load();
  if (!data[genId]) data[genId] = { best: null, runs: [] };

  const run = { date: Date.now(), totalMs, avgMs, stars };

  data[genId].runs.unshift(run);
  if (data[genId].runs.length > 100) data[genId].runs.length = 100;

  const isNewBest = !data[genId].best || totalMs < data[genId].best.totalMs;
  if (isNewBest) data[genId].best = run;

  persist(data);
  return isNewBest;
}

/** Returns { best, runs } for a generator, or null if no history. */
export function getRecords(genId) {
  return load()[genId] ?? null;
}

/** Returns a map of genId → RunRecord (best only) for all generators. */
export function getAllBests() {
  const data = load();
  const out = {};
  for (const [id, rec] of Object.entries(data)) {
    if (rec.best) out[id] = rec.best;
  }
  return out;
}
