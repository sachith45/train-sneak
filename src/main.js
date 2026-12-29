import {
  VIRTUAL_WIDTH,
  VIRTUAL_HEIGHT,
  updateCarriage,
  drawCarriage,
} from './carriage.js';
import { createPlayer, updatePlayer, drawPlayer } from './player.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

canvas.width = VIRTUAL_WIDTH;
canvas.height = VIRTUAL_HEIGHT;
ctx.imageSmoothingEnabled = false;

function resizeCanvas() {
  const scaleX = window.innerWidth / VIRTUAL_WIDTH;
  const scaleY = window.innerHeight / VIRTUAL_HEIGHT;
  const scale = Math.min(scaleX, scaleY);

  // Keep slight margin around the viewport
  const fitScale = scale * 0.96;
  canvas.style.width = `${Math.floor(VIRTUAL_WIDTH * fitScale)}px`;
  canvas.style.height = `${Math.floor(VIRTUAL_HEIGHT * fitScale)}px`;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const player = createPlayer();
let lastTime = 0;

function update(dt) {
  updateCarriage(dt);
  updatePlayer(player, dt);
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
  drawPlayer(ctx, player);
}

function gameLoop(timestamp) {
  const dt = lastTime ? Math.min((timestamp - lastTime) / 1000, 0.1) : 0;
  lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
