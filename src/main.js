import {
  VIRTUAL_WIDTH,
  VIRTUAL_HEIGHT,
  CARRIAGE,
  SEAT_RECTS,
  getThemeForCar,
  updateCarriage,
  drawCarriage,
} from './carriage.js';
import { createPlayer, updatePlayer, drawPlayer, getHitbox } from './player.js';
import { isPlayerCaught, drawDetectionZones } from './detection.js';
import {
  LOCKERS,
  isPlayerHidden,
  drawSeatShadows,
  drawLockers,
} from './hiding.js';
import { CAR_TIME_LIMITS, createHudState, drawHud } from './hud.js';
import { createCartsForCar, updateCarts, drawCarts } from './blockers.js';
import {
  createGuardsForCar,
  updateGuards,
  isPlayerSeenByGuard,
  drawGuardCones,
  drawGuards,
} from './guards.js';
import {
  createScannersForCar,
  updateScanners,
  isPlayerScanned,
  drawScanners,
} from './scanners.js';
import {
  MENU_ITEMS,
  loadUnlockedCar,
  saveUnlockedCar,
  drawMainMenu,
  drawLevelSelect,
  drawInstructions,
  getMenuButtonAt,
  getLevelBoxAt,
} from './menu.js';

const TOTAL_CARS = 5;

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

canvas.width = VIRTUAL_WIDTH;
canvas.height = VIRTUAL_HEIGHT;
ctx.imageSmoothingEnabled = false;

function resizeCanvas() {
  const scaleX = window.innerWidth / VIRTUAL_WIDTH;
  const scaleY = window.innerHeight / VIRTUAL_HEIGHT;
  const scale = Math.min(scaleX, scaleY);

  const fitScale = scale * 0.96;
  canvas.style.width = `${Math.floor(VIRTUAL_WIDTH * fitScale)}px`;
  canvas.style.height = `${Math.floor(VIRTUAL_HEIGHT * fitScale)}px`;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Exit goal zone right in front of the right vestibule door
const EXIT_ZONE = {
  x: CARRIAGE.x + CARRIAGE.width - CARRIAGE.wallThickness - 14,
  y: Math.round(CARRIAGE.y + CARRIAGE.height / 2 - 20),
  w: 14,
  h: 40,
};

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

let unlockedCar = loadUnlockedCar(TOTAL_CARS);
let menuIndex = 0;
let levelSelectCar = 1;
let player = createPlayer();
let hud = createHudState();
let carts = createCartsForCar(hud.carNumber);
let guards = createGuardsForCar(hud.carNumber);
let scanners = createScannersForCar(hud.carNumber);
// 'menu' | 'levels' | 'instructions' | 'playing' | 'paused' | 'caught' | 'timeout' | 'win' | 'victory'
let gameState = 'menu';
let triggeredZone = null;
let caughtGuard = null;
let hitScanner = null;
let hiddenSource = null;
let wasHidden = false;
let hideScoreAcc = 0;
let lastScoreBreakdown = null;
let lastLoseReason = '';
let lastTime = 0;

function startCar(carNumber) {
  player = createPlayer();
  hud.carNumber = Math.max(1, Math.min(carNumber, TOTAL_CARS));
  carts = createCartsForCar(hud.carNumber);
  guards = createGuardsForCar(hud.carNumber);
  scanners = createScannersForCar(hud.carNumber);
  hud.timeLeft = CAR_TIME_LIMITS[hud.carNumber] || 75;
  gameState = 'playing';
  triggeredZone = null;
  caughtGuard = null;
  hitScanner = null;
  hiddenSource = null;
  wasHidden = false;
  hideScoreAcc = 0;
  lastScoreBreakdown = null;
  lastLoseReason = '';
}

function resetGame(nextCar = false) {
  if (nextCar && hud.carNumber < TOTAL_CARS) {
    startCar(hud.carNumber + 1);
  } else {
    hud.score = 0;
    startCar(nextCar ? 1 : hud.carNumber);
  }
}

function isEndState() {
  return (
    gameState === 'caught' ||
    gameState === 'timeout' ||
    gameState === 'win' ||
    gameState === 'victory'
  );
}

function getCanvasPos(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * VIRTUAL_WIDTH,
    y: ((e.clientY - rect.top) / rect.height) * VIRTUAL_HEIGHT,
  };
}

function activateMenuItem(index) {
  if (index === 0) {
    hud.score = 0;
    startCar(1);
  } else if (index === 1) {
    levelSelectCar = unlockedCar;
    gameState = 'levels';
  } else if (index === 2) {
    gameState = 'instructions';
  }
}

window.addEventListener('keydown', (e) => {
  if (gameState === 'menu') {
    if (e.code === 'ArrowUp' || e.code === 'KeyW') {
      menuIndex = (menuIndex - 1 + MENU_ITEMS.length) % MENU_ITEMS.length;
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      menuIndex = (menuIndex + 1) % MENU_ITEMS.length;
    } else if (e.code === 'Enter' || e.code === 'Space') {
      e.preventDefault();
      activateMenuItem(menuIndex);
    }
    return;
  }

  if (gameState === 'levels') {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      levelSelectCar = Math.max(1, levelSelectCar - 1);
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      levelSelectCar = Math.min(TOTAL_CARS, levelSelectCar + 1);
    } else if (e.code === 'Enter' || e.code === 'Space') {
      e.preventDefault();
      if (levelSelectCar <= unlockedCar) {
        hud.score = 0;
        startCar(levelSelectCar);
      }
    } else if (e.code === 'Escape') {
      gameState = 'menu';
    }
    return;
  }

  if (gameState === 'instructions') {
    if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') {
      e.preventDefault();
      gameState = 'menu';
    }
    return;
  }

  // Toggle pause with P or Escape
  if (e.code === 'KeyP' || e.code === 'Escape') {
    if (gameState === 'playing') {
      gameState = 'paused';
    } else if (gameState === 'paused') {
      gameState = 'playing';
    }
    return;
  }

  if (e.code === 'KeyM' && (gameState === 'paused' || isEndState())) {
    gameState = 'menu';
    return;
  }

  // Instant restart anytime with R, or advance/restart on end screens with Enter/Space
  if (e.code === 'KeyR') {
    resetGame(false);
  } else if (isEndState() && (e.code === 'Enter' || e.code === 'Space')) {
    e.preventDefault();
    resetGame(gameState === 'win');
  }
});

canvas.addEventListener('click', (e) => {
  const pos = getCanvasPos(e);

  if (gameState === 'menu') {
    const idx = getMenuButtonAt(pos.x, pos.y, VIRTUAL_WIDTH);
    if (idx !== -1) {
      menuIndex = idx;
      activateMenuItem(idx);
    }
  } else if (gameState === 'levels') {
    const car = getLevelBoxAt(pos.x, pos.y, VIRTUAL_WIDTH, TOTAL_CARS);
    if (car !== -1 && car <= unlockedCar) {
      hud.score = 0;
      startCar(car);
    }
  } else if (gameState === 'instructions') {
    gameState = 'menu';
  } else if (isEndState()) {
    resetGame(gameState === 'win');
  }
});

function getVisionObstacles() {
  return [...SEAT_RECTS, ...LOCKERS, ...carts];
}

function drawExitZone() {
  ctx.fillStyle = 'rgba(74, 222, 128, 0.28)';
  ctx.fillRect(EXIT_ZONE.x, EXIT_ZONE.y, EXIT_ZONE.w, EXIT_ZONE.h);

  ctx.strokeStyle = 'rgba(110, 231, 183, 0.9)';
  ctx.lineWidth = 1;
  ctx.strokeRect(
    EXIT_ZONE.x + 0.5,
    EXIT_ZONE.y + 0.5,
    EXIT_ZONE.w - 1,
    EXIT_ZONE.h - 1
  );

  ctx.fillStyle = '#86efac';
  ctx.font = 'bold 8px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('EXIT', EXIT_ZONE.x + EXIT_ZONE.w / 2, EXIT_ZONE.y - 4);
}

function drawTutorialBar() {
  const barH = 16;
  const barY = VIRTUAL_HEIGHT - barH;

  ctx.fillStyle = 'rgba(10, 14, 22, 0.88)';
  ctx.fillRect(0, barY, VIRTUAL_WIDTH, barH);
  ctx.fillStyle = '#2a3547';
  ctx.fillRect(0, barY, VIRTUAL_WIDTH, 1);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '8px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    'ARROWS/WASD: Move  |  Hide: Lockers & Shadows  |  Avoid Guards  |  P/Esc: Pause  |  R: Restart',
    VIRTUAL_WIDTH / 2,
    barY + Math.floor(barH / 2) + 1
  );
  ctx.textBaseline = 'alphabetic';
}

function drawEndOverlay(title, color, subtitle, lines = []) {
  ctx.fillStyle = 'rgba(10, 14, 22, 0.84)';
  ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

  const centerY = lines.length > 0 ? VIRTUAL_HEIGHT / 2 - 42 : VIRTUAL_HEIGHT / 2 - 6;

  ctx.fillStyle = color;
  ctx.font = 'bold 26px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(title, VIRTUAL_WIDTH / 2, centerY);

  if (lines.length > 0) {
    let y = centerY + 26;
    ctx.font = '10px monospace';
    for (const [label, value, valColor] of lines) {
      ctx.textAlign = 'right';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(label, VIRTUAL_WIDTH / 2 - 8, y);
      ctx.textAlign = 'left';
      ctx.fillStyle = valColor || '#f8fafc';
      ctx.fillText(value, VIRTUAL_WIDTH / 2 + 8, y);
      y += 16;
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '10px monospace';
    ctx.fillText(subtitle, VIRTUAL_WIDTH / 2, y + 14);
  } else {
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '11px monospace';
    ctx.fillText(subtitle, VIRTUAL_WIDTH / 2, centerY + 24);
  }
}

function update(dt) {
  if (gameState !== 'playing') return;

  hud.timeLeft -= dt;
  if (hud.timeLeft <= 0) {
    hud.timeLeft = 0;
    lastLoseReason = 'TIME EXPIRED';
    gameState = 'timeout';
    return;
  }

  updateCarriage(dt);
  updateCarts(carts, dt);
  updateGuards(guards, dt);
  updateScanners(scanners, dt);
  updatePlayer(player, dt, carts);

  const playerBox = getHitbox(player);
  hiddenSource = isPlayerHidden(playerBox);

  // Reward stealthy play: entry bonus + steady score while hidden
  if (hiddenSource) {
    if (!wasHidden) {
      hud.score += 10;
    }
    hideScoreAcc += dt * 5;
    if (hideScoreAcc >= 1) {
      const gained = Math.floor(hideScoreAcc);
      hud.score += gained;
      hideScoreAcc -= gained;
    }
  } else {
    hideScoreAcc = 0;
  }
  wasHidden = Boolean(hiddenSource);

  if (rectsOverlap(playerBox, EXIT_ZONE)) {
    const base = 100;
    const timeBonus =
      hud.carNumber >= 2 && hud.carNumber <= 4
        ? Math.round(hud.timeLeft * 5)
        : 0;
    const unspottedBonus = 50;
    const carTotal = base + timeBonus + unspottedBonus;
    hud.score += carTotal;
    lastScoreBreakdown = { base, timeBonus, unspottedBonus, carTotal };

    if (hud.carNumber < TOTAL_CARS) {
      unlockedCar = saveUnlockedCar(hud.carNumber + 1, TOTAL_CARS);
      gameState = 'win';
    } else {
      gameState = 'victory';
    }
    return;
  }

  if (!hiddenSource) {
    const hitZone = isPlayerCaught(playerBox, hud.carNumber);
    if (hitZone) {
      lastLoseReason = 'DETECTION ZONE';
      gameState = 'caught';
      triggeredZone = hitZone;
      return;
    }

    const spotGuard = isPlayerSeenByGuard(playerBox, guards, getVisionObstacles());
    if (spotGuard) {
      lastLoseReason = 'SPOTTED BY GUARD';
      gameState = 'caught';
      caughtGuard = spotGuard;
      return;
    }

    const scanned = isPlayerScanned(playerBox, scanners);
    if (scanned) {
      lastLoseReason = 'SCANNER BEAM';
      gameState = 'caught';
      hitScanner = scanned;
    }
  }
}

function drawLightEffects(theme) {
  // Subtle overhead carriage lamp pools down the central aisle
  const lampCount = 4;
  const startX = CARRIAGE.x + 86;
  const stepX = 104;
  const cy = CARRIAGE.aisleY + CARRIAGE.aisleHeight / 2;

  for (let i = 0; i < lampCount; i++) {
    const cx = startX + i * stepX;
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 52);
    grad.addColorStop(0, theme.lampGlow);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(cx - 52, cy - 52, 104, 104);
  }

  // Red alarm detection light radiating around the player when caught
  if (gameState === 'caught') {
    const grad = ctx.createRadialGradient(
      player.x,
      player.y,
      6,
      player.x,
      player.y,
      78
    );
    grad.addColorStop(0, 'rgba(255, 60, 60, 0.45)');
    grad.addColorStop(1, 'rgba(255, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);
  }
}

function render() {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

  const theme = getThemeForCar(hud.carNumber);

  // Exterior backdrop behind the carriage
  ctx.fillStyle = theme.backdrop;
  ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

  // Subtle passing track sleepers outside carriage
  ctx.fillStyle = theme.sleeper;
  for (let i = 0; i < VIRTUAL_WIDTH; i += 24) {
    ctx.fillRect(i, 24, 10, 6);
    ctx.fillRect(i, VIRTUAL_HEIGHT - 30, 10, 6);
  }

  const obstacles = getVisionObstacles();

  drawCarriage(ctx, hud.carNumber);
  drawSeatShadows(ctx);
  drawExitZone();
  drawDetectionZones(ctx, hud.carNumber, triggeredZone);
  drawGuardCones(ctx, guards, obstacles, caughtGuard);
  drawScanners(ctx, scanners, hitScanner);
  drawCarts(ctx, carts);
  drawPlayer(ctx, player, Boolean(hiddenSource));
  drawGuards(ctx, guards);
  drawLockers(ctx);
  drawLightEffects(theme);

  drawHud(ctx, hud, VIRTUAL_WIDTH, Boolean(hiddenSource) && gameState === 'playing');
  drawTutorialBar();

  if (gameState === 'menu') {
    drawMainMenu(ctx, VIRTUAL_WIDTH, VIRTUAL_HEIGHT, menuIndex, unlockedCar, TOTAL_CARS);
  } else if (gameState === 'levels') {
    drawLevelSelect(ctx, VIRTUAL_WIDTH, VIRTUAL_HEIGHT, levelSelectCar, unlockedCar, TOTAL_CARS);
  } else if (gameState === 'instructions') {
    drawInstructions(ctx, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);
  } else if (gameState === 'paused') {
    drawEndOverlay('PAUSED', '#facc15', 'P/Esc: Resume  •  R: Restart  •  M: Menu');
  } else if (gameState === 'timeout' || gameState === 'caught') {
    drawEndOverlay(
      'GAME OVER',
      '#ff5a5a',
      'R/Enter: Retry  •  M: Menu',
      [
        ['CAUSE', lastLoseReason || (gameState === 'timeout' ? 'TIME EXPIRED' : 'SPOTTED'), '#fca5a5'],
        ['CAR', `${hud.carNumber} / ${TOTAL_CARS}`],
        ['SCORE', `${hud.score}`],
      ]
    );
  } else if (gameState === 'win') {
    const b = lastScoreBreakdown || { base: 100, timeBonus: 0, unspottedBonus: 50, carTotal: 150 };
    const lines = [
      ['BASE', `+${b.base}`],
      ['TIME BONUS', b.timeBonus > 0 ? `+${b.timeBonus}` : 'N/A (L2-L4)', b.timeBonus > 0 ? '#86efac' : '#64748b'],
      ['UNSPOTTED', `+${b.unspottedBonus}`, '#7de8c8'],
      ['TOTAL SCORE', `${hud.score}`, '#facc15'],
    ];
    drawEndOverlay(
      `CAR ${hud.carNumber} COMPLETE!`,
      '#4ade80',
      `Enter/Click: Car ${hud.carNumber + 1}  •  M: Menu`,
      lines
    );
  } else if (gameState === 'victory') {
    const b = lastScoreBreakdown || { base: 100, timeBonus: 0, unspottedBonus: 50, carTotal: 150 };
    const lines = [
      ['BASE', `+${b.base}`],
      ['TIME BONUS', b.timeBonus > 0 ? `+${b.timeBonus}` : 'N/A (L2-L4)', b.timeBonus > 0 ? '#86efac' : '#64748b'],
      ['UNSPOTTED', `+${b.unspottedBonus}`, '#7de8c8'],
      ['FINAL SCORE', `${hud.score}`, '#facc15'],
    ];
    drawEndOverlay(
      'FINAL VICTORY!',
      '#4ade80',
      'Enter/Click: Play Again  •  M: Menu',
      lines
    );
  }
}

function gameLoop(timestamp) {
  const dt = lastTime ? Math.min((timestamp - lastTime) / 1000, 0.1) : 0;
  lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
