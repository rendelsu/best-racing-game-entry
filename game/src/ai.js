import { pointAt } from './track.js';

function angleDelta(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function aiControls(car, track, raceTime, player) {
  const lookAhead = 95 + car.speed * .42;
  const targetBase = pointAt(track, car.progress + lookAhead);
  const normal = targetBase.angle + Math.PI / 2;
  const weave = Math.sin(raceTime * .55 + car.aiPhase) * 10;
  const targetX = targetBase.x + Math.cos(normal) * (car.aiOffset + weave);
  const targetY = targetBase.y + Math.sin(normal) * (car.aiOffset + weave);
  const desired = Math.atan2(targetY - car.y, targetX - car.x);
  const delta = angleDelta(desired, car.angle);
  const corner = pointAt(track, car.progress + 190).curvature + pointAt(track, car.progress + 310).curvature;
  const rubberBand = player && !car.finished ? Math.max(.94, Math.min(1.045, 1 + (player.progress - car.progress) / 9000)) : 1;
  const targetSpeed = (car.skill * rubberBand) * (corner > .55 ? 205 : corner > .32 ? 285 : 405);
  return {
    throttle: car.speed < targetSpeed ? 1 : 0,
    brake: car.speed > targetSpeed + 42 ? 1 : 0,
    steer: Math.max(-1, Math.min(1, delta * 2.4)),
    handbrake: corner > .62 && Math.abs(delta) > .55 && car.speed > 230
  };
}
