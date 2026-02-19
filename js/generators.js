/**
 * generators.js — Problem set definitions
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

const SUP_DIGITS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function sup(n) {
  return String(n).replace(/\d/g, d => SUP_DIGITS[d]);
}

const SVG_FONT = `font-size="14" font-weight="700" font-family="-apple-system,system-ui,sans-serif" fill="#ededff"`;
const SVG_STYLE = `max-width:min(280px,86vw);max-height:180px`;

// ═══════════════════════════════════════════════════════════════════════════
// SVG HELPERS
// ═══════════════════════════════════════════════════════════════════════════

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
  return `<svg viewBox="0 0 ${cx} ${cy}" width="${cx}" height="${cy}" style="max-width:min(520px,92vw);max-height:200px">
    ${blocks}
  </svg>`;
}

function recursiveGroupySVG(counts, base, showCounts = false) {
  const size = 14;
  const gap  = 2;
  const colGap = 32;
  const pad  = 20;
  const labelH = 24;

  const numCols = counts.length;
  const p1_h = base * size + (base-1)*gap;
  const p2_s = p1_h;
  const p3_s = p2_s + 12;

  const colWidths = counts.map((count, i) => {
    if (count === 0) return 24;
    if (i === 0) return count * (size + gap);
    if (i === 1) return count * (size + 6);
    if (i === 2) return p2_s + (count - 1) * 12;
    return p3_s + (count - 1) * 12;
  });

  const totalW = colWidths.reduce((a, b) => a + b, 0) + (numCols - 1) * colGap;
  const cx = totalW + pad * 2;
  const cy = p1_h + pad * 2 + labelH + (showCounts ? 22 : 0) + 10;

  const els = [];
  let curX = pad;

  counts.slice().reverse().forEach((count, i) => {
    const pwr = numCols - 1 - i;
    const colW = colWidths[numCols - 1 - i];
    const centerX = curX + colW/2;
    const label = pwr === 0 ? "1s" : (pwr === 1 ? `${base}s` : `${base}${sup(pwr)}s`);
    els.push(`<text x="${centerX}" y="${pad + 12}" text-anchor="middle" ${SVG_FONT} fill="#6868a0" font-size="11">${label}</text>`);

    const yBase = pad + labelH + 5;
    for (let c = 0; c < count; c++) {
      const shift = c * 12;
      const dy = yBase - c * 4;
      if (pwr === 0) {
        const x = curX + c * (size + gap);
        els.push(`<rect x="${x}" y="${yBase + p1_h - size}" width="${size}" height="${size}" fill="rgba(100,100,180,0.2)" stroke="#6868a0" stroke-width="1" rx="2"/>`);
      } else if (pwr === 1) {
        const x = curX + c * (size + 6);
        els.push(`<rect x="${x}" y="${yBase}" width="${size}" height="${p1_h}" fill="rgba(240,101,41,0.2)" stroke="#f06529" stroke-width="1.5" rx="3"/>`);
      } else if (pwr === 2) {
        els.push(`<rect x="${curX + shift}" y="${dy}" width="${p2_s}" height="${p2_s}" fill="rgba(240,101,41,0.15)" stroke="#f06529" stroke-width="1.5" rx="4"/>`);
      } else if (pwr === 3) {
        els.push(`<rect x="${curX + shift}" y="${dy}" width="${p3_s}" height="${p3_s}" fill="none" stroke="#f06529" stroke-width="2" rx="6" stroke-dasharray="4 3"/>`);
        els.push(`<text x="${curX + shift + p3_s/2}" y="${dy + p3_s/2}" text-anchor="middle" dominant-baseline="middle" ${SVG_FONT} fill="#f06529" opacity="0.4" font-size="9">GIANT</text>`);
      }
    }
    if (showCounts) {
      els.push(`<text x="${centerX}" y="${cy - 8}" text-anchor="middle" ${SVG_FONT} fill="${pwr > 0 ? '#f06529' : '#ededff'}" font-size="18">${count}</text>`);
    }
    curX += colW + colGap;
  });

  return `<svg viewBox="0 0 ${cx} ${cy}" width="${cx}" height="${cy}" style="max-width:min(520px,92vw);max-height:220px">${els.join('')}</svg>`;
}

// ═══════════════════════════════════════════════════════════════════════════
// GENERATORS
// ═══════════════════════════════════════════════════════════════════════════

function makeGeneralizedGroupy(base, places, name, isDiscovery = false) {
  const iconSize = 18;
  const multiInput = Array.from({ length: places }, (_, i) => {
    const pwr = places - 1 - i;
    const isUnit = pwr === 0;
    return `<svg viewBox="0 0 ${iconSize} ${iconSize}" width="20" height="20">
      <rect width="${iconSize}" height="${iconSize}" fill="${isUnit ? 'rgba(100,100,180,0.2)' : 'rgba(240,101,41,0.2)'}" stroke="${isUnit ? '#6868a0' : '#f06529'}" stroke-width="1.5" rx="2"/>
    </svg>`;
  });

  return {
    id: `base-${base}-p${places}-${isDiscovery ? 'intro' : 'count'}`,
    operation: 'Bigger Numbers',
    name: isDiscovery ? `${name} Intro` : name,
    inputMode: 'numeric',
    count: 10,
    ordered: isDiscovery,
    thresholds: [5000, 8000, 13000, 20000],
    multiInput,
    generate() {
      const counts = Array.from({ length: places }, (_, i) => randInt(i === 0 ? 1 : 0, base - 1));
      return {
        question: `${counts.join('')} (base ${base})`,
        prompt: isDiscovery ? `How many ${base}s and 1s?` : `Count the groups!`,
        answer: Number(counts.join('')),
        subscript: base,
        html: recursiveGroupySVG(counts.slice().reverse(), base, isDiscovery),
      };
    },
  };
}

function makeUngroupedBase(base, name) {
  return {
    id: `ungrouped-base-${base}`,
    operation: 'Bigger Numbers',
    name,
    inputMode: 'numeric',
    count: 10,
    thresholds: [4000, 6500, 10000, 15000],
    multiInput: [
      `<svg viewBox="0 0 10 20" width="10" height="20"><rect width="10" height="20" fill="rgba(240,101,41,0.2)" stroke="#f06529" stroke-width="1.5" rx="2"/></svg>`,
      `<svg viewBox="0 0 20 20" width="20" height="20"><rect width="20" height="20" fill="rgba(100,100,180,0.2)" stroke="#6868a0" stroke-width="1.5" rx="2"/></svg>`
    ],
    generate() {
      const g = randInt(1, base - 1);
      const u = randInt(0, base - 1);
      const total = g * base + u;
      return {
        question: `${total} in base ${base}`,
        prompt: `How many ${base}s and 1s?`,
        answer: Number(`${g}${u}`),
        subscript: base,
        html: plainBlocksSVG(total),
      };
    },
  };
}

const base4Groupy    = makeGeneralizedGroupy(4, 3, 'Groupy Groups (4s)', true);
const binaryGiants   = makeGeneralizedGroupy(2, 4, 'Binary Giants (2s)', false);
const surpriseBases  = {
  id: 'base-surprise',
  operation: 'Bigger Numbers',
  name: 'Surprise Bases',
  inputMode: 'numeric',
  count: 10,
  thresholds: [3500, 5500, 9000, 14000],
  multiInput: [
    `<svg viewBox="0 0 10 20" width="10" height="20"><rect width="10" height="20" fill="rgba(240,101,41,0.2)" stroke="#f06529" stroke-width="1.5" rx="2"/></svg>`,
    `<svg viewBox="0 0 20 20" width="20" height="20"><rect width="20" height="20" fill="rgba(100,100,180,0.2)" stroke="#6868a0" stroke-width="1.5" rx="2"/></svg>`
  ],
  generate() {
    const b = randInt(3, 9);
    const g = randInt(1, b-1);
    const u = randInt(0, b-1);
    return {
      question: `${g}${u} (base ${b})`,
      prompt: `How many ${b}s and 1s?`,
      answer: Number(`${g}${u}`),
      subscript: b,
      html: recursiveGroupySVG([u, g], b, false),
    };
  }
};
const tensAndOnes    = makeGeneralizedGroupy(10, 2, 'Tens and Ones', false);
const youGroupThem   = makeUngroupedBase(4, 'You Group Them (4s)');

// ═══════════════════════════════════════════════════════════════════════════
// COUNTING & GROUPING (LEGACY MODULES)
// ═══════════════════════════════════════════════════════════════════════════

function blocksSVG(n) {
  return plainBlocksSVG(n);
}

function labeledBlocksSVG(n) {
  const size = 28; const gap = 6; const pad = 12;
  const totalW = n === 0 ? 60 : n * size + (n-1)*gap;
  const cx = totalW + pad*2; const cy = size + pad*2;
  if (n === 0) return `<svg viewBox="0 0 ${cx} ${cy}" width="${cx}" height="${cy}"><text x="${cx/2}" y="${cy/2+1}" text-anchor="middle" dominant-baseline="middle" font-size="13" font-weight="600" fill="#6868a0">none</text></svg>`;
  const blocks = Array.from({length:n}, (_, i) => `<rect x="${pad+i*(size+gap)}" y="${pad}" width="${size}" height="${size}" fill="rgba(240,101,41,0.25)" stroke="#f06529" stroke-width="2" rx="4"/><text x="${pad+i*(size+gap)+size/2}" y="${pad+size/2+1}" text-anchor="middle" dominant-baseline="middle" font-size="13" font-weight="700" fill="#ededff">${i+1}</text>`).join('');
  return `<svg viewBox="0 0 ${cx} ${cy}" width="${cx}" height="${cy}">${blocks}</svg>`;
}

const countBlocksIntro = {
  id: 'count-blocks-intro', operation: 'Counting', name: 'Blocks Intro', inputMode: 'numeric', count: 10, ordered: true, thresholds: [3000, 5000, 8000, 12000],
  pool() { return Array.from({length:10}, (_, n) => ({ question: `${n} blocks`, prompt: 'How many blocks?', answer: n, html: labeledBlocksSVG(n) })); },
  generate() { const n = randInt(0,9); return { question: `${n} blocks`, prompt: 'How many blocks?', answer: n, html: labeledBlocksSVG(n) }; }
};

const countBlocks09 = {
  id: 'count-blocks-09', operation: 'Counting', name: 'Blocks 0–9', inputMode: 'numeric', count: 10, thresholds: [2000, 3000, 4500, 7000],
  pool() { return Array.from({length:10}, (_, n) => ({ question: `${n} blocks`, prompt: 'How many blocks?', answer: n, html: blocksSVG(n) })); },
  generate() { const n = randInt(0,9); return { question: `${n} blocks`, prompt: 'How many blocks?', answer: n, html: blocksSVG(n) }; }
};

function groupingPool(mode, labelGroups, labelRemainder = false) {
  const problems = [];
  for (const gs of [2, 3, 4, 5]) {
    for (let numG = 1; numG <= 4; numG++) {
      for (let rem = 0; rem < gs; rem++) {
        const total = numG * gs + rem; if (total > 20) continue;
        if (mode === 'remainder' && rem === 0 && labelRemainder) continue;
        problems.push({ question: `${total} in ${gs}s`, prompt: mode === 'groups' ? `How many groups of ${gs}?` : `How many left over?`, answer: mode === 'groups' ? numG : rem, html: plainBlocksSVG(total) });
      }
    }
  }
  return problems;
}

const groupsIntro = { id: 'groups-intro', operation: 'Grouping', name: 'Groups Intro', inputMode: 'numeric', count: 10, thresholds: [3000, 5000, 8000, 12000], pool() { return groupingPool('groups', true); }, generate() { return randItem(this.pool()); } };
const groupsCount = { id: 'groups-count', operation: 'Grouping', name: 'Count the Groups', inputMode: 'numeric', count: 10, thresholds: [2500, 4000, 6000, 9000], pool() { return groupingPool('groups', false); }, generate() { return randItem(this.pool()); } };
const groupsRemainderIntro = { id: 'groups-remainder-intro', operation: 'Grouping', name: 'Left Over Intro', inputMode: 'numeric', count: 10, thresholds: [3000, 5000, 8000, 12000], pool() { return groupingPool('remainder', false, true); }, generate() { return randItem(this.pool()); } };
const groupsRemainder = { id: 'groups-remainder', operation: 'Grouping', name: 'Left Over', inputMode: 'numeric', count: 10, thresholds: [2500, 4000, 6000, 9000], pool() { return groupingPool('remainder', false); }, generate() { return randItem(this.pool()); } };

const ungroupedCount = { id: 'ungrouped-count', operation: 'Grouping', name: 'Group Them', inputMode: 'numeric', count: 10, thresholds: [4000, 6000, 9000, 14000], pool() { return groupingPool('groups', false); }, generate() { return randItem(this.pool()); } };
const ungroupedRemainder = { id: 'ungrouped-remainder', operation: 'Grouping', name: 'Find the Remainder', inputMode: 'numeric', count: 10, thresholds: [4000, 6000, 9000, 14000], pool() { return groupingPool('remainder', false); }, generate() { return randItem(this.pool()); } };

// ═══════════════════════════════════════════════════════════════════════════
// EXPORTS
// ═══════════════════════════════════════════════════════════════════════════

export const generators = [
  countBlocksIntro,
  countBlocks09,
  groupsIntro,
  groupsCount,
  groupsRemainderIntro,
  groupsRemainder,
  ungroupedCount,
  ungroupedRemainder,
  base4Groupy,
  binaryGiants,
  surpriseBases,
  tensAndOnes,
  youGroupThem,
];

export const operations = [...new Set(generators.map(g => g.operation))];
export const categories = [
  { name: 'Counting',         ops: ['Counting'] },
  { name: 'Grouping',         ops: ['Grouping'] },
  { name: 'Bigger Numbers',   ops: ['Bigger Numbers'] },
];
export const archiveCategories = [];
export function getGenerator(id) { return generators.find(g => g.id === id) ?? null; }
