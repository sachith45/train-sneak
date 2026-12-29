const STORAGE_KEY = 'train_sneak_unlocked';

export const MENU_ITEMS = ['PLAY', 'LEVEL SELECT', 'INSTRUCTIONS'];

export function loadUnlockedCar(totalCars) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = parseInt(raw, 10);
    if (Number.isFinite(parsed) && parsed >= 1) {
      return Math.min(parsed, totalCars);
    }
  } catch {
    // Ignore storage errors (private mode / blocked storage)
  }
  return 1;
}

export function saveUnlockedCar(carNumber, totalCars) {
  const clamped = Math.max(1, Math.min(carNumber, totalCars));
  try {
    const current = loadUnlockedCar(totalCars);
    if (clamped > current) {
      localStorage.setItem(STORAGE_KEY, String(clamped));
      return clamped;
    }
    return current;
  } catch {
    return clamped;
  }
}

export function drawMainMenu(ctx, w, h, selectedIndex, unlockedCar, totalCars) {
  ctx.fillStyle = 'rgba(10, 14, 22, 0.84)';
  ctx.fillRect(0, 0, w, h);

  // Title
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 28px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('TRAIN SNEAK', w / 2, 72);

  ctx.fillStyle = '#facc15';
  ctx.font = '9px monospace';
  ctx.fillText(
    `CARS UNLOCKED: ${unlockedCar} / ${totalCars}`,
    w / 2,
    92
  );

  // Menu buttons
  const btnW = 160;
  const btnH = 26;
  const startY = 118;
  const gap = 34;

  MENU_ITEMS.forEach((label, i) => {
    const bx = Math.round((w - btnW) / 2);
    const by = startY + i * gap;
    const isSel = i === selectedIndex;

    ctx.fillStyle = isSel ? '#2563eb' : 'rgba(30, 41, 59, 0.9)';
    ctx.fillRect(bx, by, btnW, btnH);
    ctx.strokeStyle = isSel ? '#93c5fd' : '#475569';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 0.5, by + 0.5, btnW - 1, btnH - 1);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 11px monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText(isSel ? `> ${label} <` : label, w / 2, by + btnH / 2 + 1);
    ctx.textBaseline = 'alphabetic';
  });

  ctx.fillStyle = '#94a3b8';
  ctx.font = '8px monospace';
  ctx.fillText('UP/DOWN: Select  •  ENTER/CLICK: Confirm', w / 2, h - 22);
}

export function drawLevelSelect(ctx, w, h, selectedCar, unlockedCar, totalCars) {
  ctx.fillStyle = 'rgba(10, 14, 22, 0.9)';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('LEVEL SELECT', w / 2, 62);

  const boxW = 54;
  const boxH = 54;
  const gap = 14;
  const totalW = totalCars * boxW + (totalCars - 1) * gap;
  const startX = Math.round((w - totalW) / 2);
  const startY = 104;

  for (let car = 1; car <= totalCars; car++) {
    const bx = startX + (car - 1) * (boxW + gap);
    const unlocked = car <= unlockedCar;
    const isSel = car === selectedCar;

    ctx.fillStyle = unlocked
      ? isSel
        ? '#1d4ed8'
        : '#1e293b'
      : 'rgba(15, 23, 42, 0.65)';
    ctx.fillRect(bx, startY, boxW, boxH);

    ctx.strokeStyle = unlocked
      ? isSel
        ? '#facc15'
        : '#64748b'
      : '#334155';
    ctx.lineWidth = isSel ? 2 : 1;
    ctx.strokeRect(bx + 0.5, startY + 0.5, boxW - 1, boxH - 1);

    ctx.fillStyle = unlocked ? '#f8fafc' : '#475569';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(`${car}`, bx + boxW / 2, startY + 26);

    ctx.font = '7px monospace';
    ctx.fillStyle = unlocked ? '#86efac' : '#64748b';
    ctx.fillText(unlocked ? 'OPEN' : 'LOCKED', bx + boxW / 2, startY + 42);
  }

  ctx.fillStyle = '#94a3b8';
  ctx.font = '8px monospace';
  ctx.fillText(
    'LEFT/RIGHT: Choose Car  •  ENTER: Start  •  ESC: Back',
    w / 2,
    h - 26
  );
}

export function drawInstructions(ctx, w, h) {
  ctx.fillStyle = 'rgba(10, 14, 22, 0.92)';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 18px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('INSTRUCTIONS', w / 2, 44);

  const lines = [
    ['ARROWS / WASD', 'Move through the train car'],
    ['LOCKERS & SHADOWS', 'Step inside to hide & earn bonus score'],
    ['GUARDS', 'Avoid yellow vision cones (blocked by cover)'],
    ['SCANNERS', 'Watch for warning flashes before they turn'],
    ['LUGGAGE CARTS', 'Solid moving blockers along aisle paths'],
    ['TIMER (75s)', 'Reach the green EXIT before time runs out'],
    ['P / ESC  |  R', 'Pause / Resume  |  Instant Restart'],
  ];

  let y = 78;
  ctx.font = '9px monospace';
  for (const [key, desc] of lines) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#7de8c8';
    ctx.fillText(key, w / 2 - 12, y);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(desc, w / 2 + 8, y);
    y += 22;
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '8px monospace';
  ctx.fillText('Press ESC, ENTER, or click to return', w / 2, h - 22);
}

export function getMenuButtonAt(mx, my, w) {
  const btnW = 160;
  const btnH = 26;
  const startY = 118;
  const gap = 34;
  const bx = Math.round((w - btnW) / 2);

  for (let i = 0; i < MENU_ITEMS.length; i++) {
    const by = startY + i * gap;
    if (mx >= bx && mx <= bx + btnW && my >= by && my <= by + btnH) {
      return i;
    }
  }
  return -1;
}

export function getLevelBoxAt(mx, my, w, totalCars) {
  const boxW = 54;
  const boxH = 54;
  const gap = 14;
  const totalW = totalCars * boxW + (totalCars - 1) * gap;
  const startX = Math.round((w - totalW) / 2);
  const startY = 104;

  for (let car = 1; car <= totalCars; car++) {
    const bx = startX + (car - 1) * (boxW + gap);
    if (mx >= bx && mx <= bx + boxW && my >= startY && my <= startY + boxH) {
      return car;
    }
  }
  return -1;
}
