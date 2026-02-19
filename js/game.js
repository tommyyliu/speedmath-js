/**
 * game.js — Self-contained game session state.
 */

export class Game {
  constructor(generator) {
    this.generator = generator;
    this.problems   = [];
    this.times      = [];
    this.index      = 0;
    this._t0        = null;
    this._tProb     = null;
    this._rafId     = null;
    this._tick      = null;
  }

  /**
   * Build the problem list for the session.
   *
   * Strategy:
   *   1. If the generator exposes pool() — a function returning every possible
   *      problem — shuffle it and take the first `count`. This guarantees no
   *      repeats for small answer spaces (squares, cubes, etc.).
   *   2. Otherwise call generate() repeatedly, tracking seen question strings
   *      to avoid duplicates. Falls back to allowing duplicates only if the
   *      space is genuinely exhausted (very unlikely for arithmetic generators).
   */
  prepare() {
    const count = this.generator.count;

    if (typeof this.generator.pool === 'function') {
      const pool = this.generator.pool();
      // Fisher-Yates shuffle (in-place on a fresh array)
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      this.problems = pool.slice(0, Math.min(count, pool.length));
    } else {
      const seen     = new Set();
      const problems = [];
      const maxTries = count * 10;
      let   tries    = 0;
      while (problems.length < count && tries < maxTries) {
        tries++;
        const p = this.generator.generate();
        if (!seen.has(p.question)) {
          seen.add(p.question);
          problems.push(p);
        }
      }
      // If the answer space is smaller than count, fill the remainder
      while (problems.length < count) {
        problems.push(this.generator.generate());
      }
      this.problems = problems;
    }

    this.times  = [];
    this.index  = 0;
    this._t0    = null;
    this._tProb = null;
  }

  /** @param {(totalMs: number, probMs: number) => void} onTick */
  start(onTick) {
    this._tick  = onTick;
    this._t0    = performance.now();
    this._tProb = this._t0;
    this._loop();
  }

  _loop() {
    if (!this._tick) return;
    const now = performance.now();
    this._tick(now - this._t0, now - this._tProb);
    this._rafId = requestAnimationFrame(() => this._loop());
  }

  stop() {
    this._tick = null;
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  advance() {
    const now = performance.now();
    this.times.push(now - this._tProb);
    this.index++;
    this._tProb = now;
  }

  currentProblem() { return this.problems[this.index] ?? null; }
  isDone()         { return this.index >= this.problems.length; }
  progress()       { return this.index / this.problems.length; }

  totalMs() { return this.times.reduce((s, t) => s + t, 0); }
  avgMs()   { return this.times.length ? this.totalMs() / this.times.length : 0; }

  computeStars() {
    const avg = this.avgMs();
    const [t5, t4, t3, t2] = this.generator.thresholds;
    if (avg <= t5) return 5;
    if (avg <= t4) return 4;
    if (avg <= t3) return 3;
    if (avg <= t2) return 2;
    return 1;
  }

  liveStats() {
    if (!this.times.length) return { best: null, slow: null };
    let best = Infinity, slow = -Infinity;
    for (const t of this.times) {
      if (t < best) best = t;
      if (t > slow) slow = t;
    }
    return { best, slow };
  }

  breakdown(n = 5) {
    const pairs = this.problems
      .slice(0, this.times.length)
      .map((p, i) => ({ question: p.question, timeMs: this.times[i] }))
      .sort((a, b) => a.timeMs - b.timeMs);
    return {
      fastest: pairs.slice(0, n),
      slowest: pairs.slice(-n).reverse(),
    };
  }
}
