const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let lastTime = 0;

function update(dt) {
  // Game state updates go here (dt is in seconds)
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Temporary placeholder background & text
  ctx.fillStyle = '#1c222d';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Train Sneak', canvas.width / 2, canvas.height / 2 - 10);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('Game loop running', canvas.width / 2, canvas.height / 2 + 22);
}

function gameLoop(timestamp) {
  const dt = lastTime ? Math.min((timestamp - lastTime) / 1000, 0.1) : 0;
  lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
