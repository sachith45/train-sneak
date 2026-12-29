import { CARRIAGE } from './carriage.js';

export const DETECTION_ZONES = [
  {
    id: 'zone-left',
    x: CARRIAGE.x + CARRIAGE.wallThickness + 88,
    y: CARRIAGE.aisleY - 4,
    w: 44,
    h: CARRIAGE.aisleHeight + 8,
  },
  {
    id: 'zone-mid',
    x: CARRIAGE.x + CARRIAGE.wallThickness + 206,
    y: CARRIAGE.y + CARRIAGE.wallThickness + 42,
    w: 42,
    h: 58,
  },
  {
    id: 'zone-right',
    x: CARRIAGE.x + CARRIAGE.wallThickness + 314,
    y: CARRIAGE.aisleY - 4,
    w: 46,
    h: CARRIAGE.aisleHeight + 8,
  },
];

let pulseTime = 0;

export function updateDetection(dt) {
  pulseTime += dt;
}

export function isPlayerCaught(playerBox) {
  for (const z of DETECTION_ZONES) {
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

export function drawDetectionZones(ctx, triggeredZone = null) {
  const pulse = 0.5 + 0.5 * Math.sin(pulseTime * 4);

  for (const z of DETECTION_ZONES) {
    const isTriggered = triggeredZone && triggeredZone.id === z.id;
    const fillAlpha = isTriggered ? 0.52 : 0.22 + pulse * 0.08;
    const strokeAlpha = isTriggered ? 0.95 : 0.65 + pulse * 0.2;

    ctx.fillStyle = isTriggered
      ? `rgba(220, 48, 48, ${fillAlpha})`
      : `rgba(235, 168, 52, ${fillAlpha})`;
    ctx.fillRect(z.x, z.y, z.w, z.h);

    // Subtle striped caution ticks inside the zone
    ctx.fillStyle = isTriggered
      ? 'rgba(255, 110, 110, 0.25)'
      : 'rgba(255, 215, 110, 0.16)';
    for (let sx = z.x + 2; sx < z.x + z.w - 2; sx += 8) {
      ctx.fillRect(sx, z.y + 2, 2, z.h - 4);
    }

    // Crisp dashed/solid pixel border
    ctx.strokeStyle = isTriggered
      ? `rgba(255, 90, 90, ${strokeAlpha})`
      : `rgba(245, 190, 70, ${strokeAlpha})`;
    ctx.lineWidth = 1;
    ctx.strokeRect(z.x + 0.5, z.y + 0.5, z.w - 1, z.h - 1);
  }
}
