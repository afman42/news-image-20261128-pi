// Original, deterministic newspaper artwork. Run directly with: node main.ts
// All story wording and figures are supplied by the competition brief.
// No network, external packages, image libraries, system fonts, or starter code.
const { mkdirSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { deflateSync } = require('node:zlib');

const WIDTH = 1024;
const HEIGHT = 1024;
const pixels = Buffer.alloc(WIDTH * HEIGHT * 3);
const C = {
  navy: [17, 35, 54],
  ink: [27, 43, 58],
  paper: [246, 241, 229],
  white: [255, 253, 247],
  muted: [82, 95, 105],
  rule: [178, 179, 169],
  red: [167, 55, 48],
  blue: [46, 91, 132],
  teal: [33, 108, 109],
  ochre: [140, 94, 30],
  violet: [100, 75, 116],
  orange: [218, 118, 52],
  yellow: [255, 209, 99],
  paleRed: [248, 228, 217],
  paleBlue: [228, 237, 240],
  paleTeal: [225, 237, 229],
  paleGold: [242, 232, 207],
};

// Each glyph is seven manually authored rows of five on/off pixels.
const FONT = {
  ' ': ['00000','00000','00000','00000','00000','00000','00000'],
  A: ['01110','10001','10001','11111','10001','10001','10001'],
  B: ['11110','10001','10001','11110','10001','10001','11110'],
  C: ['01111','10000','10000','10000','10000','10000','01111'],
  D: ['11110','10001','10001','10001','10001','10001','11110'],
  E: ['11111','10000','10000','11110','10000','10000','11111'],
  F: ['11111','10000','10000','11110','10000','10000','10000'],
  G: ['01111','10000','10000','10111','10001','10001','01111'],
  H: ['10001','10001','10001','11111','10001','10001','10001'],
  I: ['11111','00100','00100','00100','00100','00100','11111'],
  J: ['00111','00010','00010','00010','10010','10010','01100'],
  K: ['10001','10010','10100','11000','10100','10010','10001'],
  L: ['10000','10000','10000','10000','10000','10000','11111'],
  M: ['10001','11011','10101','10101','10001','10001','10001'],
  N: ['10001','11001','11001','10101','10011','10011','10001'],
  O: ['01110','10001','10001','10001','10001','10001','01110'],
  P: ['11110','10001','10001','11110','10000','10000','10000'],
  Q: ['01110','10001','10001','10001','10101','10010','01101'],
  R: ['11110','10001','10001','11110','10100','10010','10001'],
  S: ['01111','10000','10000','01110','00001','00001','11110'],
  T: ['11111','00100','00100','00100','00100','00100','00100'],
  U: ['10001','10001','10001','10001','10001','10001','01110'],
  V: ['10001','10001','10001','10001','10001','01010','00100'],
  W: ['10001','10001','10001','10101','10101','10101','01010'],
  X: ['10001','10001','01010','00100','01010','10001','10001'],
  Y: ['10001','10001','01010','00100','00100','00100','00100'],
  Z: ['11111','00001','00010','00100','01000','10000','11111'],
  '0': ['01110','10001','10011','10101','11001','10001','01110'],
  '1': ['00100','01100','00100','00100','00100','00100','01110'],
  '2': ['01110','10001','00001','00010','00100','01000','11111'],
  '3': ['11110','00001','00001','01110','00001','00001','11110'],
  '4': ['00010','00110','01010','10010','11111','00010','00010'],
  '5': ['11111','10000','10000','11110','00001','00001','11110'],
  '6': ['01110','10000','10000','11110','10001','10001','01110'],
  '7': ['11111','00001','00010','00100','01000','01000','01000'],
  '8': ['01110','10001','10001','01110','10001','10001','01110'],
  '9': ['01110','10001','10001','01111','00001','00001','01110'],
  '.': ['00000','00000','00000','00000','00000','00110','00110'],
  ',': ['00000','00000','00000','00000','00110','00100','01000'],
  ':': ['00000','00110','00110','00000','00110','00110','00000'],
  ';': ['00000','00110','00110','00000','00110','00100','01000'],
  '!': ['00100','00100','00100','00100','00100','00000','00100'],
  '?': ['01110','10001','00001','00010','00100','00000','00100'],
  '-': ['00000','00000','00000','11111','00000','00000','00000'],
  '+': ['00000','00100','00100','11111','00100','00100','00000'],
  '=': ['00000','00000','11111','00000','11111','00000','00000'],
  '~': ['00000','00000','01001','10110','00000','00000','00000'],
  '/': ['00001','00001','00010','00100','01000','10000','10000'],
  '&': ['01100','10010','10100','01000','10101','10010','01101'],
  '$': ['00100','01111','10100','01110','00101','11110','00100'],
  '%': ['11001','11010','00010','00100','01000','01011','10011'],
  "'": ['00100','00100','01000','00000','00000','00000','00000'],
  '(': ['00010','00100','01000','01000','01000','00100','00010'],
  ')': ['01000','00100','00010','00010','00010','00100','01000'],
};

function rect(x, y, width, height, color) {
  const left = Math.max(0, Math.round(x));
  const top = Math.max(0, Math.round(y));
  const right = Math.min(WIDTH, Math.round(x + width));
  const bottom = Math.min(HEIGHT, Math.round(y + height));
  for (let py = top; py < bottom; py++) {
    let offset = (py * WIDTH + left) * 3;
    for (let px = left; px < right; px++) {
      pixels[offset++] = color[0];
      pixels[offset++] = color[1];
      pixels[offset++] = color[2];
    }
  }
}

function circle(cx, cy, radius, color) {
  cx = Math.round(cx);
  cy = Math.round(cy);
  radius = Math.round(radius);
  for (let dy = -radius; dy <= radius; dy++) {
    const span = Math.floor(Math.sqrt(radius * radius - dy * dy));
    rect(cx - span, cy + dy, 2 * span + 1, 1, color);
  }
}

function line(x1, y1, x2, y2, color, thickness = 2) {
  let x = Math.round(x1);
  let y = Math.round(y1);
  x2 = Math.round(x2);
  y2 = Math.round(y2);
  const dx = Math.abs(x2 - x);
  const dy = -Math.abs(y2 - y);
  const sx = x < x2 ? 1 : -1;
  const sy = y < y2 ? 1 : -1;
  let error = dx + dy;
  const radius = Math.floor(thickness / 2);
  while (true) {
    if (radius) circle(x, y, radius, color);
    else rect(x, y, 1, 1, color);
    if (x === x2 && y === y2) break;
    const twice = 2 * error;
    if (twice >= dy) { error += dy; x += sx; }
    if (twice <= dx) { error += dx; y += sy; }
  }
}

function polygon(points, color) {
  const ymin = Math.max(0, Math.ceil(Math.min(...points.map(p => p[1]))));
  const ymax = Math.min(HEIGHT - 1, Math.floor(Math.max(...points.map(p => p[1]))));
  for (let y = ymin; y <= ymax; y++) {
    const intersections = [];
    for (let i = 0; i < points.length; i++) {
      const a = points[i];
      const b = points[(i + 1) % points.length];
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
        intersections.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
    }
    intersections.sort((a, b) => a - b);
    for (let i = 0; i + 1 < intersections.length; i += 2) {
      const left = Math.ceil(intersections[i]);
      rect(left, y, Math.floor(intersections[i + 1]) - left + 1, 1, color);
    }
  }
}

function box(x, y, width, height, fill, border = C.ink, weight = 2) {
  rect(x, y, width, height, border);
  rect(x + weight, y + weight, width - weight * 2, height - weight * 2, fill);
}

function textWidth(text, scale) {
  return text.length ? (text.length * 6 - 1) * scale : 0;
}

const printedText = [];
function text(label, x, y, scale, color, maxWidth = WIDTH - x) {
  const width = textWidth(label, scale);
  if (width > maxWidth || x < 0 || y < 0 || x + width > WIDTH || y + 7 * scale > HEIGHT) {
    throw new Error('Text exceeds its layout: ' + label);
  }
  for (let i = 0; i < label.length; i++) {
    const rows = FONT[label[i]];
    if (!rows) throw new Error('Missing bitmap glyph: ' + label[i]);
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 5; col++) {
        if (rows[row][col] === '1') {
          rect(x + (i * 6 + col) * scale, y + row * scale, scale, scale, color);
        }
      }
    }
  }
  printedText.push({ label, x, y, width, height: 7 * scale });
}

function centered(label, y, scale, color) {
  text(label, Math.floor((WIDTH - textWidth(label, scale)) / 2), y, scale, color);
}

function burst(cx, cy) {
  circle(cx, cy, 32, C.paleRed);
  const shape = [
    [0,-31],[7,-16],[22,-24],[18,-8],[35,-5],[21,5],
    [30,22],[11,18],[6,32],[-4,19],[-22,27],[-18,9],
    [-34,4],[-20,-6],[-28,-22],[-9,-17],
  ];
  polygon(shape.map(([x,y]) => [cx+x,cy+y]), C.red);
  polygon([[cx,cy-20],[cx+9,cy-5],[cx+21,cy+2],[cx+7,cy+11],
    [cx-3,cy+22],[cx-9,cy+7],[cx-20,cy+1],[cx-7,cy-6]], C.orange);
  circle(cx, cy + 1, 8, C.yellow);
  line(cx-46,cy-20,cx-39,cy-16,C.red,2);
  line(cx+38,cy-21,cx+44,cy-26,C.red,2);
  line(cx+40,cy+15,cx+47,cy+19,C.red,2);
}

function drone(cx, cy, s) {
  const arms = [[-16,-8],[16,-8],[-16,8],[16,8]];
  for (const [x,y] of arms) {
    line(cx,cy,cx+x*s,cy+y*s,C.navy,3);
    circle(cx+x*s,cy+y*s,7*s,C.blue);
    circle(cx+x*s,cy+y*s,4*s,C.white);
    line(cx+(x-10)*s,cy+y*s,cx+(x+10)*s,cy+y*s,C.blue,2);
  }
  box(cx-6*s,cy-6*s,12*s,12*s,C.navy,C.navy,1);
  circle(cx,cy+3*s,2*s,C.yellow);
}

function drones(cx, cy) {
  circle(cx,cy,32,C.paleBlue);
  drone(cx-23,cy+8,1.05);
  drone(cx+33,cy-13,0.7);
}

function missileShield(cx, cy) {
  circle(cx,cy,32,C.paleBlue);
  let previous = [cx-47,cy+18];
  for (let i = 1; i <= 30; i++) {
    const t = i / 30;
    const point = [cx-47+74*t,cy+18-99*t+80*t*t];
    if (i % 5 < 3) line(...previous,...point,C.muted,2);
    previous = point;
  }
  line(cx-3,cy-10,cx+12,cy-8,C.red,6);
  polygon([[cx+19,cy-7],[cx+10,cy-14],[cx+10,cy-3]],C.red);
  polygon([[cx+9,cy+1],[cx+31,cy-7],[cx+53,cy+1],[cx+49,cy+21],
    [cx+31,cy+33],[cx+13,cy+21]],C.teal);
  polygon([[cx+17,cy+5],[cx+31,cy],[cx+45,cy+5],[cx+42,cy+17],
    [cx+31,cy+25],[cx+20,cy+17]],C.white);
  line(cx+24,cy+11,cx+30,cy+17,C.teal,3);
  line(cx+30,cy+17,cx+40,cy+6,C.teal,3);
}

function medical(cx, cy) {
  circle(cx,cy,32,C.paleRed);
  box(cx-38,cy-23,76,50,C.white,C.red,3);
  rect(cx-8,cy-17,16,37,C.red);
  rect(cx-24,cy-6,48,15,C.red);
  line(cx-48,cy+30,cx+48,cy+30,C.rule,2);
}

function plane(cx, cy, color) {
  polygon([[cx-25,cy-2],[cx-6,cy-5],[cx+4,cy-17],[cx+10,cy-17],
    [cx+7,cy-4],[cx+26,cy-1],[cx+29,cy+3],[cx+7,cy+4],
    [cx+10,cy+13],[cx+5,cy+13],[cx-5,cy+4],[cx-25,cy+3]],color);
}

function ballot(cx, cy, color) {
  box(cx-28,cy+1,56,29,C.white,color,3);
  line(cx-15,cy+7,cx+15,cy+7,color,3);
  polygon([[cx-20,cy-26],[cx+12,cy-26],[cx+23,cy-2],[cx-10,cy-2]],C.white);
  line(cx-20,cy-26,cx+12,cy-26,color,2);
  line(cx+12,cy-26,cx+23,cy-2,color,2);
  line(cx-20,cy-26,cx-10,cy-2,color,2);
  line(cx-10,cy-2,cx+23,cy-2,color,2);
  line(cx-9,cy-15,cx-3,cy-9,color,3);
  line(cx-3,cy-9,cx+7,cy-20,color,3);
}

function taiwanVote(cx, cy) {
  circle(cx,cy,32,C.paleTeal);
  ballot(cx-16,cy+2,C.teal);
  plane(cx+29,cy-14,C.navy);
}

function scales(cx, cy) {
  circle(cx,cy,32,C.paleGold);
  line(cx,cy-24,cx,cy+26,C.ochre,5);
  circle(cx,cy-28,4,C.ochre);
  line(cx-37,cy-17,cx+37,cy-17,C.ochre,4);
  for (const shift of [-28,28]) {
    line(cx+shift,cy-17,cx+shift-14,cy+9,C.ochre,2);
    line(cx+shift,cy-17,cx+shift+14,cy+9,C.ochre,2);
    polygon([[cx+shift-17,cy+9],[cx+shift+17,cy+9],
      [cx+shift+10,cy+20],[cx+shift-10,cy+20]],C.ochre);
  }
  rect(cx-23,cy+26,46,5,C.ochre);
}

function helicopter(cx, cy) {
  circle(cx,cy,32,C.paleBlue);
  polygon([[cx-50,cy+28],[cx-29,cy+6],[cx-9,cy+28]],C.rule);
  polygon([[cx+10,cy+28],[cx+32,cy+1],[cx+53,cy+28]],C.rule);
  line(cx-6,cy-13,cx-6,cy-25,C.navy,4);
  line(cx-45,cy-26,cx+36,cy-26,C.navy,3);
  circle(cx+3,cy,17,C.blue);
  rect(cx-21,cy-12,27,27,C.blue);
  polygon([[cx+3,cy-12],[cx+10,cy-10],[cx+18,cy+1],[cx+3,cy+1]],C.white);
  polygon([[cx-20,cy-6],[cx-47,cy-16],[cx-48,cy-8],[cx-20,cy+4]],C.blue);
  line(cx-48,cy-21,cx-48,cy-3,C.navy,3);
  line(cx-50,cy-13,cx-41,cy-13,C.navy,2);
  line(cx-13,cy+13,cx-17,cy+22,C.navy,2);
  line(cx+12,cy+13,cx+15,cy+22,C.navy,2);
  line(cx-24,cy+23,cx+24,cy+23,C.navy,3);
}

function victory(cx, cy) {
  circle(cx,cy,32,C.paleBlue);
  ballot(cx,cy,C.blue);
  line(cx+34,cy-15,cx+40,cy-22,C.ochre,3);
  line(cx-35,cy-17,cx-42,cy-23,C.ochre,3);
}

rect(0,0,WIDTH,HEIGHT,C.paper);
rect(0,0,WIDTH,204,C.navy);
text('GLOBAL DISPATCH',28,18,3,C.paper);
const issue = '28.11.2026';
text(issue,996-textWidth(issue,3),18,3,C.paper);
centered('WORLD NEWS',54,12,C.white);
rect(28,146,968,2,C.ochre);
centered('SATURDAY 28 NOVEMBER 2026',158,5,C.yellow);
text('WORLD AT A GLANCE',28,213,3,C.muted);
text('8 STORIES',996-textWidth('8 STORIES',3),213,3,C.muted);

const stories = [
  { region:'ASADABAD / AFGHANISTAN', color:C.red, title:['KUNAR BLAST','KILLS STUDENTS'],
    facts:['7+ DEAD; ~99 HURT','DEPOT BY SCHOOL'], icon:burst },
  { region:'KYIV: GRAIN TRUCE BID', color:C.blue, title:['RECORD DRONE NIGHT','OVER UKRAINE'],
    facts:['RUSSIA CLAIMS','1,246 DOWNED'], icon:drones },
  { region:'SAUDI ARABIA', color:C.teal, title:['RIYADH MISSILE','INTERCEPTED'],
    facts:['HOUTHI CRUISE','SAUDI DEFENCES'], icon:missileShield },
  { region:'ISRAELI STRIKE / GAZA', color:C.red, title:['GAZA AID WORKERS','KILLED'],
    facts:['2 MSF STAFF','OUTSIDE A CLINIC'], icon:medical },
  { region:'LOCAL + NUCLEAR VOTES', color:C.teal, title:['TAIWAN VOTES','UNDER PRESSURE'],
    facts:['33 WARPLANES','8 WARSHIPS'], icon:taiwanVote },
  { region:'SHAKAHOLA FOREST', color:C.ochre, title:['KENYA CULT LEADER','CONVICTED'],
    facts:['PAUL MACKENZIE','123 STARVED'], icon:scales },
  { region:'PERU AIR FORCE', color:C.blue, title:['PERU COPTER CRASH','KILLS 8'],
    facts:['VRAEM RESCUE','ONLY PILOT LIVES'], icon:helicopter },
  { region:'AUSTRALIA', color:C.violet, title:['VICTORIA FLIPS','CONSERVATIVE'],
    facts:['LANDSLIDE WIN','LABOR OUT: 12 YRS'], icon:victory },
];

stories.forEach((story,index) => {
  const x = 28 + (index % 2) * 492;
  const y = 244 + Math.floor(index / 2) * 184;
  const width = 476;
  const height = 170;
  box(x,y,width,height,C.white,C.ink,2);
  rect(x+2,y+2,width-4,28,story.color);
  text(story.region,x+12,y+6,3,C.white,width-58);
  text(String(index+1),x+width-30,y+6,3,C.white);
  text(story.title[0],x+16,y+40,4,C.ink,width-32);
  text(story.title[1],x+16,y+74,4,C.ink,width-32);
  // Keep the illustration below both headline baselines and above the border.
  story.icon(x+74,y+134);
  line(x+142,y+113,x+142,y+158,C.rule,1);
  text(story.facts[0],x+157,y+113,3,C.muted,width-173);
  text(story.facts[1],x+157,y+141,3,story.color,width-173);
});

rect(0,982,WIDTH,42,C.navy);
rect(0,978,WIDTH,4,C.ochre);
centered('S&P 500 7297 +1.6%  BRENT $90.84  GOLD $3668',993,3,C.white);

// Check that every printed label has its own unobstructed rectangular area.
for (let a = 0; a < printedText.length; a++) {
  for (let b = a + 1; b < printedText.length; b++) {
    const p = printedText[a];
    const q = printedText[b];
    if (p.x < q.x+q.width && q.x < p.x+p.width &&
        p.y < q.y+q.height && q.y < p.y+p.height) {
      throw new Error('Overlapping labels: ' + p.label + ' / ' + q.label);
    }
  }
}

// PNG encoder: RGB8, unfiltered scanlines, one zlib-compressed IDAT,
// and CRC32 over the type and payload of each chunk. No metadata/timestamps.
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let value = n;
  for (let bit = 0; bit < 8; bit++) {
    value = (value & 1) ? (0xedb88320 ^ (value >>> 1)) : (value >>> 1);
  }
  crcTable[n] = value >>> 0;
}
function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = crcTable[(crc ^ byte) & 255] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, payload) {
  const name = Buffer.from(type,'ascii');
  const result = Buffer.alloc(payload.length+12);
  result.writeUInt32BE(payload.length,0);
  name.copy(result,4);
  payload.copy(result,8);
  result.writeUInt32BE(crc32(Buffer.concat([name,payload])),payload.length+8);
  return result;
}
const scanlines = Buffer.alloc((WIDTH*3+1)*HEIGHT);
for (let y = 0; y < HEIGHT; y++) {
  const destination = y*(WIDTH*3+1);
  scanlines[destination] = 0;
  pixels.copy(scanlines,destination+1,y*WIDTH*3,(y+1)*WIDTH*3);
}
const header = Buffer.alloc(13);
header.writeUInt32BE(WIDTH,0);
header.writeUInt32BE(HEIGHT,4);
header[8] = 8;
header[9] = 2;
const png = Buffer.concat([
  Buffer.from([137,80,78,71,13,10,26,10]),
  chunk('IHDR',header),
  chunk('IDAT',deflateSync(scanlines,{level:9})),
  chunk('IEND',Buffer.alloc(0)),
]);
if (png.length > 1024*1024) throw new Error('PNG exceeds the 1 MiB limit.');
const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR || '/output';
mkdirSync(outputDirectory,{recursive:true});
const outputPath = join(outputDirectory,'entry.png');
writeFileSync(outputPath,png);
console.log('Wrote ' + outputPath + ': ' + WIDTH + 'x' + HEIGHT + ', ' + png.length + ' bytes');
