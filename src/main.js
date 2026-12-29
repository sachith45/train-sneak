import {
  VIRTUAL_WIDTH,
  VIRTUAL_HEIGHT,
  CARRIAGE,
  SEAT_RECTS,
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

let player = createPlayer();
let hud = createHudState();
let carts = createCartsForCar(hud.carNumber);
let guards = createGuardsForCar(hud.carNumber);
let scanners = createScannersForCar(hud.carNumber);
let gameState = 'playing'; // 'playing' | 'paused' | 'caught' | 'timeout' | 'win' | 'victory'
let triggeredZone = null;
let caughtGuard = null;
let hitScanner = null;
let hiddenSource = null;
let wasHidden = false;
let hideScoreAcc = 0;
let lastTime = 0;

function resetGame(nextCar = false) {
  player = createPlayer();
  if (nextCar && hud.carNumber < TOTAL_CARS) {
    hud.carNumber += 1;
  } else {
    hud.score = 0;
    hud.carNumber = 1;
  }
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
}

function isEndState() {
  return (
    gameState === 'caught' ||
    gameState === 'timeout' ||
    gameState === 'win' ||
    gameState === 'victory'
  );
}

window.addEventListener('keydown', (e) => {
  // Toggle pause with P or Escape
  if (e.code === 'KeyP' || e.code === 'Escape') {
    if (gameState === 'playing') {
      gameState = 'paused';
    } else if (gameState === 'paused') {
      gameState = 'playing';
    }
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

canvas.addEventListener('click', () => {
  if (isEndState()) {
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

function drawEndOverlay(title, color, subtitle) {
  ctx.fillStyle = 'rgba(12, 14, 20, 0.72)';
  ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

  ctx.fillStyle = color;
  ctx.font = 'bold 28px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(title, VIRTUAL_WIDTH / 2, VIRTUAL_HEIGHT / 2 - 6);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '12px monospace';
  ctx.fillText(subtitle, VIRTUAL_WIDTH / 2, VIRTUAL_HEIGHT / 2 + 18);
}

function update(dt) {
  if (gameState !== 'playing') return;

  hud.timeLeft -= dt;
  if (hud.timeLeft <= 0) {
    hud.timeLeft = 0;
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
    const timeBonus = Math.round(hud.timeLeft * 5);
    hud.score += 100 + timeBonus;
    gameState = hud.carNumber >= TOTAL_CARS ? 'victory' : 'win';
    return;
  }

  if (!hiddenSource) {
    const hitZone = isPlayerCaught(playerBox, hud.carNumber);
    if (hitZone) {
      gameState = 'caught';
      triggeredZone = hitZone;
      return;
    }

    const spotGuard = isPlayerSeenByGuard(playerBox, guards, getVisionObstacles());
    if (spotGuard) {
      gameState = 'caught';
      caughtGuard = spotGuard;
      return;
    }

    const scanned = isPlayerScanned(playerBox, scanners);
    if (scanned) {
      gameState = 'caught';
      hitScanner = scanned;
    }
  }
}

function render() {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

  // Exterior backdrop behind the carriage
  ctx.fillStyle = '#131822';
  ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

  // Subtle passing track sleepers outside carriage
  ctx.fillStyle = '#1c2331';
  for (let i = 0; i < VIRTUAL_WIDTH; i += 24) {
    ctx.fillRect(i, 24, 10, 6);
    ctx.fillRect(i, VIRTUAL_HEIGHT - 30, 10, 6);
  }

  const obstacles = getVisionObstacles();

  drawCarriage(ctx);
  drawSeatShadows(ctx);
  drawExitZone();
  drawDetectionZones(ctx, hud.carNumber, triggeredZone);
  drawGuardCones(ctx, guards, obstacles, caughtGuard);
  drawScanners(ctx, scanners, hitScanner);
  drawCarts(ctx, carts);
  drawPlayer(ctx, player, Boolean(hiddenSource));
  drawGuards(ctx, guards);
  drawLockers(ctx);

  drawHud(ctx, hud, VIRTUAL_WIDTH, Boolean(hiddenSource) && gameState === 'playing');
  drawTutorialBar();

  if (gameState === 'paused') {
    drawEndOverlay('PAUSED', '#facc15', 'Press P / Esc to resume  •  R to restart');
  } else if (gameState === 'timeout') {
    drawEndOverlay("TIME'S UP!", '#ff5a5a', 'Press R / Enter / Space or click to restart');
  } else if (gameState === 'caught') {
    drawEndOverlay('CAUGHT!', '#ff5a5a', 'Press R / Enter / Space or click to restart');
  } else if (gameState === 'win') {
    drawEndOverlay(
      `CAR ${hud.carNumber} CLEARED!`,
      '#4ade80',
      `Press Enter / Space or click for Car ${hud.carNumber + 1}`
    );
  } else if (gameState === 'victory') {
    drawEndOverlay('YOU ESCAPED!', '#4ade80', `Final Score: ${hud.score}  •  Press R / Enter to play again`);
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
