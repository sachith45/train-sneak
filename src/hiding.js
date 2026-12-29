import { CARRIAGE, SEAT_RECTS } from './carriage.js';

const floorLeft = CARRIAGE.x + CARRIAGE.wallThickness;
const floorTop = CARRIAGE.y + CARRIAGE.wallThickness;
const floorRight = CARRIAGE.x + CARRIAGE.width - CARRIAGE.wallThickness;
const floorBottom = CARRIAGE.y + CARRIAGE.height - CARRIAGE.wallThickness;

// Pixel-art luggage lockers tucked against the walls
export const LOCKERS = [
  { x: floorLeft + 2, y: floorTop + 2, w: 16, h: 24 },
  { x: floorRight - 18, y: floorBottom - 26, w: 16, h: 24 },
];

// Seat shadow hiding spots tucked in the narrow gaps between facing seat pairs
function buildSeatShadows() {
  const shadows = [];
  for (let i = 0; i < SEAT_RECTS.length; i += 2) {
    const leftSeat = SEAT_RECTS[i];
    const rightSeat = SEAT_RECTS[i + 1];
    if (!rightSeat) continue;
    shadows.push({
      x: leftSeat.x + leftSeat.w,
      y: leftSeat.y,
      w: rightSeat.x - (leftSeat.x + leftSeat.w),
      h: leftSeat.h,
    });
  }
  return shadows;
}

export const SEAT_SHADOWS = buildSeatShadows();

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

export function isPlayerHidden(playerBox) {
  for (const locker of LOCKERS) {
    // Allow stepping slightly in front of or into the locker alcove to hide
    const hideZone = {
      x: locker.x - 2,
      y: locker.y - 2,
      w: locker.w + 4,
      h: locker.h + 8,
    };
    if (rectsOverlap(playerBox, hideZone)) {
      return 'locker';
    }
  }

  for (const shadow of SEAT_SHADOWS) {
    if (rectsOverlap(playerBox, shadow)) {
      return 'shadow';
    }
  }

  return null;
}

export function drawSeatShadows(ctx) {
  for (const s of SEAT_SHADOWS) {
    ctx.fillStyle = 'rgba(8, 10, 18, 0.45)';
    ctx.fillRect(s.x, s.y, s.w, s.h);
  }
}

export function drawLockers(ctx) {
  for (const l of LOCKERS) {
    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fillRect(l.x + 2, l.y + 2, l.w, l.h);

    // Metal locker body
    ctx.fillStyle = '#384659';
    ctx.fillRect(l.x, l.y, l.w, l.h);

    // Top & left bevel highlight
    ctx.fillStyle = '#536782';
    ctx.fillRect(l.x, l.y, l.w, 2);
    ctx.fillRect(l.x, l.y, 1, l.h);

    // Door seam
    ctx.fillStyle = '#1f2833';
    ctx.fillRect(l.x + 2, l.y + 3, l.w - 4, l.h - 5);

    // Door face
    ctx.fillStyle = '#44556b';
    ctx.fillRect(l.x + 3, l.y + 4, l.w - 6, l.h - 7);

    // Vent slits
    ctx.fillStyle = '#1d2630';
    ctx.fillRect(l.x + 5, l.y + 6, l.w - 10, 1);
    ctx.fillRect(l.x + 5, l.y + 8, l.w - 10, 1);
    ctx.fillRect(l.x + 5, l.y + 10, l.w - 10, 1);

    // Brass handle
    ctx.fillStyle = '#d4b45e';
    ctx.fillRect(l.x + l.w - 5, l.y + 13, 1, 3);
  }
}

export function drawHiddenBadge(ctx, canvasWidth) {
  const badgeW = 68;
  const badgeH = 16;
  const bx = Math.round((canvasWidth - badgeW) / 2);
  const by = 8;

  ctx.fillStyle = 'rgba(12, 22, 30, 0.85)';
  ctx.fillRect(bx, by, badgeW, badgeH);
  ctx.strokeStyle = '#5ec4a8';
  ctx.lineWidth = 1;
  ctx.strokeRect(bx + 0.5, by + 0.5, badgeW - 1, badgeH - 1);

  ctx.fillStyle = '#7de8c8';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('HIDDEN', canvasWidth / 2, by + 11);
}
