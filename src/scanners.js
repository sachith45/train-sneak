import { CARRIAGE } from './carriage.js';

const floorLeft = CARRIAGE.x + CARRIAGE.wallThickness;
const floorTop = CARRIAGE.y + CARRIAGE.wallThickness;
const floorBottom = CARRIAGE.y + CARRIAGE.height - CARRIAGE.wallThickness;

// Configurable sweeping and sliding scanners per car
export const SCANNER_CONFIGS = {
  1: [
    // Sweeping wall-mounted scanner (ping-pong with pause-and-turn flash)
    {
      type: 'sweep',
      x: floorLeft + 185,
      y: floorTop + 2,
      minAngle: Math.PI * 0.28,
      maxAngle: Math.PI * 0.72,
      range: 76,
      spread: 0.22,
      speed: 0.85,
      pattern: 'pause-turn', // 'ping-pong' | 'loop' | 'pause-turn'
      pauseDuration: 0.7,
    },
  ],
  2: [
    // Sweeping scanner on upper wall
    {
      type: 'sweep',
      x: floorLeft + 140,
      y: floorTop + 2,
      minAngle: Math.PI * 0.25,
      maxAngle: Math.PI * 0.75,
      range: 78,
      spread: 0.22,
      speed: 1.0,
      pattern: 'ping-pong',
      pauseDuration: 0,
    },
    // Sliding aisle scanner with loop/ping-pong/pause-turn support
    {
      type: 'slide',
      w: 10,
      h: floorBottom - floorTop - 8,
      y: floorTop + 4,
      minX: floorLeft + 215,
      maxX: floorLeft + 345,
      speed: 44,
      pattern: 'pause-turn',
      pauseDuration: 0.65,
    },
  ],
  3: [
    {
      type: 'sweep',
      x: floorLeft + 115,
      y: floorTop + 2,
      minAngle: Math.PI * 0.22,
      maxAngle: Math.PI * 0.78,
      range: 82,
      spread: 0.24,
      speed: 1.35,
      pattern: 'ping-pong',
      pauseDuration: 0,
    },
    {
      type: 'slide',
      w: 10,
      h: floorBottom - floorTop - 8,
      y: floorTop + 4,
      minX: floorLeft + 185,
      maxX: floorLeft + 345,
      speed: 62,
      pattern: 'pause-turn',
      pauseDuration: 0.45,
    },
  ],
  4: [
    {
      type: 'sweep',
      x: floorLeft + 120,
      y: floorTop + 2,
      minAngle: Math.PI * 0.2,
      maxAngle: Math.PI * 0.8,
      range: 86,
      spread: 0.25,
      speed: 1.6,
      pattern: 'loop',
      pauseDuration: 0,
    },
    {
      type: 'sweep',
      x: floorLeft + 290,
      y: floorTop + 2,
      minAngle: Math.PI * 0.2,
      maxAngle: Math.PI * 0.8,
      range: 86,
      spread: 0.25,
      speed: 1.55,
      pattern: 'ping-pong',
      pauseDuration: 0,
    },
    {
      type: 'slide',
      w: 10,
      h: floorBottom - floorTop - 8,
      y: floorTop + 4,
      minX: floorLeft + 145,
      maxX: floorLeft + 355,
      speed: 78,
      pattern: 'pause-turn',
      pauseDuration: 0.35,
    },
  ],
  5: [
    {
      type: 'sweep',
      x: floorLeft + 110,
      y: floorTop + 2,
      minAngle: Math.PI * 0.22,
      maxAngle: Math.PI * 0.78,
      range: 82,
      spread: 0.23,
      speed: 1.5,
      pattern: 'loop',
      pauseDuration: 0,
    },
    {
      type: 'sweep',
      x: floorLeft + 265,
      y: floorTop + 2,
      minAngle: Math.PI * 0.22,
      maxAngle: Math.PI * 0.78,
      range: 82,
      spread: 0.23,
      speed: 1.45,
      pattern: 'ping-pong',
      pauseDuration: 0,
    },
    {
      type: 'slide',
      w: 10,
      h: floorBottom - floorTop - 8,
      y: floorTop + 4,
      minX: floorLeft + 155,
      maxX: floorLeft + 345,
      speed: 74,
      pattern: 'pause-turn',
      pauseDuration: 0.4,
    },
  ],
};

export function createScannersForCar(carNumber) {
  const configs = SCANNER_CONFIGS[carNumber] || SCANNER_CONFIGS[1];
  return configs.map((cfg) => {
    if (cfg.type === 'sweep') {
      return {
        ...cfg,
        angle: (cfg.minAngle + cfg.maxAngle) / 2,
        dir: 1,
        pauseTimer: 0,
        warningFlash: 0,
      };
    }
    return {
      ...cfg,
      x: cfg.minX,
      dir: 1,
      pauseTimer: 0,
      warningFlash: 0,
    };
  });
}

export function updateScanners(scanners, dt) {
  for (const s of scanners) {
    if (s.pauseTimer > 0) {
      s.pauseTimer -= dt;
      s.warningFlash = 0.5 + 0.5 * Math.sin(s.pauseTimer * 28);
      if (s.pauseTimer <= 0) {
        s.pauseTimer = 0;
        s.warningFlash = 0;
        s.dir *= -1;
      }
      continue;
    }

    s.warningFlash = 0;

    if (s.type === 'sweep') {
      s.angle += s.dir * s.speed * dt;
      if (s.angle >= s.maxAngle) {
        s.angle = s.maxAngle;
        if (s.pattern === 'loop') {
          s.angle = s.minAngle;
        } else if (s.pattern === 'pause-turn') {
          s.pauseTimer = s.pauseDuration || 0.6;
        } else {
          s.dir = -1;
        }
      } else if (s.angle <= s.minAngle) {
        s.angle = s.minAngle;
        if (s.pattern === 'pause-turn') {
          s.pauseTimer = s.pauseDuration || 0.6;
        } else {
          s.dir = 1;
        }
      } else if (
        s.maxAngle - s.angle < 0.14 ||
        s.angle - s.minAngle < 0.14
      ) {
        // Subtle warning flash approaching turn point
        s.warningFlash = 0.45;
      }
    } else if (s.type === 'slide') {
      s.x += s.dir * s.speed * dt;
      if (s.x >= s.maxX) {
        s.x = s.maxX;
        if (s.pattern === 'loop') {
          s.x = s.minX;
        } else if (s.pattern === 'pause-turn') {
          s.pauseTimer = s.pauseDuration || 0.6;
        } else {
          s.dir = -1;
        }
      } else if (s.x <= s.minX) {
        s.x = s.minX;
        if (s.pattern === 'pause-turn') {
          s.pauseTimer = s.pauseDuration || 0.6;
        } else {
          s.dir = 1;
        }
      } else if (s.maxX - s.x < 10 || s.x - s.minX < 10) {
        s.warningFlash = 0.45;
      }
    }
  }
}

function normalizeAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function isPlayerScanned(playerBox, scanners) {
  const px = playerBox.x + playerBox.w / 2;
  const py = playerBox.y + playerBox.h / 2;

  for (const s of scanners) {
    if (s.type === 'sweep') {
      const dx = px - s.x;
      const dy = py - s.y;
      const dist = Math.hypot(dx, dy);
      if (dist > s.range) continue;

      const angleToPlayer = Math.atan2(dy, dx);
      if (Math.abs(normalizeAngle(angleToPlayer - s.angle)) <= s.spread / 2) {
        return s;
      }
    } else if (s.type === 'slide') {
      if (
        playerBox.x < s.x + s.w &&
        playerBox.x + playerBox.w > s.x &&
        playerBox.y < s.y + s.h &&
        playerBox.y + playerBox.h > s.y
      ) {
        return s;
      }
    }
  }

  return null;
}

export function drawScanners(ctx, scanners, hitScanner = null) {
  for (const s of scanners) {
    const isHit = hitScanner === s;
    const warn = s.warningFlash || 0;

    if (s.type === 'sweep') {
      // Sweeping beam wedge
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.arc(s.x, s.y, s.range, s.angle - s.spread / 2, s.angle + s.spread / 2);
      ctx.closePath();

      if (isHit) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.5)';
        ctx.strokeStyle = 'rgba(255, 100, 100, 0.95)';
      } else if (warn > 0) {
        ctx.fillStyle = `rgba(250, 204, 21, ${0.18 + warn * 0.25})`;
        ctx.strokeStyle = `rgba(250, 204, 21, ${0.55 + warn * 0.4})`;
      } else {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
      }
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.stroke();

      // Wall-mounted camera emitter housing
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(s.x - 4, s.y - 3, 8, 6);
      ctx.fillStyle = isHit ? '#ef4444' : warn > 0.3 ? '#facc15' : '#38bdf8';
      ctx.fillRect(s.x - 2, s.y - 1, 4, 2);
    } else if (s.type === 'slide') {
      // Rail track line across the carriage
      ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.fillRect(s.minX, s.y - 2, s.maxX - s.minX + s.w, 2);
      ctx.fillRect(s.minX, s.y + s.h, s.maxX - s.minX + s.w, 2);

      // Sliding laser band
      if (isHit) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.5)';
      } else if (warn > 0) {
        ctx.fillStyle = `rgba(250, 204, 21, ${0.2 + warn * 0.25})`;
      } else {
        ctx.fillStyle = 'rgba(244, 63, 94, 0.24)';
      }
      ctx.fillRect(s.x, s.y, s.w, s.h);

      ctx.strokeStyle = isHit
        ? '#ff5a5a'
        : warn > 0.3
          ? '#facc15'
          : '#fb7185';
      ctx.lineWidth = 1;
      ctx.strokeRect(s.x + 0.5, s.y + 0.5, s.w - 1, s.h - 1);

      // Emitter nodes at top and bottom rails
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(s.x + 1, s.y - 3, s.w - 2, 4);
      ctx.fillRect(s.x + 1, s.y + s.h - 1, s.w - 2, 4);
      ctx.fillStyle = isHit ? '#ef4444' : warn > 0.3 ? '#facc15' : '#fb7185';
      ctx.fillRect(s.x + 3, s.y - 2, s.w - 6, 2);
      ctx.fillRect(s.x + 3, s.y + s.h, s.w - 6, 2);
    }
  }
}
