import { CARRIAGE } from './carriage.js';

const floorLeft = CARRIAGE.x + CARRIAGE.wallThickness;
const floorTop = CARRIAGE.y + CARRIAGE.wallThickness;

export const GUARD_CONFIGS = {
  1: [
    {
      speed: 36,
      visionRange: 72,
      visionAngle: Math.PI / 3, // 60 degrees
      loop: false,
      waypoints: [
        { x: floorLeft + 110, y: CARRIAGE.aisleY + CARRIAGE.aisleHeight / 2 },
        { x: floorLeft + 300, y: CARRIAGE.aisleY + CARRIAGE.aisleHeight / 2 },
      ],
    },
  ],
  2: [
    {
      speed: 40,
      visionRange: 74,
      visionAngle: Math.PI / 3,
      loop: false,
      waypoints: [
        { x: floorLeft + 80, y: CARRIAGE.aisleY + CARRIAGE.aisleHeight / 2 },
        { x: floorLeft + 240, y: CARRIAGE.aisleY + CARRIAGE.aisleHeight / 2 },
      ],
    },
    {
      speed: 38,
      visionRange: 68,
      visionAngle: Math.PI / 2.8,
      loop: true,
      waypoints: [
        { x: floorLeft + 275, y: floorTop + 36 },
        { x: floorLeft + 365, y: floorTop + 36 },
        { x: floorLeft + 365, y: CARRIAGE.aisleY + 24 },
        { x: floorLeft + 275, y: CARRIAGE.aisleY + 24 },
      ],
    },
  ],
  3: [
    {
      speed: 52,
      visionRange: 78,
      visionAngle: Math.PI / 2.8,
      loop: false,
      waypoints: [
        { x: floorLeft + 70, y: CARRIAGE.aisleY + CARRIAGE.aisleHeight / 2 },
        { x: floorLeft + 260, y: CARRIAGE.aisleY + CARRIAGE.aisleHeight / 2 },
      ],
    },
    {
      speed: 50,
      visionRange: 76,
      visionAngle: Math.PI / 2.7,
      loop: true,
      waypoints: [
        { x: floorLeft + 265, y: floorTop + 34 },
        { x: floorLeft + 368, y: floorTop + 34 },
        { x: floorLeft + 368, y: CARRIAGE.aisleY + 26 },
        { x: floorLeft + 265, y: CARRIAGE.aisleY + 26 },
      ],
    },
  ],
  4: [
    {
      speed: 62,
      visionRange: 82,
      visionAngle: Math.PI / 2.6,
      loop: false,
      waypoints: [
        { x: floorLeft + 64, y: CARRIAGE.aisleY + 10 },
        { x: floorLeft + 320, y: CARRIAGE.aisleY + 10 },
      ],
    },
    {
      speed: 58,
      visionRange: 80,
      visionAngle: Math.PI / 2.6,
      loop: true,
      waypoints: [
        { x: floorLeft + 150, y: floorTop + 36 },
        { x: floorLeft + 365, y: floorTop + 36 },
        { x: floorLeft + 365, y: CARRIAGE.aisleY + 28 },
        { x: floorLeft + 150, y: CARRIAGE.aisleY + 28 },
      ],
    },
  ],
  5: [
    {
      speed: 58,
      visionRange: 78,
      visionAngle: Math.PI / 2.7,
      loop: false,
      waypoints: [
        { x: floorLeft + 62, y: CARRIAGE.aisleY + 8 },
        { x: floorLeft + 230, y: CARRIAGE.aisleY + 8 },
      ],
    },
    {
      speed: 56,
      visionRange: 76,
      visionAngle: Math.PI / 2.7,
      loop: true,
      waypoints: [
        { x: floorLeft + 238, y: floorTop + 34 },
        { x: floorLeft + 365, y: floorTop + 34 },
        { x: floorLeft + 365, y: CARRIAGE.aisleY + 24 },
        { x: floorLeft + 238, y: CARRIAGE.aisleY + 24 },
      ],
    },
  ],
};

export function createGuardsForCar(carNumber) {
  const configs = GUARD_CONFIGS[carNumber] || GUARD_CONFIGS[1];
  return configs.map((cfg, idx) => ({
    x: cfg.waypoints[0].x,
    y: cfg.waypoints[0].y,
    w: 12,
    h: 14,
    angle: 0,
    baseSpeed: cfg.speed,
    speed: cfg.speed,
    visionRange: cfg.visionRange,
    visionAngle: cfg.visionAngle,
    loop: Boolean(cfg.loop),
    waypoints: cfg.waypoints,
    targetIndex: cfg.waypoints.length > 1 ? 1 : 0,
    dir: 1,
    walkTimer: 0,
    // Timed patrol cycle state
    cycleDuration: 6 + idx * 1.5,
    cycleTimer: 6 + idx * 1.5,
    phase: 0, // 0 = standard, 1 = shifted (faster & reversed)
    cueFlash: 0,
  }));
}

export function updateGuards(guards, dt) {
  for (const g of guards) {
    if (!g.waypoints || g.waypoints.length < 2) continue;

    // Timed patrol cycle countdown
    g.cycleTimer -= dt;
    if (g.cycleTimer <= 1.5 && g.cycleTimer > 0) {
      // Visible warning cue flashing before patrol shift
      g.cueFlash = 0.5 + 0.5 * Math.sin(g.cycleTimer * 18);
    } else if (g.cycleTimer <= 0) {
      g.cycleTimer = g.cycleDuration;
      g.phase = (g.phase + 1) % 2;
      g.speed = g.phase === 1 ? g.baseSpeed * 1.35 : g.baseSpeed;
      // Reverse patrol direction on cycle shift
      if (!g.loop) {
        g.dir *= -1;
        g.targetIndex = Math.max(
          0,
          Math.min(g.waypoints.length - 1, g.targetIndex + g.dir)
        );
      } else {
        g.targetIndex = (g.targetIndex + 1) % g.waypoints.length;
      }
      g.cueFlash = 1;
    } else {
      g.cueFlash = Math.max(0, g.cueFlash - dt * 2.5);
    }

    const target = g.waypoints[g.targetIndex];
    const dx = target.x - g.x;
    const dy = target.y - g.y;
    const dist = Math.hypot(dx, dy);
    const step = g.speed * dt;

    if (dist > 0.01) {
      g.angle = Math.atan2(dy, dx);
    }

    if (dist <= step) {
      g.x = target.x;
      g.y = target.y;

      if (g.loop) {
        g.targetIndex = (g.targetIndex + 1) % g.waypoints.length;
      } else {
        if (g.targetIndex === g.waypoints.length - 1) g.dir = -1;
        else if (g.targetIndex === 0) g.dir = 1;
        g.targetIndex += g.dir;
      }
    } else {
      g.x += (dx / dist) * step;
      g.y += (dy / dist) * step;
    }

    g.walkTimer += dt * 8;
  }
}

// Ray vs Axis-Aligned Bounding Box (slab method). Returns distance t in [0, maxDist] or maxDist.
function rayIntersectRect(ox, oy, rdx, rdy, maxDist, rect) {
  const invX = rdx !== 0 ? 1 / rdx : Infinity;
  const invY = rdy !== 0 ? 1 / rdy : Infinity;

  const t1 = (rect.x - ox) * invX;
  const t2 = (rect.x + rect.w - ox) * invX;
  const t3 = (rect.y - oy) * invY;
  const t4 = (rect.y + rect.h - oy) * invY;

  const tmin = Math.max(Math.min(t1, t2), Math.min(t3, t4));
  const tmax = Math.min(Math.max(t1, t2), Math.max(t3, t4));

  if (tmax < 0 || tmin > tmax || tmin > maxDist) {
    return maxDist;
  }
  return tmin >= 0 ? tmin : maxDist;
}

function castRay(ox, oy, angle, maxDist, obstacles) {
  const rdx = Math.cos(angle);
  const rdy = Math.sin(angle);
  let closest = maxDist;

  for (const rect of obstacles) {
    const t = rayIntersectRect(ox, oy, rdx, rdy, closest, rect);
    if (t < closest) {
      closest = t;
    }
  }

  return {
    x: ox + rdx * closest,
    y: oy + rdy * closest,
    dist: closest,
  };
}

function normalizeAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function isPlayerSeenByGuard(playerBox, guards, obstacles) {
  const px = playerBox.x + playerBox.w / 2;
  const py = playerBox.y + playerBox.h / 2;

  for (const g of guards) {
    const dx = px - g.x;
    const dy = py - g.y;
    const dist = Math.hypot(dx, dy);

    if (dist > g.visionRange) continue;

    const angleToPlayer = Math.atan2(dy, dx);
    const angleDiff = Math.abs(normalizeAngle(angleToPlayer - g.angle));
    if (angleDiff > g.visionAngle / 2) continue;

    // Check line of sight against obstacles
    const hit = castRay(g.x, g.y, angleToPlayer, dist, obstacles);
    if (hit.dist >= dist - 2) {
      return g;
    }
  }

  return null;
}

export function drawGuardCones(ctx, guards, obstacles, caughtGuard = null) {
  const rayCount = 26;

  for (const g of guards) {
    const isAlert = caughtGuard === g;
    const startAngle = g.angle - g.visionAngle / 2;
    const stepAngle = g.visionAngle / rayCount;

    ctx.beginPath();
    ctx.moveTo(g.x, g.y);
    for (let i = 0; i <= rayCount; i++) {
      const a = startAngle + i * stepAngle;
      const hit = castRay(g.x, g.y, a, g.visionRange, obstacles);
      ctx.lineTo(hit.x, hit.y);
    }
    ctx.closePath();

    ctx.fillStyle = isAlert
      ? 'rgba(239, 68, 68, 0.42)'
      : 'rgba(250, 204, 21, 0.22)';
    ctx.fill();

    ctx.strokeStyle = isAlert
      ? 'rgba(248, 113, 113, 0.85)'
      : 'rgba(250, 204, 21, 0.55)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

export function drawGuards(ctx, guards) {
  for (const g of guards) {
    const gx = Math.round(g.x - g.w / 2);
    const gy = Math.round(g.y - g.h / 2);
    const bob = Math.round(Math.sin(g.walkTimer) * 0.9);

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.fillRect(gx + 1, gy + g.h - 2, g.w - 2, 3);

    // Legs
    ctx.fillStyle = '#111827';
    ctx.fillRect(gx + 2, gy + 10, 3, 4);
    ctx.fillRect(gx + 7, gy + 10, 3, 4);

    // Guard uniform coat (dark navy with gold badge)
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(gx + 1, gy + 5 + bob, 10, 6);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(gx + 7, gy + 7 + bob, 2, 2);

    // Head
    ctx.fillStyle = '#e8c49b';
    ctx.fillRect(gx + 2, gy + 1 + bob, 8, 4);

    // Security cap
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(gx + 1, gy - 1 + bob, 10, 3);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(gx + 5, gy + bob, 2, 1);

    // Small flashlight glint pointing in facing direction
    const fx = Math.round(g.x + Math.cos(g.angle) * 6);
    const fy = Math.round(g.y + Math.sin(g.angle) * 6);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(fx - 1, fy - 1, 2, 2);

    // Visible timed-cycle cue bar & shift indicator above guard
    const barW = 12;
    const barX = Math.round(g.x - barW / 2);
    const barY = gy - 6;
    const progress = Math.max(0, Math.min(1, g.cycleTimer / g.cycleDuration));

    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(barX, barY, barW, 3);
    ctx.fillStyle =
      g.cueFlash > 0.35
        ? '#facc15'
        : g.phase === 1
          ? '#fb7185'
          : '#38bdf8';
    ctx.fillRect(barX, barY, Math.round(barW * progress), 3);

    if (g.cueFlash > 0.35) {
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('!', Math.round(g.x), barY - 2);
    }
  }
}
