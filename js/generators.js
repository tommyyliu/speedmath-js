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

function powerShapeSize(power, unit = 12, inset = 4, gap = 4) {
  if (power === 0) return unit;
  return 2 * powerShapeSize(power - 1, unit, inset, gap) + gap + inset * 2;
}

function powerShapeMarkup(power, x, y, unit = 12, inset = 4, gap = 4) {
  const size = powerShapeSize(power, unit, inset, gap);
  const palette = [
    { stroke: '#4f4f84', fill: '#6868a0', dash: '' },
    { stroke: '#f06529', fill: 'rgba(240,101,41,0.14)', dash: '' },
    { stroke: '#f59e0b', fill: 'rgba(245,158,11,0.11)', dash: '' },
    { stroke: '#fb7185', fill: 'rgba(251,113,133,0.09)', dash: '4 3' },
  ];
  const color = palette[Math.min(power, palette.length - 1)];

  if (power === 0) {
    return `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="2" fill="${color.fill}" stroke="${color.stroke}" stroke-width="1.2"/>`;
  }

  const child = powerShapeSize(power - 1, unit, inset, gap);
  let out = `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${2 + power}" fill="${color.fill}" stroke="${color.stroke}" stroke-width="${power >= 3 ? 2 : 1.5}" ${color.dash ? `stroke-dasharray="${color.dash}"` : ''}/>`;
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 2; c++) {
      const cx = x + inset + c * (child + gap);
      const cy = y + inset + r * (child + gap);
      out += powerShapeMarkup(power - 1, cx, cy, unit, inset, gap);
    }
  }
  return out;
}

function powerExponentPromptSVG(power) {
  const rawShapeSize = powerShapeSize(power, 20, 4, 4);
  const desired = 170 + power * 52;
  const shapeScale = Math.min(3.2, desired / rawShapeSize);
  const shapeSize = rawShapeSize * shapeScale;
  const pad = 16;
  const leftW = 112;
  const gap = 18;
  const width = pad * 2 + leftW + gap + shapeSize;
  const height = Math.max(shapeSize + pad * 2, 170);
  const shapeX = pad + leftW + gap;
  const shapeY = Math.floor((height - shapeSize) / 2) + 2;
  const baseline = Math.floor(height / 2) + 18;
  const boxX = pad + 52;
  const boxY = baseline - 58;

  return `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" style="max-width:min(900px,98vw);max-height:500px">
    <text x="${pad + 8}" y="${baseline}" font-size="72" font-weight="800" fill="#ededff">4</text>
    <rect x="${boxX}" y="${boxY}" width="30" height="30" rx="4" fill="rgba(19,19,42,0.95)" stroke="#6868a0" stroke-width="1.8"/>
    <text x="${pad + 90}" y="${baseline - 20}" font-size="42" font-weight="700" fill="#6868a0">=</text>
    <g transform="translate(${shapeX.toFixed(2)} ${shapeY.toFixed(2)}) scale(${shapeScale.toFixed(4)})">
      ${powerShapeMarkup(power, 0, 0, 20, 4, 4)}
    </g>
  </svg>`;
}

function placeLabel(base, pwr) {
  if (pwr === 0) return '1s';
  if (pwr === 1) return `${base}s`;
  return `${base}${sup(pwr)}s`;
}

function basePlaceSymbol(base, pwr, x, y, size) {
  const styles = [
    { fill: '#6868a0', stroke: '#4f4f84' },
    { fill: 'rgba(240,101,41,0.20)', stroke: '#f06529' },
    { fill: 'rgba(245,158,11,0.18)', stroke: '#f59e0b' },
    { fill: 'rgba(251,113,133,0.14)', stroke: '#fb7185' },
  ];

  const unitStyle = styles[0];
  if (pwr === 0 || size < 11) {
    return `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${size.toFixed(2)}" height="${size.toFixed(2)}" rx="${Math.max(2, size * 0.12).toFixed(2)}" fill="${unitStyle.fill}" stroke="${unitStyle.stroke}" stroke-width="1.1"/>`;
  }

  const style = styles[Math.min(pwr, styles.length - 1)];
  const cols = Math.ceil(Math.sqrt(base));
  const rows = Math.ceil(base / cols);
  const pad = Math.max(2, size * 0.12);
  const gap = Math.max(1.5, size * 0.04);
  const innerW = size - pad * 2;
  const innerH = size - pad * 2;
  const cellW = (innerW - (cols - 1) * gap) / cols;
  const cellH = (innerH - (rows - 1) * gap) / rows;
  const cellSize = Math.max(3, Math.min(cellW, cellH));

  let out = `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${size.toFixed(2)}" height="${size.toFixed(2)}" rx="${Math.max(3, size * 0.12).toFixed(2)}" fill="${style.fill}" stroke="${style.stroke}" stroke-width="1.3"/>`;
  for (let i = 0; i < base; i++) {
    const c = i % cols;
    const r = Math.floor(i / cols);
    const cx = x + pad + c * (cellW + gap) + (cellW - cellSize) / 2;
    const cy = y + pad + r * (cellH + gap) + (cellH - cellSize) / 2;
    if (pwr === 1 || cellSize < 13) {
      out += `<rect x="${cx.toFixed(2)}" y="${cy.toFixed(2)}" width="${cellSize.toFixed(2)}" height="${cellSize.toFixed(2)}" rx="${Math.max(1.5, cellSize * 0.1).toFixed(2)}" fill="${unitStyle.fill}" stroke="${unitStyle.stroke}" stroke-width="1"/>`;
    } else {
      out += basePlaceSymbol(base, pwr - 1, cx, cy, cellSize);
    }
  }
  return out;
}

function placeCountRowMarkup(base, pwr, count, x, y, w, h) {
  let iconSize = Math.min(h, 90);
  const between = 6;
  while (count > 0 && count * iconSize + (count - 1) * between > w && iconSize > 14) {
    iconSize -= 1;
  }

  if (count === 0) {
    const cx = x + w / 2;
    const cy = y + h / 2;
    return `<rect x="${(cx - 9).toFixed(2)}" y="${(cy - 1.8).toFixed(2)}" width="18" height="3.6" rx="1.8" fill="rgba(104,104,160,0.5)"/>`;
  }

  const totalW = count * iconSize + (count - 1) * between;
  const startX = x + (w - totalW) / 2;
  const topY = y + (h - iconSize) / 2;

  let out = '';
  for (let i = 0; i < count; i++) {
    const px = startX + i * (iconSize + between);
    out += basePlaceSymbol(base, pwr, px, topY, iconSize);
  }
  return out;
}

function placeValueBoardSVG(base, digits, title = '') {
  const places = digits.length;
  const cardW = places === 2 ? 360 : 280;
  const cardH = 252;
  const gap = 20;
  const pad = 24;
  const top = title ? 42 : 0;
  const width = pad * 2 + places * cardW + (places - 1) * gap;
  const height = pad * 2 + top + cardH;
  const y0 = pad + top;

  const cards = digits.map((digit, i) => {
    const pwr = places - 1 - i;
    const x = pad + i * (cardW + gap);
    return `
      <rect x="${x}" y="${y0}" width="${cardW}" height="${cardH}" rx="8" fill="rgba(19,19,42,0.95)" stroke="#2a2a50"/>
      <text x="${x + cardW / 2}" y="${y0 + 40}" text-anchor="middle" font-size="34" font-weight="700" fill="#6868a0">${placeLabel(base, pwr)}</text>
      ${placeCountRowMarkup(base, pwr, digit, x + 14, y0 + 56, cardW - 28, cardH - 70)}
    `;
  }).join('');

  return `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" style="max-width:min(1320px,99vw);max-height:620px">
    ${title ? `<text x="${width / 2}" y="28" text-anchor="middle" font-size="24" font-weight="700" fill="#6868a0">${title}</text>` : ''}
    ${cards}
  </svg>`;
}

function placeInputIcon(base, pwr) {
  const label = placeLabel(base, pwr);
  return `<svg viewBox="0 0 110 56" width="92" height="46" aria-label="${label}">
    <rect x="1.5" y="1.5" width="107" height="53" rx="10" fill="rgba(19,19,42,0.95)" stroke="#2a2a50"/>
    <text x="55" y="37" text-anchor="middle" font-size="24" font-weight="800" fill="#ededff">${label}</text>
  </svg>`;
}

function selfGroupingUnitsSVG(total, base = 4) {
  let size = 28;
  let gap = 8;
  const pad = 16;
  const fullGroups = Math.floor(total / base);
  while (total * size + (total - 1) * gap > 860 && size > 12) {
    size -= 2;
    gap = Math.max(3, Math.floor(size / 3));
  }
  const rowW = total * size + (total - 1) * gap;
  const width = Math.max(680, rowW + pad * 2);
  const height = 128;
  const y = 32;
  const rowStart = (width - rowW) / 2;

  const units = Array.from({ length: total }, (_, i) => {
    const x = rowStart + i * (size + gap);
    return `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="2.5" fill="#6868a0" stroke="#4f4f84" stroke-width="1.2"/>`;
  }).join('');

  const groupBoxes = Array.from({ length: fullGroups }, (_, g) => {
    const start = rowStart + g * base * (size + gap);
    const w = base * size + (base - 1) * gap;
    return `
      <rect x="${start - 5}" y="${y - 5}" width="${w + 10}" height="${size + 10}" rx="6" fill="none" stroke="#f06529" stroke-width="2" stroke-dasharray="6 4"/>
    `;
  }).join('');

  return `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" style="max-width:min(1100px,98vw);max-height:320px">
    <text x="${width / 2}" y="19" text-anchor="middle" font-size="19" font-weight="700" fill="#6868a0">Group into ${base}s</text>
    ${units}
    ${groupBoxes}
  </svg>`;
}

function scaffoldedScatterSVG(total, base, title = '') {
  const size = 42;
  const gap = 10;
  const cols = total <= 12 ? 6 : 7;
  const rows = Math.max(1, Math.ceil(total / cols));
  const pad = 16;
  const top = title ? 28 : 0;
  const rawWidth = pad * 2 + cols * (size + gap) - gap;
  const width = Math.max(720, rawWidth);
  const height = pad * 2 + top + rows * (size + gap) - gap;
  const y0 = pad + top;
  const xOffset = (width - rawWidth) / 2;

  const groupedCount = Math.floor(total / base) * base;
  const groupPalette = ['rgba(240,101,41,0.28)', 'rgba(245,158,11,0.25)', 'rgba(251,146,60,0.25)', 'rgba(253,186,116,0.24)'];

  const blocks = Array.from({ length: total }, (_, i) => {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const jitterX = (((i * 17) % 7) - 3) * 0.55;
    const jitterY = (((i * 23) % 7) - 3) * 0.55;
    const x = xOffset + pad + col * (size + gap) + jitterX;
    const y = y0 + row * (size + gap) + jitterY;
    const inGroup = i < groupedCount;
    const groupIdx = Math.floor(i / base);
    const fill = inGroup ? groupPalette[groupIdx % groupPalette.length] : '#6868a0';
    const stroke = inGroup ? '#f06529' : '#4f4f84';
    return `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${size}" height="${size}" rx="2.5" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>`;
  }).join('');

  return `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" style="max-width:min(1120px,98vw);max-height:520px">
    ${title ? `<text x="${width / 2}" y="20" text-anchor="middle" font-size="26" font-weight="700" fill="#6868a0">${title}</text>` : ''}
    ${blocks}
  </svg>`;
}

function tenRowsSVG(total) {
  const size = 58;
  const gap = 10;
  const cols = 10;
  const rows = 5;
  const pad = 20;
  const width = pad * 2 + cols * (size + gap) - gap;
  const height = pad * 2 + rows * (size + gap) - gap;

  const cells = Array.from({ length: rows * cols }, (_, i) => {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const x = pad + col * (size + gap);
    const y = pad + row * (size + gap);
    const filled = i < total;
    return `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="2.5" fill="${filled ? '#6868a0' : 'rgba(104,104,160,0.08)'}" stroke="${filled ? '#4f4f84' : '#2a2a50'}" stroke-width="1.2"/>`;
  }).join('');

  return `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" style="max-width:min(1100px,99vw);max-height:320px">
    ${cells}
  </svg>`;
}

// ═══════════════════════════════════════════════════════════════════════════
// GENERATORS
// ═══════════════════════════════════════════════════════════════════════════

const base4ExponentIntro = {
  id: 'base4-exponent-intro',
  operation: 'Bigger Numbers',
  name: '4 to What Power?',
  inputMode: 'numeric',
  count: 14,
  ordered: true,
  thresholds: [4500, 7000, 11000, 17000],
  pool() {
    const powers = [1, 2, 3, 4, 5, 6, 0, 1, 2, 3, 4, 5, 6, 0];
    return powers.map(pwr => ({
      question: '4^?',
      prompt: 'How many layers of grouping?',
      answer: pwr,
      html: powerExponentPromptSVG(pwr),
    }));
  },
  generate() { return randItem(this.pool()); },
};

const base4PlaceValueWrite = {
  id: 'base4-place-value-write',
  operation: 'Bigger Numbers',
  name: 'Write Place Values (4s)',
  inputMode: 'numeric',
  count: 10,
  thresholds: [5000, 8000, 13000, 20000],
  generate() {
    const digits = [randInt(1, 3), randInt(0, 3), randInt(0, 3)];
    return {
      question: `${digits.join('')} (base 4)`,
      prompt: 'Count each card and type the number.',
      answer: Number(digits.join('')),
      subscript: 4,
      multiInput: [placeInputIcon(4, 2), placeInputIcon(4, 1), placeInputIcon(4, 0)],
      html: placeValueBoardSVG(4, digits),
    };
  },
};

const labeledBases = {
  id: 'labeled-bases',
  operation: 'Bigger Numbers',
  name: 'Labeled Bases',
  inputMode: 'numeric',
  count: 10,
  thresholds: [5000, 8000, 13000, 20000],
  generate() {
    const b = randInt(3, 9);
    const digits = [randInt(1, b - 1), randInt(0, b - 1)];
    return {
      question: `${digits.join('')} (base ${b})`,
      prompt: `Count the ${b}-groups and ones. Type the number.`,
      answer: Number(digits.join('')),
      subscript: b,
      multiInput: [placeInputIcon(b, 1), placeInputIcon(b, 0)],
      html: placeValueBoardSVG(b, digits),
    };
  },
};

const buildNumberBase4 = {
  id: 'build-number-base4',
  operation: 'Bigger Numbers',
  name: 'Build Number (4s)',
  inputMode: 'numeric',
  count: 10,
  thresholds: [5200, 8200, 12500, 19000],
  generate() {
    const digits = [randInt(1, 3), randInt(0, 3), randInt(0, 3)];
    return {
      question: `${digits.join('')} (base 4)`,
      prompt: 'Put the cards together and type the number.',
      answer: Number(digits.join('')),
      subscript: 4,
      html: placeValueBoardSVG(4, digits),
    };
  },
};

const buildNumberManyBases = {
  id: 'build-number-many-bases',
  operation: 'Bigger Numbers',
  name: 'Build Number (Many Bases)',
  inputMode: 'numeric',
  count: 10,
  thresholds: [6200, 9200, 14000, 21000],
  generate() {
    const b = randInt(2, 9);
    const places = randInt(2, 3);
    const digits = Array.from({ length: places }, (_, i) => randInt(i === 0 ? 1 : 0, b - 1));
    return {
      question: `${digits.join('')} (base ${b})`,
      prompt: `Put these base-${b} cards together. Type the number.`,
      answer: Number(digits.join('')),
      subscript: b,
      html: placeValueBoardSVG(b, digits),
    };
  },
};

const base10Count50 = {
  id: 'base10-count-50',
  operation: 'Bigger Numbers',
  name: 'Base 10 to 50',
  inputMode: 'numeric',
  count: 10,
  ordered: true,
  thresholds: [4200, 6500, 9800, 14500],
  generate() {
    const total = randInt(0, 50);
    return {
      question: `${total} blocks`,
      prompt: 'How many blocks are there?',
      answer: total,
      subscript: 10,
      html: tenRowsSVG(total),
    };
  },
};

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
  base4ExponentIntro,
  base4PlaceValueWrite,
  labeledBases,
  buildNumberBase4,
  buildNumberManyBases,
  base10Count50,
];

export const operations = [...new Set(generators.map(g => g.operation))];
export const categories = [
  { name: 'Counting',         ops: ['Counting'] },
  { name: 'Grouping',         ops: ['Grouping'] },
  { name: 'Bigger Numbers',   ops: ['Bigger Numbers'] },
];
export const archiveCategories = [];
export function getGenerator(id) { return generators.find(g => g.id === id) ?? null; }
