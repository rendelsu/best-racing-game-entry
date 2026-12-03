import { COLORS, RACE, VIEW } from './config.js';
import { trackBounds } from './track.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = COLORS.panel;
  ctx.strokeStyle = 'rgba(255,255,255,.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.stroke();
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  const tenth = Math.floor((seconds % 1) * 10);
  return `${m}:${s}.${tenth}`;
}

export function drawHud(ctx, state) {
  const player = state.player;
  panel(ctx, 22, 20, 300, 112);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 34px Arial';
  ctx.fillText(`LAP ${player.lap}/${RACE.laps}`, 42, 62);
  ctx.font = '700 24px Arial';
  ctx.fillText(`POS ${state.position}/6`, 42, 96);
  ctx.font = '600 20px Arial';
  ctx.fillText(formatTime(state.raceTime), 178, 96);

  panel(ctx, VIEW.width - 292, 20, 270, 112);
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.gold;
  ctx.font = '900 54px Arial';
  ctx.fillText(String(Math.round(player.speed * .36)), VIEW.width - 92, 76);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 22px Arial';
  ctx.fillText('km/h', VIEW.width - 42, 76);
  ctx.font = '600 18px Arial';
  ctx.fillText(player.offTrack ? 'OFF TRACK' : player.drift > .45 ? 'DRIFT' : 'ON LINE', VIEW.width - 42, 106);
  ctx.textAlign = 'left';

  drawMinimap(ctx, state);
  drawProgress(ctx, state);
  if (state.mode === 'countdown') drawCenter(ctx, String(Math.ceil(state.countdown)), 'Get ready');
  if (state.mode === 'racing' && state.goTimer > 0) drawCenter(ctx, 'GO!', 'Brake early for the hairpin');
  if (state.mode === 'paused') drawCenter(ctx, 'PAUSED', 'Press P or Pause to resume');
  if (state.mode === 'finished') drawFinish(ctx, state);
  if (state.mode === 'menu') drawCenter(ctx, 'READY?', 'Press Start race or Enter');
}

function drawProgress(ctx, state) {
  const total = state.track.total * RACE.laps;
  const x = 350;
  const y = VIEW.height - 42;
  const w = VIEW.width - 700;
  panel(ctx, x - 14, y - 18, w + 28, 34);
  ctx.fillStyle = 'rgba(255,255,255,.25)';
  ctx.fillRect(x, y, w, 8);
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(x, y, w * Math.max(0, Math.min(1, state.player.progress / total)), 8);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 15px Arial';
  ctx.fillText('RACE PROGRESS', x, y - 4);
}

function drawMinimap(ctx, state) {
  const b = trackBounds(state.track);
  const x = VIEW.width - 292;
  const y = 150;
  const w = 270;
  const h = 190;
  panel(ctx, x, y, w, h);
  const scale = Math.min((w - 34) / (b.maxX - b.minX), (h - 34) / (b.maxY - b.minY));
  const ox = x + 17 - b.minX * scale;
  const oy = y + 17 - b.minY * scale;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 7;
  ctx.beginPath();
  state.track.points.forEach((p, i) => {
    const px = ox + p.x * scale;
    const py = oy + p.y * scale;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.stroke();
  const start = state.track.points[0];
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(ox + start.x * scale - 5, oy + start.y * scale - 5, 10, 10);
  for (const car of state.cars) {
    ctx.fillStyle = car === state.player ? '#ffffff' : car.color;
    ctx.beginPath();
    ctx.arc(ox + car.x * scale, oy + car.y * scale, car === state.player ? 6 : 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 16px Arial';
  ctx.fillText('COASTLINE LOOP', x + 18, y + 28);
}

function drawCenter(ctx, title, subtitle) {
  panel(ctx, VIEW.width / 2 - 210, VIEW.height / 2 - 96, 420, 150);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.gold;
  ctx.font = '900 64px Arial';
  ctx.fillText(title, VIEW.width / 2, VIEW.height / 2 - 18);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 22px Arial';
  ctx.fillText(subtitle, VIEW.width / 2, VIEW.height / 2 + 24);
  ctx.textAlign = 'left';
}

function drawFinish(ctx, state) {
  panel(ctx, VIEW.width / 2 - 270, VIEW.height / 2 - 132, 540, 220);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.gold;
  ctx.font = '900 54px Arial';
  ctx.fillText(state.position === 1 ? 'YOU WIN!' : `FINISHED P${state.position}`, VIEW.width / 2, VIEW.height / 2 - 54);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 26px Arial';
  ctx.fillText(`Time ${formatTime(state.player.finishTime || state.raceTime)}`, VIEW.width / 2, VIEW.height / 2 - 8);
  ctx.font = '600 21px Arial';
  ctx.fillText('Press R or Restart for another race', VIEW.width / 2, VIEW.height / 2 + 34);
  ctx.textAlign = 'left';
}
