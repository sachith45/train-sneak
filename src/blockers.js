import { CARRIAGE } from './carriage.js';

const floorLeft = CARRIAGE.x + CARRIAGE.wallThickness;
const floorTop = CARRIAGE.y + CARRIAGE.wallThickness;

// Configurable moving luggage carts per car
export const CART_CONFIGS = {
  1: [
    {
      w: 22,
      h: 14,
      speed: 32,
      loop: false, // ping-pong back and forth
      waypoints: [
        { x: floorLeft + 46, y: CARRIAGE.aisleY + 10 },
        { x: floorLeft + 168, y: CARRIAGE.aisleY + 10 },
      ],
    },
  ],
  2: [
    {
      w: 22,
      h: 14,
      speed: 38,
      loop: false,
      waypoints: [
        { x: floorLeft + 38, y: CARRIAGE.aisleY + 4 },
        { x: floorLeft + 178, y: CARRIAGE.aisleY + 4 },
      ],
    },
    {
      w: 20,
      h: 14,
      speed: 34,
      loop: true,
      waypoints: [
        { x: floorLeft + 270, y: floorTop + 44 },
        { x: floorLeft + 270, y: CARRIAGE.aisleY + 14 },
        { x: floorLeft + 365, y: CARRIAGE.aisleY + 14 },
        { x: floorLeft + 365, y: floorTop + 44 },
      ],
    },
  ],
  3: [
    {
      w: 22,
      h: 14,
      speed: 52,
      loop: false,
      waypoints: [
        { x: floorLeft + 40, y: CARRIAGE.aisleY + 4 },
        { x: floorLeft + 210, y: CARRIAGE.aisleY + 4 },
      ],
    },
    {
      w: 20,
      h: 14,
      speed: 48,
      loop: true,
      waypoints: [
        { x: floorLeft + 240, y: floorTop + 38 },
        { x: floorLeft + 240, y: CARRIAGE.aisleY + 18 },
        { x: floorLeft + 368, y: CARRIAGE.aisleY + 18 },
        { x: floorLeft + 368, y: floorTop + 38 },
      ],
    },
  ],
  4: [
    {
      w: 22,
      h: 14,
      speed: 62,
      loop: false,
      waypoints: [
        { x: floorLeft + 36, y: CARRIAGE.aisleY + 2 },
        { x: floorLeft + 200, y: CARRIAGE.aisleY + 2 },
      ],
    },
    {
      w: 22,
      h: 14,
      speed: 60,
      loop: false,
      waypoints: [
        { x: floorLeft + 368, y: CARRIAGE.aisleY + 18 },
        { x: floorLeft + 180, y: CARRIAGE.aisleY + 18 },
      ],
    },
  ],
  5: [
    {
      w: 22,
      h: 14,
      speed: 58,
      loop: false,
      waypoints: [
        { x: floorLeft + 36, y: CARRIAGE.aisleY + 2 },
        { x: floorLeft + 168, y: CARRIAGE.aisleY + 2 },
      ],
    },
    {
      w: 20,
      h: 14,
      speed: 54,
      loop: true,
      waypoints: [
        { x: floorLeft + 178, y: floorTop + 36 },
        { x: floorLeft + 178, y: CARRIAGE.aisleY + 20 },
        { x: floorLeft + 266, y: CARRIAGE.aisleY + 20 },
        { x: floorLeft + 266, y: floorTop + 36 },
      ],
    },
    {
      w: 22,
      h: 14,
      speed: 60,
      loop: false,
      waypoints: [
        { x: floorLeft + 368, y: CARRIAGE.aisleY + 12 },
        { x: floorLeft + 276, y: CARRIAGE.aisleY + 12 },
      ],
    },
  ],
};

export function createCartsForCar(carNumber) {
  const configs = CART_CONFIGS[carNumber] || CART_CONFIGS[1];
  return configs.map((cfg) => ({
    x: cfg.waypoints[0].x,
    y: cfg.waypoints[0].y,
    w: cfg.w,
    h: cfg.h,
    speed: cfg.speed,
    loop: Boolean(cfg.loop),
    waypoints: cfg.waypoints,
    targetIndex: cfg.waypoints.length > 1 ? 1 : 0,
    dir: 1,
  }));
}

export function updateCarts(carts, dt) {
  for (const cart of carts) {
    if (!cart.waypoints || cart.waypoints.length < 2) continue;

    const target = cart.waypoints[cart.targetIndex];
    const dx = target.x - cart.x;
    const dy = target.y - cart.y;
    const dist = Math.hypot(dx, dy);
    const step = cart.speed * dt;

    if (dist <= step) {
      cart.x = target.x;
      cart.y = target.y;

      if (cart.loop) {
        cart.targetIndex = (cart.targetIndex + 1) % cart.waypoints.length;
      } else {
        if (cart.targetIndex === cart.waypoints.length - 1) cart.dir = -1;
        else if (cart.targetIndex === 0) cart.dir = 1;
        cart.targetIndex += cart.dir;
      }
    } else if (dist > 0) {
      cart.x += (dx / dist) * step;
      cart.y += (dy / dist) * step;
    }
  }
}

export function drawCarts(ctx, carts) {
  for (const c of carts) {
    const x = Math.round(c.x);
    const y = Math.round(c.y);

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.fillRect(x + 1, y + 2, c.w, c.h);

    // Wheels
    ctx.fillStyle = '#141820';
    ctx.fillRect(x + 2, y + c.h - 2, 4, 2);
    ctx.fillRect(x + c.w - 6, y + c.h - 2, 4, 2);

    // Brass cart platform base
    ctx.fillStyle = '#b58d3d';
    ctx.fillRect(x, y + c.h - 5, c.w, 3);
    ctx.fillStyle = '#e0be6e';
    ctx.fillRect(x + 1, y + c.h - 5, c.w - 2, 1);

    // Push handles on ends
    ctx.fillStyle = '#d4b45e';
    ctx.fillRect(x, y + 2, 2, c.h - 6);
    ctx.fillRect(x + c.w - 2, y + 2, 2, c.h - 6);

    // Stacked luggage suitcase (left)
    ctx.fillStyle = '#6e3b2b';
    ctx.fillRect(x + 3, y + 2, 9, c.h - 7);
    ctx.fillStyle = '#8c4e3b';
    ctx.fillRect(x + 4, y + 3, 7, 2);

    // Stacked luggage bag (right)
    ctx.fillStyle = '#2d4a5e';
    ctx.fillRect(x + 12, y + 4, Math.max(4, c.w - 15), c.h - 9);
    ctx.fillStyle = '#406882';
    ctx.fillRect(x + 13, y + 5, Math.max(2, c.w - 17), 1);

    // Leather straps
    ctx.fillStyle = '#2b1b12';
    ctx.fillRect(x + 5, y + 2, 1, c.h - 7);
    ctx.fillRect(x + 9, y + 2, 1, c.h - 7);
  }
}
