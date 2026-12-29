import { CARRIAGE } from './carriage.js';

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

export function createPlayer() {
  return {
    x: CARRIAGE.x + CARRIAGE.wallThickness + 16,
    y: CARRIAGE.aisleY + CARRIAGE.aisleHeight / 2,
    width: 12,
    height: 16,
    speed: 78,
    facing: 'right',
    walkTimer: 0,
    isMoving: false,
  };
}

export function updatePlayer(player, dt) {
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

    player.x += dx * player.speed * dt;
    player.y += dy * player.speed * dt;

    if (dx < 0) player.facing = 'left';
    else if (dx > 0) player.facing = 'right';

    player.isMoving = true;
    player.walkTimer += dt * 10;
  } else {
    player.isMoving = false;
    player.walkTimer = 0;
  }

  // Clamp inside the carriage interior floor
  const minX = CARRIAGE.x + CARRIAGE.wallThickness + player.width / 2;
  const maxX = CARRIAGE.x + CARRIAGE.width - CARRIAGE.wallThickness - player.width / 2;
  const minY = CARRIAGE.y + CARRIAGE.wallThickness + player.height / 2;
  const maxY = CARRIAGE.y + CARRIAGE.height - CARRIAGE.wallThickness - player.height / 2;

  player.x = Math.max(minX, Math.min(maxX, player.x));
  player.y = Math.max(minY, Math.min(maxY, player.y));
}

export function drawPlayer(ctx, player) {
  const px = Math.round(player.x - player.width / 2);
  const py = Math.round(player.y - player.height / 2);
  const bob = player.isMoving ? Math.round(Math.sin(player.walkTimer) * 1.2) : 0;

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.fillRect(px + 1, py + player.height - 2, player.width - 2, 3);

  // Legs
  const stepOffset = player.isMoving ? Math.round(Math.sin(player.walkTimer) * 1.5) : 0;
  ctx.fillStyle = '#1d2430';
  ctx.fillRect(px + 2, py + 11 + Math.max(0, stepOffset), 3, 4);
  ctx.fillRect(px + 7, py + 11 + Math.max(0, -stepOffset), 3, 4);

  // Coat / torso
  ctx.fillStyle = '#e0a938';
  ctx.fillRect(px + 1, py + 6 + bob, 10, 6);
  ctx.fillStyle = '#c48d22';
  ctx.fillRect(px + 1, py + 10 + bob, 10, 2);

  // Head
  ctx.fillStyle = '#f2cfa0';
  ctx.fillRect(px + 2, py + 1 + bob, 8, 5);

  // Beanie / cap
  ctx.fillStyle = '#2b3a4a';
  ctx.fillRect(px + 1, py - 1 + bob, 10, 3);

  // Eye indicating facing direction
  ctx.fillStyle = '#11151d';
  const eyeX = player.facing === 'right' ? px + 7 : px + 3;
  ctx.fillRect(eyeX, py + 3 + bob, 2, 1);
}
