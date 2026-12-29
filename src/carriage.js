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

let scrollOffset = 0;

export function updateCarriage(dt) {
  scrollOffset = (scrollOffset + dt * 90) % 64;
}

export function drawCarriage(ctx) {
  const { x, y, width, height, wallThickness } = CARRIAGE;
  const floorX = x + wallThickness;
  const floorY = y + wallThickness;
  const floorW = width - wallThickness * 2;
  const floorH = height - wallThickness * 2;

  // Outer drop shadow / undercarriage border
  ctx.fillStyle = '#090b10';
  ctx.fillRect(x - 4, y - 4, width + 8, height + 10);

  // Exterior background (night/dusk passing scenery visible through windows)
  drawFloor(ctx, floorX, floorY, floorW, floorH);
  drawWalls(ctx, x, y, width, height, wallThickness);
  drawWindows(ctx, x, y, width, height, wallThickness);
  drawSeats(ctx, floorX, floorY, floorW, floorH);
  drawDoors(ctx, x, y, width, height, wallThickness);
}

function drawFloor(ctx, fx, fy, fw, fh) {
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
      ctx.fillStyle = alt ? '#4f4a45' : '#46413c';
      ctx.fillRect(drawX, ty, drawW, h);

      // Subtle top highlight & bottom seam for pixel plank feel
      ctx.fillStyle = '#5c5650';
      ctx.fillRect(drawX, ty, drawW, 1);
      ctx.fillStyle = '#332f2b';
      ctx.fillRect(drawX, ty + h - 1, drawW, 1);
      if (tx >= fx) {
        ctx.fillRect(tx, ty, 1, h);
      }
    }
  }

  // Central aisle runner carpet
  const { aisleY, aisleHeight } = CARRIAGE;
  ctx.fillStyle = '#6e2c2c';
  ctx.fillRect(fx, aisleY, fw, aisleHeight);

  // Carpet gold trim stripes
  ctx.fillStyle = '#b58d3d';
  ctx.fillRect(fx, aisleY + 2, fw, 2);
  ctx.fillRect(fx, aisleY + aisleHeight - 4, fw, 2);

  // Subtle woven diamond pixel ticks
  ctx.fillStyle = '#7d3434';
  for (let px = fx + 8; px < fx + fw - 8; px += 16) {
    ctx.fillRect(px, aisleY + Math.floor(aisleHeight / 2) - 1, 4, 2);
  }
}

function drawWalls(ctx, x, y, width, height, wt) {
  // Top & bottom outer metal shell
  ctx.fillStyle = '#252d3b';
  ctx.fillRect(x, y, width, wt);
  ctx.fillRect(x, y + height - wt, width, wt);

  // Left & right end walls
  ctx.fillRect(x, y, wt, height);
  ctx.fillRect(x + width - wt, y, wt, height);

  // Inner wall bevel / trim
  ctx.fillStyle = '#3b475c';
  ctx.fillRect(x + 2, y + 2, width - 4, 3);
  ctx.fillRect(x + 2, y + height - 5, width - 4, 3);
  ctx.fillRect(x + 2, y + 2, 3, height - 4);
  ctx.fillRect(x + width - 5, y + 2, 3, height - 4);

  // Interior wainscoting edge bordering the floor
  ctx.fillStyle = '#1b202b';
  ctx.fillRect(x + wt, y + wt - 3, width - wt * 2, 3);
  ctx.fillRect(x + wt, y + height - wt, width - wt * 2, 3);
  ctx.fillRect(x + wt - 3, y + wt, 3, height - wt * 2);
  ctx.fillRect(x + width - wt, y + wt, 3, height - wt * 2);

  // Vertical rivets along walls
  ctx.fillStyle = '#4e5d75';
  for (let rx = x + 12; rx < x + width - 8; rx += 32) {
    ctx.fillRect(rx, y + 3, 2, 2);
    ctx.fillRect(rx, y + height - 5, 2, 2);
  }
}

function drawWindows(ctx, x, y, width, height, wt) {
  const winW = 54;
  const winH = 12;
  const winCount = 5;
  const usableW = width - wt * 2 - 40;
  const step = usableW / winCount;
  const startX = x + wt + 20 + (step - winW) / 2;

  for (let i = 0; i < winCount; i++) {
    const wx = Math.round(startX + i * step);
    drawSingleWindow(ctx, wx, y + 5, winW, winH);
    drawSingleWindow(ctx, wx, y + height - wt + 5, winW, winH);
  }
}

function drawSingleWindow(ctx, wx, wy, ww, wh) {
  // Dark outer frame
  ctx.fillStyle = '#11151d';
  ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);

  // Night sky glass base
  ctx.fillStyle = '#1f3654';
  ctx.fillRect(wx, wy, ww, wh);

  // Distant passing treeline/light streaks inside window
  ctx.save();
  ctx.beginPath();
  ctx.rect(wx, wy, ww, wh);
  ctx.clip();

  const offset = Math.floor(scrollOffset);
  ctx.fillStyle = '#16273d';
  for (let sx = wx - 64; sx < wx + ww + 64; sx += 16) {
    ctx.fillRect(sx - offset, wy + wh - 4, 10, 4);
  }

  // Passing warm pole/light glint
  ctx.fillStyle = '#6da4d4';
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

function drawSeats(ctx) {
  for (const s of SEAT_RECTS) {
    drawSeat(ctx, s.x, s.y, s.w, s.h, s.facing);
  }
}

function drawSeat(ctx, sx, sy, sw, sh, facing) {
  // Floor drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fillRect(sx + 2, sy + 2, sw, sh);

  // Cushion base
  ctx.fillStyle = '#2c4f6b';
  ctx.fillRect(sx, sy, sw, sh);

  // Inner cushion highlight
  ctx.fillStyle = '#3b678a';
  ctx.fillRect(sx + 3, sy + 4, sw - 6, sh - 8);

  // Backrest edge
  const backW = 6;
  const backX = facing === 'right' ? sx : sx + sw - backW;
  ctx.fillStyle = '#1f384d';
  ctx.fillRect(backX, sy, backW, sh);

  ctx.fillStyle = '#4c7ea3';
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
