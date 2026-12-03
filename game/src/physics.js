import { CAR } from './config.js';
import { nearestProgress, pointAt } from './track.js';

export function createCar(track, slot, spec) {
  const gridDistance = -28 - Math.floor(slot / 2) * 58;
  const lateral = slot % 2 === 0 ? -27 : 27;
  const base = pointAt(track, gridDistance);
  const normal = base.angle + Math.PI / 2;
  return {
    ...spec,
    x: base.x + Math.cos(normal) * lateral,
    y: base.y + Math.sin(normal) * lateral,
    angle: base.angle,
    vx: 0,
    vy: 0,
    speed: 0,
    steerVisual: 0,
    drift: 0,
    scrape: 0,
    progress: gridDistance,
    progressIndex: base.index,
    lap: 1,
    finished: false,
    finishTime: null,
    offTrack: false,
    aiOffset: lateral * .55,
    aiPhase: slot * 1.73
  };
}

export function updateCar(car, controls, dt, track, raceTime) {
  const forwardX = Math.cos(car.angle);
  const forwardY = Math.sin(car.angle);
  const rightX = -forwardY;
  const rightY = forwardX;
  let forwardSpeed = car.vx * forwardX + car.vy * forwardY;
  let sideSpeed = car.vx * rightX + car.vy * rightY;

  if (controls.throttle) forwardSpeed += CAR.acceleration * dt;
  if (controls.brake) {
    if (forwardSpeed > 8) forwardSpeed -= CAR.brake * dt;
    else forwardSpeed -= CAR.acceleration * .55 * dt;
  }
  const max = controls.throttle ? CAR.maxSpeed : CAR.maxSpeed * .82;
  forwardSpeed = Math.max(-CAR.reverseSpeed, Math.min(max, forwardSpeed));

  const speedRatio = Math.min(1, Math.abs(forwardSpeed) / 210);
  const steer = controls.steer || 0;
  car.steerVisual += (steer - car.steerVisual) * Math.min(1, dt * 12);
  if (Math.abs(forwardSpeed) > 4) {
    const direction = forwardSpeed >= 0 ? 1 : -1;
    car.angle += steer * CAR.steering * speedRatio * direction * dt * (controls.handbrake ? 1.18 : 1);
  }

  const grip = controls.handbrake ? CAR.driftGrip : CAR.grip;
  sideSpeed *= Math.exp(-grip * dt);
  car.drift = Math.min(1, Math.abs(sideSpeed) / 150 + (controls.handbrake && Math.abs(steer) > .2 ? .35 : 0));

  const nearest = nearestProgress(track, car.x, car.y, car.progressIndex);
  car.progressIndex = nearest.index;
  car.offTrack = nearest.distanceFromCenter > track.width / 2 + 8;
  const drag = car.offTrack ? CAR.offTrackDrag : CAR.drag;
  forwardSpeed *= Math.exp(-drag * dt * (controls.throttle ? .35 : 1));

  const newForwardX = Math.cos(car.angle);
  const newForwardY = Math.sin(car.angle);
  car.vx = newForwardX * forwardSpeed + -newForwardY * sideSpeed;
  car.vy = newForwardY * forwardSpeed + newForwardX * sideSpeed;
  car.x += car.vx * dt;
  car.y += car.vy * dt;
  car.speed = Math.hypot(car.vx, car.vy);
  car.scrape = Math.max(0, car.scrape - dt * 2.2);
  updateProgress(car, nearest, track, raceTime);
}

function updateProgress(car, nearest, track, raceTime) {
  const previous = car.progress;
  let current = nearest.distance;
  const lapBase = Math.floor(previous / track.total) * track.total;
  let absolute = lapBase + current;
  if (absolute < previous - track.total * .5) absolute += track.total;
  if (absolute > previous + track.total * .5) absolute -= track.total;
  if (absolute < previous - 4 && car.speed > 20) absolute = previous;
  car.progress = absolute;
  car.lap = Math.max(1, Math.min(3, Math.floor(car.progress / track.total) + 1));
  if (!car.finished && car.progress >= track.total * 3) {
    car.finished = true;
    car.finishTime = raceTime;
    car.lap = 3;
  }
}

export function collideCars(cars) {
  for (let i = 0; i < cars.length; i++) {
    for (let j = i + 1; j < cars.length; j++) {
      const a = cars[i];
      const b = cars[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const min = CAR.radius * 1.72;
      if (dist > 0 && dist < min) {
        const push = (min - dist) / 2;
        const nx = dx / dist;
        const ny = dy / dist;
        a.x -= nx * push; a.y -= ny * push;
        b.x += nx * push; b.y += ny * push;
        a.vx -= nx * 18; a.vy -= ny * 18;
        b.vx += nx * 18; b.vy += ny * 18;
        a.scrape = 1; b.scrape = 1;
      }
    }
  }
}

export function racePosition(cars, car) {
  return [...cars].sort((a, b) => b.progress - a.progress).indexOf(car) + 1;
}
