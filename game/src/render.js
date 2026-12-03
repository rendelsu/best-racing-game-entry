import { CAR, COLORS, VIEW } from './config.js';
import { pointAt } from './track.js';
import { drawHud } from './hud.js';

export function drawGame(ctx, state) {
  const camera = cameraFor(state);
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  ctx.save();
  ctx.translate(VIEW.width / 2, VIEW.height / 2);
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-camera.x, -camera.y);
  drawGround(ctx, camera);
  drawTrack(ctx, state.track);
  drawFinishLine(ctx, state.track);
  for (const car of state.cars) drawSkid(ctx, car);
  for (const car of state.cars) drawCar(ctx, car, car === state.player);
  ctx.restore();
  drawSpeedLines(ctx, state.player);
  drawHud(ctx, state);
}

function cameraFor(state) {
  const player = state.player;
  const look = 90;
  return {
    x: player.x + Math.cos(player.angle) * look,
    y: player.y + Math.sin(player.angle) * look,
    zoom: state.mode === 'countdown' || state.mode === 'menu' ? .72 : .86
  };
}

function drawGround(ctx, camera) {
  ctx.fillStyle = COLORS.grass;
  ctx.fillRect(camera.x - 1000, camera.y - 700, 2000, 1400);
  ctx.fillStyle = COLORS.grassDark;
  const size = 92;
  const startX = Math.floor((camera.x - 1000) / size) * size;
  const startY = Math.floor((camera.y - 700) / size) * size;
  for (let x = startX; x < camera.x + 1000; x += size) {
    for (let y = startY; y < camera.y + 700; y += size) {
      if (((x / size) + (y / size)) % 2 === 0) ctx.fillRect(x, y, size, size);
    }
  }
  ctx.fillStyle = '#5d9b4a';
  for (let i = 0; i < 90; i++) {
    const x = camera.x - 900 + ((i * 173) % 1800);
    const y = camera.y - 620 + ((i * 271) % 1240);
    ctx.beginPath();
    ctx.arc(x, y, 9 + (i % 5) * 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function pathTrack(ctx, track) {
  ctx.beginPath();
  track.points.forEach((p, i) => {
    if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();
}

function drawTrack(ctx, track) {
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  pathTrack(ctx, track);
  ctx.strokeStyle = COLORS.kerbWhite;
  ctx.lineWidth = track.width + 30;
  ctx.stroke();
  for (let i = 0; i < track.points.length; i += 4) {
    const a = track.points[i];
    const b = track.points[(i + 4) % track.points.length];
    ctx.strokeStyle = (i / 4) % 2 === 0 ? COLORS.kerbRed : COLORS.kerbWhite;
    ctx.lineWidth = track.width + 26;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  pathTrack(ctx, track);
  ctx.strokeStyle = COLORS.asphalt;
  ctx.lineWidth = track.width;
  ctx.stroke();
  pathTrack(ctx, track);
  ctx.strokeStyle = COLORS.asphaltLight;
  ctx.lineWidth = track.width - 22;
  ctx.stroke();
  ctx.setLineDash([26, 34]);
  pathTrack(ctx, track);
  ctx.strokeStyle = 'rgba(255,255,255,.72)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawFinishLine(ctx, track) {
  const p = pointAt(track, 0);
  const normal = p.angle + Math.PI / 2;
  const half = track.width / 2;
  const cells = 10;
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < cells; i++) {
      const along = -half + (i + .5) * (track.width / cells);
      const forward = (row - .5) * 13;
      const x = p.x + Math.cos(normal) * along + Math.cos(p.angle) * forward;
      const y = p.y + Math.sin(normal) * along + Math.sin(p.angle) * forward;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(p.angle);
      ctx.fillStyle = (i + row) % 2 === 0 ? '#ffffff' : '#111111';
      ctx.fillRect(-7, -track.width / cells / 2, 14, track.width / cells);
      ctx.restore();
    }
  }
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle + Math.PI / 2);
  ctx.fillStyle = COLORS.gold;
  ctx.font = '900 24px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('FINISH', 0, -half - 16);
  ctx.restore();
}

function drawSkid(ctx, car) {
  if (car.drift < .25 && car.scrape <= 0) return;
  ctx.save();
  ctx.translate(car.x - Math.cos(car.angle) * 24, car.y - Math.sin(car.angle) * 24);
  ctx.rotate(car.angle);
  ctx.fillStyle = `rgba(20,20,20,${.18 + car.drift * .22})`;
  ctx.fillRect(-26, -13, 34, 5);
  ctx.fillRect(-26, 8, 34, 5);
  ctx.fillStyle = `rgba(255,255,255,${car.drift * .28})`;
  ctx.beginPath();
  ctx.arc(-28, 0, 13 + car.drift * 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCar(ctx, car, isPlayer) {
  ctx.save();
  ctx.translate(car.x, car.y);
  ctx.rotate(car.angle);
  ctx.fillStyle = 'rgba(0,0,0,.28)';
  ctx.beginPath();
  ctx.ellipse(3, 6, CAR.length / 2, CAR.width / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#151515';
  for (const [x, y] of [[-15, -14], [15, -14], [-15, 14], [15, 14]]) ctx.fillRect(x - 5, y - 4, 10, 8);
  ctx.fillStyle = car.color;
  ctx.beginPath();
  ctx.moveTo(CAR.length / 2, 0);
  ctx.lineTo(12, -CAR.width / 2);
  ctx.lineTo(-CAR.length / 2, -CAR.width / 2 + 3);
  ctx.lineTo(-CAR.length / 2, CAR.width / 2 - 3);
  ctx.lineTo(12, CAR.width / 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = car.accent;
  ctx.fillRect(-8, -5, 24, 10);
  ctx.fillStyle = '#dff6ff';
  ctx.fillRect(2, -8, 12, 16);
  ctx.fillStyle = '#222222';
  ctx.fillRect(-CAR.length / 2 - 2, -CAR.width / 2, 6, CAR.width);
  if (isPlayer) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 31, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 15px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(car.name, car.x, car.y - 34);
  ctx.textAlign = 'left';
}

function drawSpeedLines(ctx, player) {
  if (player.speed < 285) return;
  ctx.strokeStyle = `rgba(255,255,255,${Math.min(.35, (player.speed - 285) / 500)})`;
  ctx.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    const y = 70 + i * 54;
    const x = i % 2 === 0 ? 24 : VIEW.width - 120;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 82, y + 8);
    ctx.stroke();
  }
}
