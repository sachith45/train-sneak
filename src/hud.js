export function createHudState() {
  return {
    score: 0,
    carNumber: 1,
    elapsed: 0,
  };
}

export function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const tenths = Math.floor((seconds % 1) * 10);
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  return `${mm}:${ss}.${tenths}`;
}

export function drawHud(ctx, hud, canvasWidth, hidden = false) {
  const barH = 18;

  // Compact top bar backdrop
  ctx.fillStyle = 'rgba(10, 14, 22, 0.88)';
  ctx.fillRect(0, 0, canvasWidth, barH);
  ctx.fillStyle = '#2a3547';
  ctx.fillRect(0, barH - 1, canvasWidth, 1);

  ctx.font = 'bold 9px monospace';
  ctx.textBaseline = 'middle';
  const y = Math.floor(barH / 2);

  // Score (left)
  ctx.textAlign = 'left';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('SCORE', 12, y);
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(String(hud.score).padStart(5, '0'), 48, y);

  // Car number (center-left)
  ctx.textAlign = 'center';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(`CAR ${String(hud.carNumber).padStart(2, '0')}`, canvasWidth / 2 - (hidden ? 48 : 0), y);

  // Hidden badge slot (center-right when hidden)
  if (hidden) {
    ctx.fillStyle = '#7de8c8';
    ctx.fillText('[HIDDEN]', canvasWidth / 2 + 26, y);
  }

  // Timer (right)
  ctx.textAlign = 'right';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('TIME', canvasWidth - 52, y);
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(formatTime(hud.elapsed), canvasWidth - 12, y);

  ctx.textBaseline = 'alphabetic';
}
