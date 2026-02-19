/**
 * generators.js — Problem set definitions
 *
 * ─── HOW TO ADD A NEW PROBLEM TYPE ───────────────────────────────────────────
 *
 *   {
 *     id:         string    Unique key (localStorage).
 *     operation:  string    Tab label (e.g. 'Geometry').
 *     name:       string    Card label (e.g. 'Rectangle Area').
 *     inputMode:  string    'numeric' (positive) | 'text' (custom).
 *     count:      number    Problems per session.
 *     thresholds: number[]  [t5,t4,t3,t2] avg ms/problem per star level.
 *
 *     generate(): {
 *       question: string   Compact label — results list, records table.
 *       answer:   number   The correct answer.
 *       prompt?:  string   Human question shown in-game (defaults to question).
 *       html?:    string   SVG/HTML diagram shown below the prompt (optional).
 *     }
 *
 *     pool?():   Array<problem>
 *                    All possible problems. When present, the engine shuffles
 *                    and samples without replacement — ideal for small spaces
 *                    (squares, cubes, etc.).
 *
 *     verify?(input: string, answer: number): boolean
 *                    Custom answer validation. Default: Number(input) === answer.
 *
 *     digits?: [d1, d2]
 *                    When present, home screen groups cards into a pyramid by
 *                    digits[0]. Omit for flat-list operations.
 *   }
 *
 * ─────────────────────────────────────────────────────────────────────────────
 */

// ═══════════════════════════════════════════════════════════════════════════
// UTILITIES
// ═══════════════════════════════════════════════════════════════════════════

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function randItem(arr) {
  return arr[randInt(0, arr.length - 1)];
}
function digitRange(d) {
  return d === 1 ? [1, 9] : [10 ** (d - 1), 10 ** d - 1];
}
function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }

// Unicode superscript digits for exponent display
const SUP_DIGITS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function sup(n) {
  return String(n).replace(/\d/g, d => SUP_DIGITS[d]);
}

// ═══════════════════════════════════════════════════════════════════════════
// THRESHOLD HELPERS
// Thresholds = avg ms/problem for [5★, 4★, 3★, 2★].
// Scaled so that a practiced student earns 4–5★, a beginner 2–3★.
// ═══════════════════════════════════════════════════════════════════════════

const addThresh = (d1, d2) => { const k = d1+d2; return [k*550,  k*950,  k*1600, k*2600]; };
const mulThresh = (d1, d2) => { const k = d1+d2; return [k*850,  k*1450, k*2400, k*3800]; };

// ═══════════════════════════════════════════════════════════════════════════
// SVG DIAGRAM HELPERS (for Geometry generators)
// ═══════════════════════════════════════════════════════════════════════════

const SVG_FONT = `font-size="14" font-weight="700" font-family="-apple-system,system-ui,sans-serif" fill="#ededff"`;
const SVG_STYLE = `max-width:min(280px,86vw);max-height:180px`;

/**
 * Labeled rectangle SVG.  Dimensions are shown on the bottom (width) and
 * left side (height).  The rectangle is scaled to fit a ~180×110 drawing area.
 */
function rectSVG(w, h) {
  const scale = Math.min(180 / w, 110 / h, 15);
  const rw = w * scale | 0;
  const rh = h * scale | 0;
  const [pL, pR, pT, pB] = [42, 18, 14, 36];
  const [cx, cy] = [rw + pL + pR, rh + pT + pB];
  const [rx, ry] = [pL, pT];
  return `<svg viewBox="0 0 ${cx} ${cy}" width="${cx}" height="${cy}" style="${SVG_STYLE}">
    <rect x="${rx}" y="${ry}" width="${rw}" height="${rh}"
      fill="rgba(240,101,41,0.1)" stroke="#f06529" stroke-width="2.5" rx="3"/>
    <text x="${rx + rw/2}" y="${ry + rh + 26}" text-anchor="middle" ${SVG_FONT}>${w}</text>
    <text x="${rx - 20}" y="${ry + rh/2}" dominant-baseline="middle" text-anchor="middle" ${SVG_FONT}>${h}</text>
  </svg>`;
}

/**
 * Labeled right-triangle SVG.  Right angle at bottom-left.
 * Base labeled on the bottom, height on the left side.
 */
function triSVG(base, height) {
  const scale = Math.min(180 / base, 110 / height, 15);
  const rb = base   * scale | 0;
  const rh = height * scale | 0;
  const [pL, pR, pT, pB] = [42, 18, 14, 36];
  const [cx, cy] = [rb + pL + pR, rh + pT + pB];
  const [ox, oy] = [pL, pT];
  const pts = `${ox},${oy+rh} ${ox+rb},${oy+rh} ${ox},${oy}`;
  const m = 10; // right-angle marker size
  return `<svg viewBox="0 0 ${cx} ${cy}" width="${cx}" height="${cy}" style="${SVG_STYLE}">
    <polygon points="${pts}"
      fill="rgba(240,101,41,0.1)" stroke="#f06529" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M${ox+m},${oy+rh} L${ox+m},${oy+rh-m} L${ox},${oy+rh-m}"
      fill="none" stroke="#f06529" stroke-width="1.5"/>
    <text x="${ox + rb/2}" y="${oy + rh + 26}" text-anchor="middle" ${SVG_FONT}>${base}</text>
    <text x="${ox - 20}" y="${oy + rh/2}" dominant-baseline="middle" text-anchor="middle" ${SVG_FONT}>${height}</text>
  </svg>`;
}

// ═══════════════════════════════════════════════════════════════════════════
// ARITHMETIC — Addition, Subtraction, Multiplication, Division
// ═══════════════════════════════════════════════════════════════════════════

function makeAddition(d1, d2) {
  const [lo1, hi1] = digitRange(d1);
  const [lo2, hi2] = digitRange(d2);
  return {
    id: `add-${d1}x${d2}`, operation: 'Addition', name: `${d1}d + ${d2}d`,
    digits: [d1, d2], inputMode: 'numeric', count: 10,
    thresholds: addThresh(d1, d2),
    generate() {
      const a = randInt(lo1, hi1), b = randInt(lo2, hi2);
      return { question: `${a} + ${b}`, answer: a + b };
    },
  };
}

function makeSubtraction(d1, d2) {
  const [lo1, hi1] = digitRange(d1);
  const [lo2, hi2] = digitRange(d2);
  return {
    id: `sub-${d1}x${d2}`, operation: 'Subtraction', name: `${d1}d − ${d2}d`,
    digits: [d1, d2], inputMode: 'numeric', count: 10,
    thresholds: addThresh(d1, d2),
    generate() {
      if (d1 === d2) {
        const a = randInt(lo1 + 1, hi1);
        const b = randInt(lo1, a - 1);
        return { question: `${a} − ${b}`, answer: a - b };
      }
      const a = randInt(lo1, hi1), b = randInt(lo2, hi2);
      return { question: `${a} − ${b}`, answer: a - b };
    },
  };
}

function makeMultiplication(d1, d2) {
  const [lo1, hi1] = digitRange(d1);
  const [lo2, hi2] = digitRange(d2);
  return {
    id: `mul-${d1}x${d2}`, operation: 'Multiplication', name: `${d1}d × ${d2}d`,
    digits: [d1, d2], inputMode: 'numeric', count: 10,
    thresholds: mulThresh(d1, d2),
    generate() {
      const a = randInt(lo1, hi1), b = randInt(lo2, hi2);
      return { question: `${a} × ${b}`, answer: a * b };
    },
  };
}

function makeDivision(d1, d2) {
  // d1 = quotient digits, d2 = divisor digits.
  // Generate quotient × divisor → dividend, so result is always a whole number.
  const [loQ, hiQ] = digitRange(d1);
  const [loD, hiD] = digitRange(d2);
  return {
    id: `div-${d1}x${d2}`, operation: 'Division', name: `${d1}d ÷ ${d2}d`,
    digits: [d1, d2], inputMode: 'numeric', count: 10,
    thresholds: mulThresh(d1, d2),
    generate() {
      const q = randInt(loQ, hiQ), d = randInt(loD, hiD);
      return { question: `${q * d} ÷ ${d}`, answer: q };
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// FRACTIONS of whole numbers
// "n/d of W" where W = m·d, answer = m·n  (always a whole number)
// ═══════════════════════════════════════════════════════════════════════════

function makeFractionOf(id, name, denominators, maxMultiplier) {
  const pairs = [];
  for (const d of denominators)
    for (let n = 1; n < d; n++)
      if (gcd(n, d) === 1) pairs.push([n, d]);

  return {
    id, operation: 'Fractions', name,
    inputMode: 'numeric', count: 10,
    thresholds: [5000, 8000, 13000, 20000],
    generate() {
      const [n, d] = randItem(pairs);
      const m = randInt(1, maxMultiplier);
      return { question: `${n}/${d} of ${m * d}`, answer: m * n };
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// ROUNDING
// ═══════════════════════════════════════════════════════════════════════════

function makeRounding(place) {
  const label  = place.toLocaleString();           // "10", "100", "1,000"
  const [mn, mx] = [place * 2, place * 99];
  return {
    id: `round-${place}`, operation: 'Rounding', name: `Nearest ${label}`,
    inputMode: 'numeric', count: 10,
    thresholds: [2000, 3500, 6000, 10000],
    generate() {
      let n;
      do { n = randInt(mn, mx); } while (n % place === 0);
      const answer = Math.round(n / place) * place;
      return {
        question: `Round ${n} → ${label}s`,
        prompt:   `Round ${n.toLocaleString()} to the nearest ${label}`,
        answer,
      };
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// EXPONENTS  (pool-based — small fixed spaces, sample without replacement)
// ═══════════════════════════════════════════════════════════════════════════

const squaresGenerator = {
  id: 'exp-squares', operation: 'Exponents', name: 'Squares (1–15)',
  inputMode: 'numeric', count: 10,
  thresholds: [1500, 2500, 4500, 8000],
  pool() {
    return Array.from({ length: 15 }, (_, i) => {
      const n = i + 1;
      return { question: `${n}${sup(2)}`, answer: n ** 2 };
    });
  },
  generate() { const n = randInt(1, 15); return { question: `${n}${sup(2)}`, answer: n ** 2 }; },
};

const cubesGenerator = {
  id: 'exp-cubes', operation: 'Exponents', name: 'Cubes (1–10)',
  inputMode: 'numeric', count: 10,
  thresholds: [2500, 4500, 8000, 14000],
  pool() {
    return Array.from({ length: 10 }, (_, i) => {
      const n = i + 1;
      return { question: `${n}${sup(3)}`, answer: n ** 3 };
    });
  },
  generate() { const n = randInt(1, 10); return { question: `${n}${sup(3)}`, answer: n ** 3 }; },
};

const pow2Generator = {
  id: 'exp-pow2', operation: 'Exponents', name: 'Powers of 2',
  inputMode: 'numeric', count: 10,
  thresholds: [2000, 3500, 6000, 10000],
  pool() {
    return Array.from({ length: 12 }, (_, i) => {
      const n = i + 1;
      return { question: `2${sup(n)}`, answer: 2 ** n };
    });
  },
  generate() { const n = randInt(1, 12); return { question: `2${sup(n)}`, answer: 2 ** n }; },
};

// ═══════════════════════════════════════════════════════════════════════════
// GEOMETRY  (with SVG diagrams)
// ═══════════════════════════════════════════════════════════════════════════

const rectAreaGenerator = {
  id: 'geo-rect-area', operation: 'Geometry', name: 'Rectangle Area',
  inputMode: 'numeric', count: 10,
  thresholds: [3000, 5000, 8000, 13000],
  generate() {
    const w = randInt(2, 15), h = randInt(2, 12);
    return {
      question: `Area ${w}×${h}`,
      prompt:   'What is the area?',
      answer:    w * h,
      html:      rectSVG(w, h),
    };
  },
};

const rectPerimGenerator = {
  id: 'geo-rect-perim', operation: 'Geometry', name: 'Rectangle Perimeter',
  inputMode: 'numeric', count: 10,
  thresholds: [2500, 4000, 7000, 11000],
  generate() {
    const w = randInt(2, 15), h = randInt(2, 12);
    return {
      question: `Perimeter ${w}×${h}`,
      prompt:   'What is the perimeter?',
      answer:    2 * (w + h),
      html:      rectSVG(w, h),
    };
  },
};

const triAreaGenerator = {
  id: 'geo-tri-area', operation: 'Geometry', name: 'Triangle Area',
  inputMode: 'numeric', count: 10,
  thresholds: [4000, 7000, 12000, 20000],
  generate() {
    // Ensure base × height is even for a whole-number area
    let base = randInt(2, 14), height = randInt(2, 10);
    if (base % 2 !== 0 && height % 2 !== 0) height++;   // make one even
    return {
      question: `Tri area b=${base} h=${height}`,
      prompt:   'What is the area?',
      answer:    (base * height) / 2,
      html:      triSVG(base, height),
    };
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// ORDER OF OPERATIONS
// Generates expressions that require knowing × before +/−.
// All answers are positive integers.
// ═══════════════════════════════════════════════════════════════════════════

const orderOfOpsGenerator = {
  id: 'order-ops', operation: 'Order of Ops', name: 'Order of Operations',
  inputMode: 'numeric', count: 10,
  thresholds: [4000, 7000, 12000, 20000],
  generate() {
    const ri = (a, b) => randInt(a, b);
    const templates = [
      () => { const [a,b,c] = [ri(2,9),ri(2,9),ri(2,9)]; return { question:`${a} + ${b} × ${c}`, answer:a+b*c   }; },
      () => { const [a,b,c] = [ri(2,9),ri(2,9),ri(2,9)]; return { question:`${a} × ${b} + ${c}`, answer:a*b+c   }; },
      () => { const [a,b,c] = [ri(2,9),ri(2,9),ri(2,9)]; return { question:`${a} × ${b} − ${c}`, answer:a*b-c   }; },
      () => { const [a,b,c] = [ri(2,9),ri(2,9),ri(2,9)]; return { question:`(${a} + ${b}) × ${c}`, answer:(a+b)*c }; },
      () => { const a=ri(3,9), b=ri(1,a-1), c=ri(2,9);   return { question:`(${a} − ${b}) × ${c}`, answer:(a-b)*c }; },
    ];
    let p;
    do { p = randItem(templates)(); } while (p.answer <= 0);
    return p;
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// MISSING NUMBER
// Proto-algebra: find the □ that makes the equation true.
// Two sets: additive (□+b=c, a−□=c) and multiplicative (□×b=c, a÷□=c).
// ═══════════════════════════════════════════════════════════════════════════

const missingAddendGenerator = {
  id: 'missing-add', operation: 'Missing Number', name: 'Missing Addend',
  inputMode: 'numeric', count: 10,
  thresholds: [3000, 5000, 8000, 13000],
  generate() {
    if (Math.random() < 0.5) {
      // □ + b = c
      const ans = randInt(1, 20), b = randInt(1, 20);
      return { question: `□ + ${b} = ${ans + b}`, answer: ans };
    } else {
      // a − □ = c
      const ans = randInt(1, 20), c = randInt(1, 20);
      return { question: `${ans + c} − □ = ${c}`, answer: ans };
    }
  },
};

const missingFactorGenerator = {
  id: 'missing-mul', operation: 'Missing Number', name: 'Missing Factor',
  inputMode: 'numeric', count: 10,
  thresholds: [3000, 5000, 8000, 13000],
  generate() {
    if (Math.random() < 0.5) {
      // □ × b = c
      const ans = randInt(2, 12), b = randInt(2, 12);
      return { question: `□ × ${b} = ${ans * b}`, answer: ans };
    } else {
      // a ÷ □ = c  (find the divisor)
      const quotient = randInt(2, 12), divisor = randInt(2, 12);
      return { question: `${quotient * divisor} ÷ □ = ${quotient}`, answer: divisor };
    }
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// EXPORTS
// ═══════════════════════════════════════════════════════════════════════════

// All (d1,d2) pyramid combos: d1 ≥ d2, both 1–4
const DIGIT_COMBOS = [];
for (let d1 = 1; d1 <= 4; d1++)
  for (let d2 = 1; d2 <= d1; d2++)
    DIGIT_COMBOS.push([d1, d2]);

// ═══════════════════════════════════════════════════════════════════════════
// COUNTING
// ═══════════════════════════════════════════════════════════════════════════

function blocksSVG(n) {
  const size = 28;
  const gap  = 6;
  const pad  = 12;
  const totalW = n === 0 ? 60 : n * size + (n - 1) * gap;
  const cx = totalW + pad * 2;
  const cy = size + pad * 2;

  if (n === 0) {
    return `<svg viewBox="0 0 ${cx} ${cy}" width="${cx}" height="${cy}" style="${SVG_STYLE}">
      <text x="${cx / 2}" y="${cy / 2 + 1}" text-anchor="middle" dominant-baseline="middle"
        font-size="13" font-weight="600" font-family="-apple-system,system-ui,sans-serif"
        fill="#6868a0">none</text>
    </svg>`;
  }

  const blocks = Array.from({ length: n }, (_, i) => {
    const x = pad + i * (size + gap);
    return `<rect x="${x}" y="${pad}" width="${size}" height="${size}"
      fill="rgba(240,101,41,0.25)" stroke="#f06529" stroke-width="2" rx="4"/>`;
  }).join('');

  return `<svg viewBox="0 0 ${cx} ${cy}" width="${cx}" height="${cy}" style="${SVG_STYLE}">
    ${blocks}
  </svg>`;
}

function labeledBlocksSVG(n) {
  const size = 28;
  const gap  = 6;
  const pad  = 12;
  const totalW = n === 0 ? 60 : n * size + (n - 1) * gap;
  const cx = totalW + pad * 2;
  const cy = size + pad * 2;

  if (n === 0) {
    return `<svg viewBox="0 0 ${cx} ${cy}" width="${cx}" height="${cy}" style="${SVG_STYLE}">
      <text x="${cx / 2}" y="${cy / 2 + 1}" text-anchor="middle" dominant-baseline="middle"
        font-size="13" font-weight="600" font-family="-apple-system,system-ui,sans-serif"
        fill="#6868a0">none</text>
    </svg>`;
  }

  const blocks = Array.from({ length: n }, (_, i) => {
    const x = pad + i * (size + gap);
    return `<rect x="${x}" y="${pad}" width="${size}" height="${size}"
      fill="rgba(240,101,41,0.25)" stroke="#f06529" stroke-width="2" rx="4"/>
    <text x="${x + size / 2}" y="${pad + size / 2 + 1}" text-anchor="middle" dominant-baseline="middle"
      font-size="13" font-weight="700" font-family="-apple-system,system-ui,sans-serif"
      fill="#ededff">${i + 1}</text>`;
  }).join('');

  return `<svg viewBox="0 0 ${cx} ${cy}" width="${cx}" height="${cy}" style="${SVG_STYLE}">
    ${blocks}
  </svg>`;
}

const countBlocksIntro = {
  id:         'count-blocks-intro',
  operation:  'Counting',
  name:       'Blocks Intro',
  inputMode:  'numeric',
  count:      10,
  ordered:    true,
  thresholds: [3000, 5000, 8000, 12000],
  pool() {
    return Array.from({ length: 10 }, (_, n) => ({
      question: `${n} blocks`,
      prompt:   'How many blocks?',
      answer:   n,
      html:     labeledBlocksSVG(n),
    }));
  },
  generate() {
    const n = randInt(0, 9);
    return { question: `${n} blocks`, prompt: 'How many blocks?', answer: n, html: labeledBlocksSVG(n) };
  },
};

const countBlocks09 = {
  id:         'count-blocks-09',
  operation:  'Counting',
  name:       'Blocks 0–9',
  inputMode:  'numeric',
  count:      10,
  thresholds: [2000, 3000, 4500, 7000],
  pool() {
    return Array.from({ length: 10 }, (_, n) => ({
      question: `${n} blocks`,
      prompt:   'How many blocks?',
      answer:   n,
      html:     blocksSVG(n),
    }));
  },
  generate() {
    const n = randInt(0, 9);
    return { question: `${n} blocks`, prompt: 'How many blocks?', answer: n, html: blocksSVG(n) };
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// GROUPING
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Draw `total` blocks with every `groupSize` blocks circled together.
 * @param {number}  total          Total block count
 * @param {number}  groupSize      Blocks per group
 * @param {boolean} labelGroups    Number each group (intro mode)
 * @param {boolean} labelRemainder Number leftover blocks (remainder intro mode)
 */
function groupingSVG(total, groupSize, labelGroups, labelRemainder = false) {
  const size    = 26;
  const gap     = 5;      // gap between blocks within a group
  const groupGap = 18;    // gap between groups
  const pad     = 16;
  const labelH  = labelGroups ? 20 : 0;  // extra height for labels above groups

  const numGroups  = Math.floor(total / groupSize);
  const remainder  = total % groupSize;

  // Calculate total width
  // Each group: groupSize blocks + (groupSize-1) inner gaps
  // Groups separated by groupGap, then remainder blocks after
  const groupW     = groupSize * size + (groupSize - 1) * gap;
  let totalW = 0;
  if (numGroups > 0) {
    totalW += numGroups * groupW + (numGroups - 1) * groupGap;
  }
  if (remainder > 0) {
    if (numGroups > 0) totalW += groupGap;
    totalW += remainder * size + (remainder - 1) * gap;
  }
  if (totalW === 0) totalW = 60;

  const cx = totalW + pad * 2;
  const cy = size + pad * 2 + labelH + 8; // 8 extra for circle padding

  const groupOutlinePad = 5;
  const els = [];
  let curX = pad;

  // Draw groups
  for (let g = 0; g < numGroups; g++) {
    // Group outline
    const outlineX = curX - groupOutlinePad;
    const outlineY = pad + labelH - groupOutlinePad;
    const outlineW = groupW + groupOutlinePad * 2;
    const outlineH = size + groupOutlinePad * 2;
    els.push(`<rect x="${outlineX}" y="${outlineY}" width="${outlineW}" height="${outlineH}"
      fill="none" stroke="#6868a0" stroke-width="1.5" rx="10" stroke-dasharray="4 3"/>`);

    // Group label
    if (labelGroups) {
      els.push(`<text x="${curX + groupW / 2}" y="${pad + labelH - groupOutlinePad - 5}"
        text-anchor="middle" font-size="12" font-weight="700"
        font-family="-apple-system,system-ui,sans-serif" fill="#f06529">${g + 1}</text>`);
    }

    // Blocks in this group
    for (let b = 0; b < groupSize; b++) {
      els.push(`<rect x="${curX}" y="${pad + labelH}" width="${size}" height="${size}"
        fill="rgba(240,101,41,0.25)" stroke="#f06529" stroke-width="2" rx="4"/>`);
      curX += size + gap;
    }
    curX += groupGap - gap; // replace last inner gap with group gap
  }

  // Draw remainder blocks (no circle, different color)
  for (let r = 0; r < remainder; r++) {
    els.push(`<rect x="${curX}" y="${pad + labelH}" width="${size}" height="${size}"
      fill="rgba(100,100,180,0.15)" stroke="#6868a0" stroke-width="1.5" rx="4"/>`);
    if (labelRemainder) {
      els.push(`<text x="${curX + size / 2}" y="${pad + labelH + size / 2 + 1}"
        text-anchor="middle" dominant-baseline="middle"
        font-size="13" font-weight="700" font-family="-apple-system,system-ui,sans-serif"
        fill="#ededff">${r + 1}</text>`);
    }
    curX += size + gap;
  }

  const grpStyle = `max-width:min(520px,92vw);max-height:200px`;
  return `<svg viewBox="0 0 ${cx} ${cy}" width="${cx}" height="${cy}" style="${grpStyle}">
    ${els.join('\n    ')}
  </svg>`;
}

/**
 * Build the pool of grouping problems.
 * Group sizes 2-5, totals from groupSize to groupSize*5+4 (small enough to be visual).
 */
function groupingPool(mode, labelGroups, labelRemainder = false) {
  const problems = [];
  for (const gs of [2, 3, 4, 5]) {
    // totals that produce 1-4 groups, with 0 to gs-1 remainder
    for (let numG = 1; numG <= 4; numG++) {
      for (let rem = 0; rem < gs; rem++) {
        const total = numG * gs + rem;
        if (total > 20) continue;  // keep it visual
        // For remainder mode, skip problems with 0 remainder when labeling
        // (nothing to label / answer is always 0 — not interesting for intro)
        if (mode === 'remainder' && rem === 0 && labelRemainder) continue;
        const answer  = mode === 'groups' ? numG : rem;
        const qLabel  = `${total} in ${gs}s → ${mode === 'groups' ? numG + 'g' : rem + 'r'}`;
        const prompt  = mode === 'groups'
          ? `How many groups of ${gs}?`
          : `How many left over?`;
        problems.push({
          question: qLabel,
          prompt,
          answer,
          html: groupingSVG(total, gs, labelGroups, labelRemainder),
        });
      }
    }
  }
  return problems;
}

const groupsIntro = {
  id:         'groups-intro',
  operation:  'Grouping',
  name:       'Groups Intro',
  inputMode:  'numeric',
  count:      10,
  thresholds: [3000, 5000, 8000, 12000],
  pool()     { return groupingPool('groups', true); },
  generate() { return randItem(this.pool()); },
};

const groupsCount = {
  id:         'groups-count',
  operation:  'Grouping',
  name:       'Count the Groups',
  inputMode:  'numeric',
  count:      10,
  thresholds: [2500, 4000, 6000, 9000],
  pool()     { return groupingPool('groups', false); },
  generate() { return randItem(this.pool()); },
};

const groupsRemainderIntro = {
  id:         'groups-remainder-intro',
  operation:  'Grouping',
  name:       'Left Over Intro',
  inputMode:  'numeric',
  count:      10,
  thresholds: [3000, 5000, 8000, 12000],
  pool()     { return groupingPool('remainder', false, true); },
  generate() { return randItem(this.pool()); },
};

const groupsRemainder = {
  id:         'groups-remainder',
  operation:  'Grouping',
  name:       'Left Over',
  inputMode:  'numeric',
  count:      10,
  thresholds: [2500, 4000, 6000, 9000],
  pool()     { return groupingPool('remainder', false); },
  generate() { return randItem(this.pool()); },
};

function plainBlocksSVG(n) {
  const size = 26;
  const gap  = 5;
  const pad  = 16;
  const totalW = n * size + (n - 1) * gap;
  const cx = totalW + pad * 2;
  const cy = size + pad * 2;
  const blocks = Array.from({ length: n }, (_, i) => {
    const x = pad + i * (size + gap);
    return `<rect x="${x}" y="${pad}" width="${size}" height="${size}"
      fill="rgba(240,101,41,0.25)" stroke="#f06529" stroke-width="2" rx="4"/>`;
  }).join('');
  const style = `max-width:min(520px,92vw);max-height:200px`;
  return `<svg viewBox="0 0 ${cx} ${cy}" width="${cx}" height="${cy}" style="${style}">
    ${blocks}
  </svg>`;
}

function ungroupedPool(mode) {
  const problems = [];
  for (const gs of [2, 3, 4, 5]) {
    for (let numG = 1; numG <= 4; numG++) {
      for (let rem = 0; rem < gs; rem++) {
        const total = numG * gs + rem;
        if (total > 20) continue;
        const answer = mode === 'groups' ? numG : rem;
        const qLabel = `${total} ÷ ${gs} → ${mode === 'groups' ? numG + 'g' : rem + 'r'}`;
        const prompt = mode === 'groups'
          ? `How many groups of ${gs}?`
          : `Groups of ${gs} — how many left over?`;
        problems.push({ question: qLabel, prompt, answer, html: plainBlocksSVG(total) });
      }
    }
  }
  return problems;
}

const ungroupedCount = {
  id:         'ungrouped-count',
  operation:  'Grouping',
  name:       'Group Them',
  inputMode:  'numeric',
  count:      10,
  thresholds: [4000, 6000, 9000, 14000],
  pool()     { return ungroupedPool('groups'); },
  generate() { return randItem(this.pool()); },
};

const ungroupedRemainder = {
  id:         'ungrouped-remainder',
  operation:  'Grouping',
  name:       'Find the Remainder',
  inputMode:  'numeric',
  count:      10,
  thresholds: [4000, 6000, 9000, 14000],
  pool()     { return ungroupedPool('remainder'); },
  generate() { return randItem(this.pool()); },
};

export const generators = [
  countBlocksIntro,
  countBlocks09,

  groupsIntro,
  groupsCount,
  groupsRemainderIntro,
  groupsRemainder,
  ungroupedCount,
  ungroupedRemainder,

  ...DIGIT_COMBOS.map(([d1, d2]) => makeAddition(d1, d2)),
  ...DIGIT_COMBOS.map(([d1, d2]) => makeSubtraction(d1, d2)),
  ...DIGIT_COMBOS.map(([d1, d2]) => makeMultiplication(d1, d2)),
  ...DIGIT_COMBOS.map(([d1, d2]) => makeDivision(d1, d2)),

  makeFractionOf('frac-basic',    'Halves to Fifths',         [2, 3, 4, 5],             12),
  makeFractionOf('frac-extended', 'Sixths, Eighths & Tenths', [6, 8, 10],               12),
  makeFractionOf('frac-all',      'All Common Fractions',     [2, 3, 4, 5, 6, 8, 10],  15),

  makeRounding(10),
  makeRounding(100),
  makeRounding(1000),

  squaresGenerator,
  cubesGenerator,
  pow2Generator,

  rectAreaGenerator,
  rectPerimGenerator,
  triAreaGenerator,

  orderOfOpsGenerator,

  missingAddendGenerator,
  missingFactorGenerator,

  // ── Add new generators here ───────────────────────────────────────────
];

export const operations = [...new Set(generators.map(g => g.operation))];

export const categories = [
  { name: 'Counting',         ops: ['Counting'] },
  { name: 'Grouping',         ops: ['Grouping'] },
];

export const archiveCategories = [
  { name: 'Arithmetic',       ops: ['Addition', 'Subtraction', 'Multiplication', 'Division'] },
  { name: 'Number Sense',     ops: ['Fractions', 'Rounding', 'Exponents', 'Order of Ops', 'Missing Number'] },
  { name: 'Shapes & Measure', ops: ['Geometry'] },
];

export function getGenerator(id) {
  return generators.find(g => g.id === id) ?? null;
}
