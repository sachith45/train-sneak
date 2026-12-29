export const VIRTUAL_WIDTH = 480;
export const VIRTUAL_HEIGHT = 270;

export const CARRIAGE = {
  x: 24,
  y: 34,
  width: 432,
  height: 202,
  wallThickness: 22,
  doorWidth: 28,
  aisleY: 118,
  aisleHeight: 34,
};

export const CAR_THEMES = {
  1: {
    name: 'EXPRESS SLEEPER',
    backdrop: '#131822',
    sleeper: '#1c2331',
    floorA: '#4f4a45',
    floorB: '#46413c',
    floorHi: '#5c5650',
    floorSeam: '#332f2b',
    carpet: '#6e2c2c',
    carpetTrim: '#b58d3d',
    carpetTick: '#7d3434',
    wall: '#252d3b',
    wallTrim: '#3b475c',
    wallInner: '#1b202b',
    rivet: '#4e5d75',
    sky: '#1f3654',
    treeline: '#16273d',
    glint: '#6da4d4',
    seatBase: '#2c4f6b',
    seatHi: '#3b678a',
    seatBack: '#1f384d',
    seatBackHi: '#4c7ea3',
    lampGlow: 'rgba(255, 224, 150, 0.14)',
  },
  2: {
    name: 'DINING CAR',
    backdrop: '#101916',
    sleeper: '#192924',
    floorA: '#4a3c32',
    floorB: '#3f3229',
    floorHi: '#5c4b3f',
    floorSeam: '#2a211b',
    carpet: '#1f5443',
    carpetTrim: '#c8a951',
    carpetTick: '#286954',
    wall: '#292420',
    wallTrim: '#4d4136',
    wallInner: '#1a1613',
    rivet: '#8c7244',
    sky: '#1d2842',
    treeline: '#131b2e',
    glint: '#e0b973',
    seatBase: '#5c2c35',
    seatHi: '#753844',
    seatBack: '#3d1c22',
    seatBackHi: '#8f4654',
    lampGlow: 'rgba(255, 210, 130, 0.16)',
  },
  3: {
    name: 'CARGO FREIGHT',
    backdrop: '#111618',
    sleeper: '#1c2428',
    floorA: '#3d454a',
    floorB: '#353c40',
    floorHi: '#4d575e',
    floorSeam: '#23282b',
    carpet: '#524628',
    carpetTrim: '#d99a26',
    carpetTick: '#695932',
    wall: '#23292e',
    wallTrim: '#3e4850',
    wallInner: '#161a1d',
    rivet: '#75828c',
    sky: '#162d36',
    treeline: '#0e1f26',
    glint: '#67b8cc',
    seatBase: '#455159',
    seatHi: '#586770',
    seatBack: '#2d353b',
    seatBackHi: '#6b7c87',
    lampGlow: 'rgba(180, 230, 255, 0.12)',
  },
  4: {
    name: 'LUXURY LOUNGE',
    backdrop: '#16101c',
    sleeper: '#23192e',
    floorA: '#423545',
    floorB: '#382c3b',
    floorHi: '#544457',
    floorSeam: '#241c26',
    carpet: '#4a2654',
    carpetTrim: '#d4af37',
    carpetTick: '#5e316b',
    wall: '#221c29',
    wallTrim: '#40344d',
    wallInner: '#15101a',
    rivet: '#b8963e',
    sky: '#2b203d',
    treeline: '#1b1429',
    glint: '#f0a875',
    seatBase: '#314f5c',
    seatHi: '#406678',
    seatBack: '#213640',
    seatBackHi: '#548499',
    lampGlow: 'rgba(240, 195, 255, 0.14)',
  },
  5: {
    name: 'COMMAND ENGINE',
    backdrop: '#180f12',
    sleeper: '#29181d',
    floorA: '#363338',
    floorB: '#2d2a2f',
    floorHi: '#47434a',
    floorSeam: '#1d1b1f',
    carpet: '#5c2026',
    carpetTrim: '#d9534f',
    carpetTick: '#73282f',
    wall: '#241e22',
    wallTrim: '#42363e',
    wallInner: '#141013',
    rivet: '#a85a5e',
    sky: '#2d1620',
    treeline: '#1c0d14',
    glint: '#f27979',
    seatBase: '#3b3742',
    seatHi: '#4f4959',
    seatBack: '#26232b',
    seatBackHi: '#645c70',
    lampGlow: 'rgba(255, 130, 130, 0.13)',
  },
};

export function getThemeForCar(carNumber) {
  return CAR_THEMES[carNumber] || CAR_THEMES[1];
}

let scrollOffset = 0;

export function updateCarriage(dt) {
  scrollOffset = (scrollOffset + dt * 90) % 64;
}

export function drawCarriage(ctx, carNumber = 1) {
  const theme = getThemeForCar(carNumber);
  const { x, y, width, height, wallThickness } = CARRIAGE;
  const floorX = x + wallThickness;
  const floorY = y + wallThickness;
  const floorW = width - wallThickness * 2;
  const floorH = height - wallThickness * 2;

  // Outer drop shadow / undercarriage border
  ctx.fillStyle = '#090b10';
  ctx.fillRect(x - 4, y - 4, width + 8, height + 10);

  drawFloor(ctx, floorX, floorY, floorW, floorH, theme);
  drawWalls(ctx, x, y, width, height, wallThickness, theme);
  drawWindows(ctx, x, y, width, height, wallThickness, theme);
  drawSeats(ctx, theme);
  drawDoors(ctx, x, y, width, height, wallThickness);
}

function drawFloor(ctx, fx, fy, fw, fh, theme) {
  // Base pixel wood/metal plank floor
  const tileW = 16;
  const tileH = 12;

  for (let row = 0; row < Math.ceil(fh / tileH); row++) {
    const ty = fy + row * tileH;
    const h = Math.min(tileH, fy + fh - ty);
    const offset = (row % 2) * 8;

    for (let col = -1; col <= Math.ceil(fw / tileW); col++) {
      const tx = fx + col * tileW + offset;
      const drawX = Math.max(tx, fx);
      const drawW = Math.min(tx + tileW, fx + fw) - drawX;
      if (drawW <= 0) continue;

      const alt = (row + col) % 2 === 0;
      ctx.fillStyle = alt ? theme.floorA : theme.floorB;
      ctx.fillRect(drawX, ty, drawW, h);

      // Subtle top highlight & bottom seam for pixel plank feel
      ctx.fillStyle = theme.floorHi;
      ctx.fillRect(drawX, ty, drawW, 1);
      ctx.fillStyle = theme.floorSeam;
      ctx.fillRect(drawX, ty + h - 1, drawW, 1);
      if (tx >= fx) {
        ctx.fillRect(tx, ty, 1, h);
      }
    }
  }

  // Central aisle runner carpet
  const { aisleY, aisleHeight } = CARRIAGE;
  ctx.fillStyle = theme.carpet;
  ctx.fillRect(fx, aisleY, fw, aisleHeight);

  // Carpet trim stripes
  ctx.fillStyle = theme.carpetTrim;
  ctx.fillRect(fx, aisleY + 2, fw, 2);
  ctx.fillRect(fx, aisleY + aisleHeight - 4, fw, 2);

  // Subtle woven diamond pixel ticks
  ctx.fillStyle = theme.carpetTick;
  for (let px = fx + 8; px < fx + fw - 8; px += 16) {
    ctx.fillRect(px, aisleY + Math.floor(aisleHeight / 2) - 1, 4, 2);
  }
}

function drawWalls(ctx, x, y, width, height, wt, theme) {
  // Top & bottom outer metal shell
  ctx.fillStyle = theme.wall;
  ctx.fillRect(x, y, width, wt);
  ctx.fillRect(x, y + height - wt, width, wt);

  // Left & right end walls
  ctx.fillRect(x, y, wt, height);
  ctx.fillRect(x + width - wt, y, wt, height);

  // Inner wall bevel / trim
  ctx.fillStyle = theme.wallTrim;
  ctx.fillRect(x + 2, y + 2, width - 4, 3);
  ctx.fillRect(x + 2, y + height - 5, width - 4, 3);
  ctx.fillRect(x + 2, y + 2, 3, height - 4);
  ctx.fillRect(x + width - 5, y + 2, 3, height - 4);

  // Interior wainscoting edge bordering the floor
  ctx.fillStyle = theme.wallInner;
  ctx.fillRect(x + wt, y + wt - 3, width - wt * 2, 3);
  ctx.fillRect(x + wt, y + height - wt, width - wt * 2, 3);
  ctx.fillRect(x + wt - 3, y + wt, 3, height - wt * 2);
  ctx.fillRect(x + width - wt, y + wt, 3, height - wt * 2);

  // Vertical rivets along walls
  ctx.fillStyle = theme.rivet;
  for (let rx = x + 12; rx < x + width - 8; rx += 32) {
    ctx.fillRect(rx, y + 3, 2, 2);
    ctx.fillRect(rx, y + height - 5, 2, 2);
  }
}

function drawWindows(ctx, x, y, width, height, wt, theme) {
  const winW = 54;
  const winH = 12;
  const winCount = 5;
  const usableW = width - wt * 2 - 40;
  const step = usableW / winCount;
  const startX = x + wt + 20 + (step - winW) / 2;

  for (let i = 0; i < winCount; i++) {
    const wx = Math.round(startX + i * step);
    drawSingleWindow(ctx, wx, y + 5, winW, winH, theme);
    drawSingleWindow(ctx, wx, y + height - wt + 5, winW, winH, theme);
  }
}

function drawSingleWindow(ctx, wx, wy, ww, wh, theme) {
  // Dark outer frame
  ctx.fillStyle = '#11151d';
  ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);

  // Night sky glass base
  ctx.fillStyle = theme.sky;
  ctx.fillRect(wx, wy, ww, wh);

  // Distant passing treeline/light streaks inside window
  ctx.save();
  ctx.beginPath();
  ctx.rect(wx, wy, ww, wh);
  ctx.clip();

  const offset = Math.floor(scrollOffset);
  ctx.fillStyle = theme.treeline;
  for (let sx = wx - 64; sx < wx + ww + 64; sx += 16) {
    ctx.fillRect(sx - offset, wy + wh - 4, 10, 4);
  }

  // Passing warm pole/light glint
  ctx.fillStyle = theme.glint;
  for (let sx = wx - 64; sx < wx + ww + 64; sx += 64) {
    ctx.fillRect(sx - offset + 22, wy + 2, 2, wh - 4);
  }

  // Diagonal pixel glass reflection
  ctx.fillStyle = 'rgba(200, 230, 255, 0.22)';
  ctx.fillRect(wx + 6, wy + 1, 6, 2);
  ctx.fillRect(wx + 4, wy + 3, 6, 2);
  ctx.fillRect(wx + 2, wy + 5, 6, 2);
  ctx.fillRect(wx + ww - 14, wy + 2, 4, 2);
  ctx.restore();

  // Window sill highlight
  ctx.fillStyle = '#53627a';
  ctx.fillRect(wx - 1, wy + wh + 1, ww + 2, 1);
}

function getSeatsLayout() {
  const fx = CARRIAGE.x + CARRIAGE.wallThickness;
  const fy = CARRIAGE.y + CARRIAGE.wallThickness;
  const fw = CARRIAGE.width - CARRIAGE.wallThickness * 2;
  const fh = CARRIAGE.height - CARRIAGE.wallThickness * 2;

  const seatW = 24;
  const seatH = 32;
  const bayWidth = 64;
  const startX = fx + 24;
  const seats = [];

  for (let bx = startX; bx < fx + fw - 44; bx += bayWidth) {
    // Facing pair on top side
    seats.push({ x: bx, y: fy + 6, w: seatW, h: seatH, facing: 'right' });
    seats.push({ x: bx + seatW + 10, y: fy + 6, w: seatW, h: seatH, facing: 'left' });

    // Facing pair on bottom side
    seats.push({ x: bx, y: fy + fh - seatH - 6, w: seatW, h: seatH, facing: 'right' });
    seats.push({ x: bx + seatW + 10, y: fy + fh - seatH - 6, w: seatW, h: seatH, facing: 'left' });
  }

  return seats;
}

export const SEAT_RECTS = getSeatsLayout();

function drawSeats(ctx, theme) {
  for (const s of SEAT_RECTS) {
    drawSeat(ctx, s.x, s.y, s.w, s.h, s.facing, theme);
  }
}

function drawSeat(ctx, sx, sy, sw, sh, facing, theme) {
  // Floor drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fillRect(sx + 2, sy + 2, sw, sh);

  // Cushion base
  ctx.fillStyle = theme.seatBase;
  ctx.fillRect(sx, sy, sw, sh);

  // Inner cushion highlight
  ctx.fillStyle = theme.seatHi;
  ctx.fillRect(sx + 3, sy + 4, sw - 6, sh - 8);

  // Backrest edge
  const backW = 6;
  const backX = facing === 'right' ? sx : sx + sw - backW;
  ctx.fillStyle = theme.seatBack;
  ctx.fillRect(backX, sy, backW, sh);

  ctx.fillStyle = theme.seatBackHi;
  ctx.fillRect(backX + 1, sy + 2, backW - 2, sh - 4);

  // Armrests (top & bottom of seat)
  ctx.fillStyle = '#6c7a8f';
  ctx.fillRect(sx + 1, sy, sw - 2, 3);
  ctx.fillRect(sx + 1, sy + sh - 3, sw - 2, 3);
}

function drawDoors(ctx, x, y, width, height, wt) {
  const doorH = 44;
  const doorY = Math.round(y + (height - doorH) / 2);

  // Left vestibule door
  drawSingleDoor(ctx, x + 2, doorY, wt - 2, doorH);
  // Right vestibule door
  drawSingleDoor(ctx, x + width - wt, doorY, wt - 2, doorH);
}

function drawSingleDoor(ctx, dx, dy, dw, dh) {
  ctx.fillStyle = '#181e28';
  ctx.fillRect(dx, dy, dw, dh);

  ctx.fillStyle = '#3b485e';
  ctx.fillRect(dx + 2, dy + 2, dw - 4, dh - 4);

  // Small door porthole window
  ctx.fillStyle = '#1c334f';
  ctx.fillRect(dx + 6, dy + 8, dw - 12, 12);

  // Door handle
  ctx.fillStyle = '#d4b45e';
  ctx.fillRect(dx + dw - 6, dy + Math.floor(dh / 2) + 4, 2, 6);
}
