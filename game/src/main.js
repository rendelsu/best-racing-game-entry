import { RACE, RIVALS } from './config.js';
import { buildTrack, pointAt } from './track.js';
import { createInput } from './input.js';
import { collideCars, createCar, racePosition, updateCar } from './physics.js';
import { aiControls } from './ai.js';
import { drawGame } from './render.js';

const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
const input = createInput();
const track = buildTrack();
const playerSpec = { name: 'YOU', color: '#ffd23f', accent: '#17301f', skill: 1, aggression: .5 };
const state = {
  track,
  cars: [],
  player: null,
  mode: 'menu',
  countdown: RACE.countdownSeconds,
  raceTime: 0,
  position: 6,
  goTimer: 0,
  frozen: false,
  lastPause: false,
  lastRestart: false
};

function resetRace(mode = 'countdown') {
  state.cars = [createCar(track, 5, playerSpec), ...RIVALS.map((spec, i) => createCar(track, i, spec))];
  state.player = state.cars[0];
  state.mode = mode;
  state.countdown = RACE.countdownSeconds;
  state.raceTime = 0;
  state.position = racePosition(state.cars, state.player);
}

function placeCar(car, absoluteProgress, lateral = 0, speed = 0) {
  const p = pointAt(track, absoluteProgress);
  const normal = p.angle + Math.PI / 2;
  car.x = p.x + Math.cos(normal) * lateral;
  car.y = p.y + Math.sin(normal) * lateral;
  car.angle = p.angle;
  car.vx = Math.cos(p.angle) * speed;
  car.vy = Math.sin(p.angle) * speed;
  car.speed = speed;
  car.progress = absoluteProgress;
  car.progressIndex = p.index;
  car.lap = Math.max(1, Math.min(RACE.laps, Math.floor(absoluteProgress / track.total) + 1));
  car.offTrack = false;
}

function setupShot(name) {
  resetRace('racing');
  state.frozen = true;
  const corner = track.points.reduce((best, p) => {
    const d = Math.hypot(p.x - 1660, p.y - 390);
    return d < best.d ? { p, d } : best;
  }, { p: track.points[0], d: Infinity }).p;
  if (name === 'cover') {
    state.mode = 'racing';
    state.goTimer = 0;
  } else if (name === 'corner') {
    state.raceTime = 38.4;
    placeCar(state.player, corner.distance - 60, -12, 392);
    state.player.drift = .82;
    state.cars.slice(1).forEach((car, i) => placeCar(car, corner.distance - 120 - i * 58, i % 2 ? 24 : -24, 350 - i * 18));
  } else if (name === 'lap2') {
    state.raceTime = 96.7;
    const base = track.total + track.total * .42;
    placeCar(state.player, base, 10, 421);
    state.cars.slice(1).forEach((car, i) => placeCar(car, base - 90 - i * 74, i % 2 ? -25 : 25, 388 - i * 14));
  } else if (name === 'finish') {
    state.raceTime = 151.2;
    placeCar(state.player, track.total * RACE.laps + 36, 0, 318);
    state.player.finished = true;
    state.player.finishTime = 151.2;
    state.mode = 'finished';
    state.cars.slice(1).forEach((car, i) => placeCar(car, track.total * RACE.laps - 160 - i * 120, i % 2 ? 22 : -22, 330 - i * 12));
  }
  state.position = racePosition(state.cars, state.player);
  drawGame(ctx, state);
}

function startRace() {
  resetRace('countdown');
}

function togglePause() {
  if (state.mode === 'racing') state.mode = 'paused';
  else if (state.mode === 'paused') state.mode = 'racing';
}

document.querySelector('#startBtn').addEventListener('click', startRace);
document.querySelector('#pauseBtn').addEventListener('click', togglePause);
document.querySelector('#restartBtn').addEventListener('click', startRace);
canvas.addEventListener('click', () => canvas.focus());

resetRace('menu');
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) {
  document.body.classList.add('shot');
  setupShot(shot);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(.033, (now - last) / 1000);
  last = now;
  const controls = input.read();
  if (controls.pause && !state.lastPause) togglePause();
  if (controls.restart && !state.lastRestart) startRace();
  if (controls.start && state.mode === 'menu') startRace();
  state.lastPause = controls.pause;
  state.lastRestart = controls.restart;

  if (!state.frozen && state.mode === 'countdown') {
    state.countdown -= dt;
    if (state.countdown <= 0) {
      state.mode = 'racing';
      state.goTimer = .8;
    }
  }
  if (state.goTimer > 0) state.goTimer = Math.max(0, state.goTimer - dt);
  if (!state.frozen && state.mode === 'racing') {
    state.raceTime += dt;
    updateCar(state.player, controls, dt, track, state.raceTime);
    for (const car of state.cars.slice(1)) updateCar(car, aiControls(car, track, state.raceTime, state.player), dt, track, state.raceTime);
    collideCars(state.cars);
    state.position = racePosition(state.cars, state.player);
    if (state.player.finished) state.mode = 'finished';
  }
  drawGame(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
