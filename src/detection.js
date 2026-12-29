import { CARRIAGE } from './carriage.js';

const floorLeft = CARRIAGE.x + CARRIAGE.wallThickness;
const floorTop = CARRIAGE.y + CARRIAGE.wallThickness;

const CAR_ZONES = {
  1: [
    {
      id: 'c1-left',
      x: floorLeft + 88,
      y: CARRIAGE.aisleY - 4,
      w: 44,
      h: CARRIAGE.aisleHeight + 8,
    },
    {
      id: 'c1-mid',
      x: floorLeft + 206,
      y: floorTop + 42,
      w: 42,
      h: 58,
    },
    {
      id: 'c1-right',
      x: floorLeft + 314,
      y: CARRIAGE.aisleY - 4,
      w: 46,
      h: CARRIAGE.aisleHeight + 8,
    },
  ],
  2: [
    {
      id: 'c2-left',
      x: floorLeft + 62,
      y: CARRIAGE.aisleY - 6,
      w: 48,
      h: CARRIAGE.aisleHeight + 12,
    },
    {
      id: 'c2-upper',
      x: floorLeft + 150,
      y: floorTop + 38,
      w: 44,
      h: 62,
    },
    {
      id: 'c2-lower',
      x: floorLeft + 236,
      y: floorTop + 60,
      w: 44,
      h: 64,
    },
    {
      id: 'c2-right',
      x: floorLeft + 322,
      y: CARRIAGE.aisleY - 6,
      w: 44,
      h: CARRIAGE.aisleHeight + 12,
    },
  ],
  3: [
    {
      id: 'c3-1',
      x: floorLeft + 52,
      y: CARRIAGE.aisleY - 8,
      w: 52,
      h: CARRIAGE.aisleHeight + 16,
    },
    {
      id: 'c3-2',
      x: floorLeft + 138,
      y: floorTop + 34,
      w: 48,
      h: 72,
    },
    {
      id: 'c3-3',
      x: floorLeft + 216,
      y: floorTop + 52,
      w: 48,
      h: 76,
    },
    {
      id: 'c3-4',
      x: floorLeft + 296,
      y: CARRIAGE.aisleY - 8,
      w: 52,
      h: CARRIAGE.aisleHeight + 16,
    },
  ],
  4: [
    {
      id: 'c4-1',
      x: floorLeft + 44,
      y: CARRIAGE.aisleY - 10,
      w: 54,
      h: CARRIAGE.aisleHeight + 20,
    },
    {
      id: 'c4-2',
      x: floorLeft + 122,
      y: floorTop + 26,
      w: 52,
      h: 82,
    },
    {
      id: 'c4-3',
      x: floorLeft + 196,
      y: floorTop + 48,
      w: 52,
      h: 82,
    },
    {
      id: 'c4-4',
      x: floorLeft + 272,
      y: floorTop + 26,
      w: 52,
      h: 84,
    },
    {
      id: 'c4-5',
      x: floorLeft + 340,
      y: CARRIAGE.aisleY - 10,
      w: 42,
      h: CARRIAGE.aisleHeight + 20,
    },
  ],
  5: [
    {
      id: 'c5-1',
      x: floorLeft + 42,
      y: CARRIAGE.aisleY - 8,
      w: 48,
      h: CARRIAGE.aisleHeight + 16,
    },
    {
      id: 'c5-2',
      x: floorLeft + 114,
      y: floorTop + 26,
      w: 46,
      h: 72,
    },
    {
      id: 'c5-3',
      x: floorLeft + 186,
      y: floorTop + 56,
      w: 48,
      h: 72,
    },
    {
      id: 'c5-4',
      x: floorLeft + 258,
      y: floorTop + 26,
      w: 46,
      h: 72,
    },
    {
      id: 'c5-5',
      x: floorLeft + 324,
      y: CARRIAGE.aisleY - 8,
      w: 46,
      h: CARRIAGE.aisleHeight + 16,
    },
  ],
};

export function getZonesForCar(carNumber) {
  return CAR_ZONES[carNumber] || CAR_ZONES[1];
}

export function isPlayerCaught(playerBox, carNumber = 1) {
  const zones = getZonesForCar(carNumber);
  for (const z of zones) {
    if (
      playerBox.x < z.x + z.w &&
      playerBox.x + playerBox.w > z.x &&
      playerBox.y < z.y + z.h &&
      playerBox.y + playerBox.h > z.y
    ) {
      return z;
    }
  }
  return null;
}

export function drawDetectionZones(ctx, carNumber = 1, triggeredZone = null) {
  const zones = getZonesForCar(carNumber);

  for (const z of zones) {
    const isTriggered = triggeredZone && triggeredZone.id === z.id;

    ctx.fillStyle = isTriggered
      ? 'rgba(220, 48, 48, 0.52)'
      : 'rgba(235, 168, 52, 0.26)';
    ctx.fillRect(z.x, z.y, z.w, z.h);

    // Subtle striped caution ticks inside the static zone
    ctx.fillStyle = isTriggered
      ? 'rgba(255, 110, 110, 0.25)'
      : 'rgba(255, 215, 110, 0.16)';
    for (let sx = z.x + 2; sx < z.x + z.w - 2; sx += 8) {
      ctx.fillRect(sx, z.y + 2, 2, z.h - 4);
    }

    ctx.strokeStyle = isTriggered
      ? 'rgba(255, 90, 90, 0.95)'
      : 'rgba(245, 190, 70, 0.78)';
    ctx.lineWidth = 1;
    ctx.strokeRect(z.x + 0.5, z.y + 0.5, z.w - 1, z.h - 1);
  }
}
