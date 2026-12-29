import {
  VIRTUAL_WIDTH,
  VIRTUAL_HEIGHT,
  updateCarriage,
  drawCarriage,
} from './carriage.js';
import { createPlayer, updatePlayer, drawPlayer, getHitbox } from './player.js';
import {
  updateDetection,
  isPlayerCaught,
  drawDetectionZones,
} from './detection.js';
import {
  isPlayerHidden,
  drawSeatShadows,
  drawLockers,
  drawHiddenBadge,
} from './hiding.js';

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

let player = createPlayer();
let gameState = 'playing'; // 'playing' | 'caught'
let triggeredZone = null;
let hiddenSource = null;
let lastTime = 0;

function resetGame() {
  player = createPlayer();
  gameState = 'playing';
  triggeredZone = null;
  hiddenSource = null;
}

window.addEventListener('keydown', (e) => {
  if (gameState === 'caught' && (e.code === 'KeyR' || e.code === 'Enter')) {
    resetGame();
  }
});

canvas.addEventListener('click', () => {
  if (gameState === 'caught') {
    resetGame();
  }
});

function update(dt) {
  if (gameState === 'playing') {
    updateCarriage(dt);
    updateDetection(dt);
    updatePlayer(player, dt);

    const playerBox = getHitbox(player);
    hiddenSource = isPlayerHidden(playerBox);

    if (!hiddenSource) {
      const hit = isPlayerCaught(playerBox);
      if (hit) {
        gameState = 'caught';
        triggeredZone = hit;
      }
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

  drawCarriage(ctx);
  drawSeatShadows(ctx);
  drawDetectionZones(ctx, triggeredZone);
  drawPlayer(ctx, player, Boolean(hiddenSource));
  drawLockers(ctx);

  if (hiddenSource && gameState === 'playing') {
    drawHiddenBadge(ctx, VIRTUAL_WIDTH);
  }

  if (gameState === 'caught') {
    ctx.fillStyle = 'rgba(15, 10, 14, 0.72)';
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

    ctx.fillStyle = '#ff5a5a';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CAUGHT!', VIRTUAL_WIDTH / 2, VIRTUAL_HEIGHT / 2 - 6);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '12px monospace';
    ctx.fillText(
      'Press R / Enter or click to retry',
      VIRTUAL_WIDTH / 2,
      VIRTUAL_HEIGHT / 2 + 18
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
