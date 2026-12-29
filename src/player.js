import { CARRIAGE, SEAT_RECTS } from './carriage.js';

const keys = new Set();

const MOVEMENT_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
]);

window.addEventListener('keydown', (e) => {
  if (MOVEMENT_KEYS.has(e.code)) {
    e.preventDefault();
    keys.add(e.code);
  }
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
});

window.addEventListener('blur', () => {
  keys.clear();
});

const WALK_FRAME_DURATION = 0.13; // seconds per walk frame (4-frame cycle)
const IDLE_FRAME_DURATION = 0.45; // seconds per idle frame (2-frame breathing)

export function createPlayer() {
  return {
    x: CARRIAGE.x + CARRIAGE.wallThickness + 16,
    y: CARRIAGE.aisleY + CARRIAGE.aisleHeight / 2,
    width: 12,
    height: 16,
    // Compact lower-body hitbox (centered horizontally, anchored near feet)
    hitbox: {
      width: 8,
      height: 6,
      offsetY: 5,
    },
    speed: 78,
    facing: 'right', // 'down' | 'up' | 'left' | 'right'
    state: 'idle',   // 'idle' | 'walk'
    animTimer: 0,
    frame: 0,
  };
}

export function getHitbox(player, x = player.x, y = player.y) {
  return {
    x: x - player.hitbox.width / 2,
    y: y + player.hitbox.offsetY - player.hitbox.height / 2,
    w: player.hitbox.width,
    h: player.hitbox.height,
  };
}

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

function collidesWithCarriage(player, nextX, nextY, extraBlockers = []) {
  const box = getHitbox(player, nextX, nextY);

  // Walls (interior floor bounds)
  const floorLeft = CARRIAGE.x + CARRIAGE.wallThickness;
  const floorRight = CARRIAGE.x + CARRIAGE.width - CARRIAGE.wallThickness;
  const floorTop = CARRIAGE.y + CARRIAGE.wallThickness;
  const floorBottom = CARRIAGE.y + CARRIAGE.height - CARRIAGE.wallThickness;

  if (
    box.x < floorLeft ||
    box.x + box.w > floorRight ||
    box.y < floorTop ||
    box.y + box.h > floorBottom
  ) {
    return true;
  }

  // Seats
  for (const seat of SEAT_RECTS) {
    if (rectsOverlap(box, seat)) {
      return true;
    }
  }

  // Moving blockers (e.g., luggage carts)
  for (const blocker of extraBlockers) {
    if (rectsOverlap(box, blocker)) {
      return true;
    }
  }

  return false;
}

export function updatePlayer(player, dt, extraBlockers = []) {
  let dx = 0;
  let dy = 0;

  if (keys.has('ArrowLeft') || keys.has('KeyA')) dx -= 1;
  if (keys.has('ArrowRight') || keys.has('KeyD')) dx += 1;
  if (keys.has('ArrowUp') || keys.has('KeyW')) dy -= 1;
  if (keys.has('ArrowDown') || keys.has('KeyS')) dy += 1;

  if (dx !== 0 || dy !== 0) {
    // Normalize diagonal movement so speed stays consistent
    const length = Math.hypot(dx, dy);
    dx /= length;
    dy /= length;

    const moveX = dx * player.speed * dt;
    const moveY = dy * player.speed * dt;

    // Resolve X and Y separately so the player slides smoothly along walls, seats, and carts
    if (!collidesWithCarriage(player, player.x + moveX, player.y, extraBlockers)) {
      player.x += moveX;
    }
    if (!collidesWithCarriage(player, player.x, player.y + moveY, extraBlockers)) {
      player.y += moveY;
    }

    // Determine facing direction (prefer horizontal when moving diagonally)
    if (dx < 0) player.facing = 'left';
    else if (dx > 0) player.facing = 'right';
    else if (dy < 0) player.facing = 'up';
    else if (dy > 0) player.facing = 'down';

    if (player.state !== 'walk') {
      player.state = 'walk';
      player.animTimer = 0;
      player.frame = 0;
    } else {
      player.animTimer += dt;
      if (player.animTimer >= WALK_FRAME_DURATION) {
        player.animTimer -= WALK_FRAME_DURATION;
        player.frame = (player.frame + 1) % 4;
      }
    }
  } else {
    if (player.state !== 'idle') {
      player.state = 'idle';
      player.animTimer = 0;
      player.frame = 0;
    } else {
      player.animTimer += dt;
      if (player.animTimer >= IDLE_FRAME_DURATION) {
        player.animTimer -= IDLE_FRAME_DURATION;
        player.frame = (player.frame + 1) % 2;
      }
    }
  }

  // Clamp strictly within floor bounds as a safety net
  const minX = CARRIAGE.x + CARRIAGE.wallThickness + player.hitbox.width / 2;
  const maxX = CARRIAGE.x + CARRIAGE.width - CARRIAGE.wallThickness - player.hitbox.width / 2;
  const minY =
    CARRIAGE.y + CARRIAGE.wallThickness + player.hitbox.height / 2 - player.hitbox.offsetY;
  const maxY =
    CARRIAGE.y + CARRIAGE.height - CARRIAGE.wallThickness - player.hitbox.height / 2 - player.hitbox.offsetY;

  player.x = Math.max(minX, Math.min(maxX, player.x));
  player.y = Math.max(minY, Math.min(maxY, player.y));
}

export function drawPlayer(ctx, player, hidden = false) {
  const px = Math.round(player.x - player.width / 2);
  const py = Math.round(player.y - player.height / 2);

  // Ground shadow
  ctx.fillStyle = hidden ? 'rgba(0, 0, 0, 0.25)' : 'rgba(0, 0, 0, 0.4)';
  ctx.fillRect(px + 1, py + player.height - 2, player.width - 2, 3);

  ctx.save();
  if (hidden) {
    ctx.globalAlpha = 0.55;
  }
  drawPlayerSprite(ctx, px, py, player.facing, player.state, player.frame);
  ctx.restore();
}

const PALETTE = {
  cap: '#2b3a4a',
  capTrim: '#40566b',
  skin: '#f2cfa0',
  skinShade: '#d9b17e',
  hair: '#3b2b20',
  coat: '#e0a938',
  coatShade: '#c48d22',
  scarf: '#8f2d2d',
  pants: '#1d2430',
  boot: '#11151d',
  eye: '#11151d',
};

function drawPlayerSprite(ctx, px, py, facing, state, frame) {
  // Subtle vertical bob: breathing in idle, step bounce in walk
  const bob =
    state === 'idle'
      ? frame === 1
        ? 1
        : 0
      : frame === 1 || frame === 3
        ? -1
        : 0;

  // Stride pattern for 4-frame walk cycle: neutral, left forward, neutral, right forward
  const stride =
    state === 'walk'
      ? frame === 1
        ? 1
        : frame === 3
          ? -1
          : 0
      : 0;

  if (facing === 'down') {
    drawFrontSprite(ctx, px, py, bob, stride);
  } else if (facing === 'up') {
    drawBackSprite(ctx, px, py, bob, stride);
  } else {
    drawSideSprite(ctx, px, py, bob, stride, facing === 'left');
  }
}

function drawFrontSprite(ctx, px, py, bob, stride) {
  // Legs & boots
  const leftLegY = py + 11 + (stride > 0 ? 1 : 0);
  const rightLegY = py + 11 + (stride < 0 ? 1 : 0);
  ctx.fillStyle = PALETTE.pants;
  ctx.fillRect(px + 2, leftLegY, 3, 3);
  ctx.fillRect(px + 7, rightLegY, 3, 3);
  ctx.fillStyle = PALETTE.boot;
  ctx.fillRect(px + 2, leftLegY + 3, 3, 1);
  ctx.fillRect(px + 7, rightLegY + 3, 3, 1);

  // Arms swinging slightly
  ctx.fillStyle = PALETTE.coatShade;
  ctx.fillRect(px + 0, py + 7 + bob + (stride < 0 ? 1 : 0), 2, 4);
  ctx.fillRect(px + 10, py + 7 + bob + (stride > 0 ? 1 : 0), 2, 4);

  // Coat torso
  ctx.fillStyle = PALETTE.coat;
  ctx.fillRect(px + 2, py + 6 + bob, 8, 6);
  ctx.fillStyle = PALETTE.coatShade;
  ctx.fillRect(px + 2, py + 10 + bob, 8, 2);

  // Scarf
  ctx.fillStyle = PALETTE.scarf;
  ctx.fillRect(px + 2, py + 6 + bob, 8, 2);

  // Head
  ctx.fillStyle = PALETTE.skin;
  ctx.fillRect(px + 2, py + 1 + bob, 8, 5);
  ctx.fillStyle = PALETTE.eye;
  ctx.fillRect(px + 3, py + 3 + bob, 2, 1);
  ctx.fillRect(px + 7, py + 3 + bob, 2, 1);

  // Cap
  ctx.fillStyle = PALETTE.cap;
  ctx.fillRect(px + 1, py - 1 + bob, 10, 3);
  ctx.fillStyle = PALETTE.capTrim;
  ctx.fillRect(px + 2, py + 1 + bob, 8, 1);
}

function drawBackSprite(ctx, px, py, bob, stride) {
  // Legs & boots
  const leftLegY = py + 11 + (stride > 0 ? 1 : 0);
  const rightLegY = py + 11 + (stride < 0 ? 1 : 0);
  ctx.fillStyle = PALETTE.pants;
  ctx.fillRect(px + 2, leftLegY, 3, 3);
  ctx.fillRect(px + 7, rightLegY, 3, 3);
  ctx.fillStyle = PALETTE.boot;
  ctx.fillRect(px + 2, leftLegY + 3, 3, 1);
  ctx.fillRect(px + 7, rightLegY + 3, 3, 1);

  // Arms
  ctx.fillStyle = PALETTE.coatShade;
  ctx.fillRect(px + 0, py + 7 + bob + (stride > 0 ? 1 : 0), 2, 4);
  ctx.fillRect(px + 10, py + 7 + bob + (stride < 0 ? 1 : 0), 2, 4);

  // Coat back
  ctx.fillStyle = PALETTE.coat;
  ctx.fillRect(px + 2, py + 6 + bob, 8, 6);
  ctx.fillStyle = PALETTE.coatShade;
  ctx.fillRect(px + 2, py + 10 + bob, 8, 2);
  ctx.fillRect(px + 5, py + 7 + bob, 2, 4);

  // Scarf tail
  ctx.fillStyle = PALETTE.scarf;
  ctx.fillRect(px + 2, py + 6 + bob, 8, 2);
  ctx.fillRect(px + 4, py + 8 + bob, 2, 2);

  // Back of head / hair
  ctx.fillStyle = PALETTE.hair;
  ctx.fillRect(px + 2, py + 2 + bob, 8, 4);

  // Cap
  ctx.fillStyle = PALETTE.cap;
  ctx.fillRect(px + 1, py - 1 + bob, 10, 3);
  ctx.fillStyle = PALETTE.capTrim;
  ctx.fillRect(px + 2, py - 1 + bob, 8, 1);
}

function drawSideSprite(ctx, px, py, bob, stride, flip) {
  ctx.save();
  if (flip) {
    ctx.translate(px + 12, 0);
    ctx.scale(-1, 1);
    px = 0;
  }

  // Legs & boots (front/back stride along X)
  const frontLegX = 5 + stride * 2;
  const backLegX = 5 - stride * 2;
  ctx.fillStyle = '#151a24';
  ctx.fillRect(px + backLegX, py + 11, 3, 3);
  ctx.fillStyle = PALETTE.boot;
  ctx.fillRect(px + backLegX, py + 14, 3, 1);

  ctx.fillStyle = PALETTE.pants;
  ctx.fillRect(px + frontLegX, py + 11, 3, 3);
  ctx.fillStyle = PALETTE.boot;
  ctx.fillRect(px + frontLegX, py + 14, 3, 1);

  // Coat torso
  ctx.fillStyle = PALETTE.coat;
  ctx.fillRect(px + 2, py + 6 + bob, 8, 6);
  ctx.fillStyle = PALETTE.coatShade;
  ctx.fillRect(px + 2, py + 10 + bob, 8, 2);

  // Swinging arm
  ctx.fillStyle = PALETTE.coatShade;
  ctx.fillRect(px + 4 - stride, py + 7 + bob, 3, 4);

  // Scarf
  ctx.fillStyle = PALETTE.scarf;
  ctx.fillRect(px + 2, py + 6 + bob, 8, 2);

  // Head profile
  ctx.fillStyle = PALETTE.skin;
  ctx.fillRect(px + 3, py + 1 + bob, 7, 5);
  ctx.fillStyle = PALETTE.hair;
  ctx.fillRect(px + 2, py + 2 + bob, 2, 4);

  // Eye
  ctx.fillStyle = PALETTE.eye;
  ctx.fillRect(px + 8, py + 3 + bob, 2, 1);

  // Cap with visor facing forward
  ctx.fillStyle = PALETTE.cap;
  ctx.fillRect(px + 2, py - 1 + bob, 8, 3);
  ctx.fillStyle = PALETTE.capTrim;
  ctx.fillRect(px + 8, py + 1 + bob, 3, 1);

  ctx.restore();
}
