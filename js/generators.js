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

function drawUnitRow(count, x, y, size, gap, fill, stroke) {
  return Array.from({ length: count }, (_, i) => {
    const px = x + i * (size + gap);
    return `<rect x="${px}" y="${y}" width="${size}" height="${size}" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>`;
  }).join('');
}

function combineCountingSVG(a, b) {
  const size = 46;
  const gap = 8;
  const pad = 20;
  const midGap = 120;
  const wA = a * size + (a - 1) * gap;
  const wB = b * size + (b - 1) * gap;
  const totalW = wA + midGap + wB;
  const width = Math.max(820, totalW + pad * 2);
  const height = 190;
  const y = 78;
  const startX = (width - totalW) / 2;
  const xA = startX;
  const xB = startX + wA + midGap;
  const plusX = startX + wA + midGap / 2;

  return `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" style="max-width:min(1220px,98vw);max-height:280px">
    <rect x="${startX - 12}" y="${y - 12}" width="${totalW + 24}" height="${size + 24}" rx="12" fill="none" stroke="#2a2a50" stroke-width="1.4"/>
    ${drawUnitRow(a, xA, y, size, gap, 'rgba(240,101,41,0.26)', '#f06529')}
    <text x="${plusX}" y="${y + size / 2 + 5}" text-anchor="middle" font-size="62" font-weight="700" fill="#6868a0">+</text>
    ${drawUnitRow(b, xB, y, size, gap, '#6868a0', '#4f4f84')}
  </svg>`;
}

function makeATenSVG(a, b) {
  const total = a + b;
  const size = 46;
  const gap = 8;
  const pad = 20;
  const rowW = total * size + (total - 1) * gap + 28;
  const width = Math.max(980, rowW + pad * 2 + 20);
  const height = 250;
  const y = 150;
  const startX = Math.floor((width - rowW) / 2);
  const groupW = 10 * size + 9 * gap;
  const leftovers = total - 10;
  const tenCardX = startX + groupW + 72;
  const tenCardY = 44;
  const tenCell = 15;
  const tenGap = 4;
  const tenGridW = 5 * tenCell + 4 * tenGap;
  const tenGridH = 2 * tenCell + tenGap;
  const tenGridX = tenCardX + (152 - tenGridW) / 2;
  const tenGridY = tenCardY + 34;

  const blocks = Array.from({ length: total }, (_, i) => {
    const x = startX + i * (size + gap);
    const fill = i < a ? 'rgba(240,101,41,0.28)' : '#6868a0';
    const stroke = i < a ? '#f06529' : '#4f4f84';
    return `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>`;
  }).join('');

  const tenCells = Array.from({ length: 10 }, (_, i) => {
    const col = i % 5;
    const row = Math.floor(i / 5);
    const x = tenGridX + col * (tenCell + tenGap);
    const y = tenGridY + row * (tenCell + tenGap);
    return `<rect x="${x}" y="${y}" width="${tenCell}" height="${tenCell}" rx="2.5" fill="#6868a0" stroke="#4f4f84" stroke-width="1.1"/>`;
  }).join('');

  return `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" style="max-width:min(1280px,98vw);max-height:340px">
    <text x="${startX + groupW / 2}" y="26" text-anchor="middle" font-size="24" font-weight="700" fill="#f06529">Trade these 10 ones</text>
    <rect x="${startX - 7}" y="${y - 7}" width="${groupW + 14}" height="${size + 14}" rx="10" fill="none" stroke="#f06529" stroke-width="2.2" stroke-dasharray="8 5"/>

    <path d="M ${startX + groupW - 8} ${y - 22} Q ${tenCardX - 18} ${y - 38} ${tenCardX + 8} ${tenCardY + 74}" fill="none" stroke="#f06529" stroke-width="2.2" stroke-linecap="round"/>
    <rect x="${tenCardX}" y="${tenCardY}" width="152" height="92" rx="12" fill="rgba(240,101,41,0.13)" stroke="#f06529" stroke-width="1.8"/>
    <text x="${tenCardX + 76}" y="${tenCardY + 23}" text-anchor="middle" font-size="22" font-weight="800" fill="#f06529">1 ten</text>
    ${tenCells}

    ${leftovers > 0 ? `<text x="${startX + groupW + 24 + (leftovers * (size + gap) - gap) / 2}" y="136" text-anchor="middle" font-size="20" font-weight="700" fill="#6868a0">${leftovers} ones left</text>` : ''}
    ${blocks}
  </svg>`;
}

function columnAddGuideSVG(a, b, showCarryHint = true) {
  const onesA = a % 10;
  const onesB = b % 10;
  const tensA = Math.floor(a / 10);
  const tensB = Math.floor(b / 10);
  const carry = Math.floor((onesA + onesB) / 10);
  const width = 640;
  const height = 330;
  const tensX = 272;
  const onesX = 372;
  const yHead = 44;
  const yCarry = 92;
  const yTop = 152;
  const yBottom = 204;
  const yLine = 220;

  return `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" style="max-width:min(940px,96vw);max-height:430px">
    <text x="${tensX}" y="${yHead}" text-anchor="middle" font-size="28" font-weight="700" fill="#6868a0">10s</text>
    <text x="${onesX}" y="${yHead}" text-anchor="middle" font-size="28" font-weight="700" fill="#6868a0">1s</text>

    ${showCarryHint && carry > 0 ? `<circle cx="${tensX}" cy="${yCarry - 10}" r="16" fill="rgba(240,101,41,0.16)" stroke="#f06529" stroke-width="1.8"/>
    <text x="${tensX}" y="${yCarry - 4}" text-anchor="middle" font-size="24" font-weight="800" fill="#f06529">${carry}</text>
    <path d="M ${onesX - 10} ${yTop - 16} Q ${onesX - 48} ${yCarry - 42} ${tensX + 18} ${yCarry - 12}" fill="none" stroke="#f06529" stroke-width="2.2" stroke-linecap="round"/>` : ''}

    <text x="${tensX}" y="${yTop}" text-anchor="middle" font-size="54" font-weight="800" fill="#ededff">${tensA}</text>
    <text x="${onesX}" y="${yTop}" text-anchor="middle" font-size="54" font-weight="800" fill="#ededff">${onesA}</text>

    <text x="${tensX - 76}" y="${yBottom}" text-anchor="middle" font-size="58" font-weight="700" fill="#6868a0">+</text>
    <text x="${tensX}" y="${yBottom}" text-anchor="middle" font-size="54" font-weight="800" fill="#ededff">${tensB}</text>
    <text x="${onesX}" y="${yBottom}" text-anchor="middle" font-size="54" font-weight="800" fill="#ededff">${onesB}</text>

    <line x1="${tensX - 48}" y1="${yLine}" x2="${onesX + 48}" y2="${yLine}" stroke="#6868a0" stroke-width="4" stroke-linecap="round"/>
  </svg>`;
}

function hasAnyCarry(a, b) {
  let x = a;
  let y = b;
  let carry = 0;
  while (x > 0 || y > 0) {
    const sum = (x % 10) + (y % 10) + carry;
    if (sum >= 10) return true;
    carry = sum >= 10 ? 1 : 0;
    x = Math.floor(x / 10);
    y = Math.floor(y / 10);
  }
  return false;
}

function pickCarryIntroPair() {
  for (let i = 0; i < 300; i++) {
    const a = randInt(14, 88);
    const b = randInt(13, 88);
    const onesCarry = (a % 10) + (b % 10) >= 10;
    const tensNoCarryOut = Math.floor(a / 10) + Math.floor(b / 10) + 1 <= 9;
    if (onesCarry && tensNoCarryOut) return [a, b];
  }
  return [47, 35];
}

function pickNoCarryPair() {
  for (let i = 0; i < 300; i++) {
    const a = randInt(14, 88);
    const b = randInt(12, 88);
    const onesNoCarry = (a % 10) + (b % 10) < 10;
    const tensNoCarry = Math.floor(a / 10) + Math.floor(b / 10) <= 9;
    if (onesNoCarry && tensNoCarry) return [a, b];
  }
  return [32, 47];
}

// ═══════════════════════════════════════════════════════════════════════════
// GENERATORS
// ═══════════════════════════════════════════════════════════════════════════

const additionCombineIntro = {
  id: 'addition-combine-intro',
  operation: 'Addition',
  name: 'Combine Counting',
  inputMode: 'numeric',
  count: 10,
  ordered: true,
  thresholds: [5000, 8300, 12900, 19500],
  pool() {
    const pairs = [
      [2, 2], [3, 2], [4, 2], [3, 3], [4, 3],
      [5, 3], [5, 4], [6, 4], [7, 4], [8, 4],
    ];
    return pairs.map(([a, b]) => ({
      question: `${a} + ${b}`,
      prompt: 'Count both groups. How many altogether?',
      answer: a + b,
      html: combineCountingSVG(a, b),
    }));
  },
  generate() { return randItem(this.pool()); },
};

const additionNoCarry = {
  id: 'addition-no-carry',
  operation: 'Addition',
  name: 'Add Without Carrying',
  inputMode: 'numeric',
  count: 10,
  thresholds: [2400, 4000, 6500, 9800],
  generate() {
    const [a, b] = pickNoCarryPair();

    return {
      question: `${a} + ${b}`,
      prompt: 'Line up 10s and 1s. Add each column.',
      answer: a + b,
      multiInput: [placeInputIcon(10, 1), placeInputIcon(10, 0)],
      html: columnAddGuideSVG(a, b, false),
    };
  },
};

const additionMakeATen = {
  id: 'addition-make-a-ten',
  operation: 'Addition',
  name: 'Make A Ten (Carry)',
  inputMode: 'numeric',
  count: 10,
  thresholds: [3600, 6100, 9400, 14200],
  generate() {
    let a = 0;
    let b = 0;
    do {
      a = randInt(2, 9);
      b = randInt(2, 9);
    } while (a + b < 10);

    return {
      question: `${a} + ${b}`,
      prompt: 'Make a group of 10, then add the rest.',
      answer: a + b,
      html: makeATenSVG(a, b),
    };
  },
};

const additionColumnCarryIntro = {
  id: 'addition-column-carry-intro',
  operation: 'Addition',
  name: 'Column Carry Intro',
  inputMode: 'numeric',
  count: 10,
  ordered: true,
  thresholds: [5200, 8400, 12600, 18800],
  pool() {
    const problems = [];
    const seen = new Set();
    while (problems.length < 10) {
      const [a, b] = pickCarryIntroPair();
      const key = `${a}+${b}`;
      if (seen.has(key)) continue;
      seen.add(key);

      const scaffolded = problems.length < 6;
      problems.push({
        question: `${a} + ${b}`,
        prompt: scaffolded
          ? 'Fill the 10s box, then the 1s box.'
          : 'Now solve it and type the whole answer.',
        answer: a + b,
        multiInput: scaffolded ? [placeInputIcon(10, 1), placeInputIcon(10, 0)] : undefined,
        html: columnAddGuideSVG(a, b, true),
      });
    }
    return problems;
  },
  generate() { return randItem(this.pool()); },
};

function makeAdditionDigitPractice(id, name, digits, thresholds, carryChance) {
  const [min, max] = digitRange(digits);
  return {
    id,
    operation: 'Addition',
    name,
    inputMode: 'numeric',
    count: 10,
    thresholds,
    generate() {
      const wantsCarry = Math.random() < carryChance;
      for (let tries = 0; tries < 500; tries++) {
        const a = randInt(min, max);
        const b = randInt(min, max);
        if (hasAnyCarry(a, b) === wantsCarry) {
          return {
            question: `${a} + ${b}`,
            answer: a + b,
          };
        }
      }
      const a = randInt(min, max);
      const b = randInt(min, max);
      return { question: `${a} + ${b}`, answer: a + b };
    },
  };
}

const addition1d = makeAdditionDigitPractice(
  'addition-1d-plus-1d',
  '1 Digit + 1 Digit',
  1,
  [1400, 2300, 3600, 5600],
  0.25,
);

const addition2d = makeAdditionDigitPractice(
  'addition-2d-plus-2d',
  '2 Digit + 2 Digit',
  2,
  [2100, 3500, 5400, 8200],
  0.45,
);

const addition3d = makeAdditionDigitPractice(
  'addition-3d-plus-3d',
  '3 Digit + 3 Digit',
  3,
  [2700, 4400, 6800, 10200],
  0.65,
);

const addition4d = makeAdditionDigitPractice(
  'addition-4d-plus-4d',
  '4 Digit + 4 Digit',
  4,
  [3200, 5200, 8100, 12000],
  0.8,
);

const base4ExponentIntro = {
  id: 'base4-exponent-intro',
  operation: 'Bigger Numbers',
  name: '4 to What Power?',
  inputMode: 'numeric',
  count: 14,
  ordered: true,
  thresholds: [3600, 6300, 10500, 17000],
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
  thresholds: [4000, 7200, 12400, 20000],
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
  thresholds: [4000, 7200, 12400, 20000],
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
  thresholds: [4200, 7400, 11900, 19000],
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
  thresholds: [5000, 8300, 13400, 21000],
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
  thresholds: [3400, 5900, 9400, 14500],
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
  id: 'count-blocks-intro', operation: 'Counting', name: 'Blocks Intro', inputMode: 'numeric', count: 10, ordered: true, thresholds: [2500, 4500, 7600, 12000],
  pool() { return Array.from({length:10}, (_, n) => ({ question: `${n} blocks`, prompt: 'How many blocks?', answer: n, html: labeledBlocksSVG(n) })); },
  generate() { const n = randInt(0,9); return { question: `${n} blocks`, prompt: 'How many blocks?', answer: n, html: labeledBlocksSVG(n) }; }
};

const countBlocks09 = {
  id: 'count-blocks-09', operation: 'Counting', name: 'Blocks 0–9', inputMode: 'numeric', count: 10, thresholds: [1600, 2700, 4300, 7000],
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

const groupsIntro = { id: 'groups-intro', operation: 'Grouping', name: 'Groups Intro', inputMode: 'numeric', count: 10, thresholds: [2500, 4500, 7600, 12000], pool() { return groupingPool('groups', true); }, generate() { return randItem(this.pool()); } };
const groupsCount = { id: 'groups-count', operation: 'Grouping', name: 'Count the Groups', inputMode: 'numeric', count: 10, thresholds: [2000, 3600, 5700, 9000], pool() { return groupingPool('groups', false); }, generate() { return randItem(this.pool()); } };
const groupsRemainderIntro = { id: 'groups-remainder-intro', operation: 'Grouping', name: 'Left Over Intro', inputMode: 'numeric', count: 10, thresholds: [2500, 4500, 7600, 12000], pool() { return groupingPool('remainder', false, true); }, generate() { return randItem(this.pool()); } };
const groupsRemainder = { id: 'groups-remainder', operation: 'Grouping', name: 'Left Over', inputMode: 'numeric', count: 10, thresholds: [2000, 3600, 5700, 9000], pool() { return groupingPool('remainder', false); }, generate() { return randItem(this.pool()); } };

const ungroupedCount = { id: 'ungrouped-count', operation: 'Grouping', name: 'Group Them', inputMode: 'numeric', count: 10, thresholds: [3200, 5400, 8600, 14000], pool() { return groupingPool('groups', false); }, generate() { return randItem(this.pool()); } };
const ungroupedRemainder = { id: 'ungrouped-remainder', operation: 'Grouping', name: 'Find the Remainder', inputMode: 'numeric', count: 10, thresholds: [3200, 5400, 8600, 14000], pool() { return groupingPool('remainder', false); }, generate() { return randItem(this.pool()); } };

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
  additionCombineIntro,
  additionNoCarry,
  additionMakeATen,
  additionColumnCarryIntro,
  addition1d,
  addition2d,
  addition3d,
  addition4d,
];

export const operations = [...new Set(generators.map(g => g.operation))];
export const categories = [
  { name: 'Counting',         ops: ['Counting'] },
  { name: 'Grouping',         ops: ['Grouping'] },
  { name: 'Bigger Numbers',   ops: ['Bigger Numbers'] },
  { name: 'Addition',         ops: ['Addition'] },
];
export const archiveCategories = [];
export function getGenerator(id) { return generators.find(g => g.id === id) ?? null; }
