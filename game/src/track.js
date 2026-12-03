import { TRACK } from './config.js';

const CONTROL_POINTS = [
  [330, 1080], [760, 1080], [1160, 1030], [1500, 930], [1740, 760],
  [1810, 540], [1660, 390], [1430, 470], [1240, 650], [1020, 610],
  [860, 430], [660, 300], [430, 330], [300, 540], [250, 800]
];

function catmull(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return [
    .5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
    .5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
  ];
}

export function buildTrack() {
  const raw = [];
  for (let i = 0; i < CONTROL_POINTS.length; i++) {
    const p0 = CONTROL_POINTS[(i - 1 + CONTROL_POINTS.length) % CONTROL_POINTS.length];
    const p1 = CONTROL_POINTS[i];
    const p2 = CONTROL_POINTS[(i + 1) % CONTROL_POINTS.length];
    const p3 = CONTROL_POINTS[(i + 2) % CONTROL_POINTS.length];
    for (let s = 0; s < TRACK.samplesPerSegment; s++) raw.push(catmull(p0, p1, p2, p3, s / TRACK.samplesPerSegment));
  }
  const points = raw.map(([x, y], i) => {
    const next = raw[(i + 1) % raw.length];
    const prev = raw[(i - 1 + raw.length) % raw.length];
    return { x, y, angle: Math.atan2(next[1] - prev[1], next[0] - prev[0]), distance: 0, curvature: 0 };
  });
  let total = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    a.distance = total;
    total += Math.hypot(b.x - a.x, b.y - a.y);
  }
  for (let i = 0; i < points.length; i++) {
    const prev = points[(i - 3 + points.length) % points.length];
    const next = points[(i + 3) % points.length];
    let diff = next.angle - prev.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    points[i].curvature = Math.abs(diff);
  }
  return { points, total, width: TRACK.width };
}

export function wrapDistance(track, distance) {
  return ((distance % track.total) + track.total) % track.total;
}

export function pointAt(track, distance) {
  const d = wrapDistance(track, distance);
  const pts = track.points;
  let lo = 0;
  let hi = pts.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (pts[mid].distance <= d) lo = mid + 1;
    else hi = mid - 1;
  }
  const i = Math.max(0, hi);
  const a = pts[i];
  const b = pts[(i + 1) % pts.length];
  const seg = (i + 1 < pts.length ? b.distance : track.total) - a.distance || 1;
  const t = (d - a.distance) / seg;
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    angle: a.angle,
    curvature: a.curvature,
    index: i,
    distance: d
  };
}

export function nearestProgress(track, x, y, lastIndex = 0) {
  const pts = track.points;
  let best = null;
  for (let offset = -90; offset <= 90; offset++) {
    const i = (lastIndex + offset + pts.length) % pts.length;
    const p = pts[i];
    const dx = x - p.x;
    const dy = y - p.y;
    const dist2 = dx * dx + dy * dy;
    if (!best || dist2 < best.dist2) best = { index: i, distance: p.distance, dist2, point: p };
  }
  return { ...best, distanceFromCenter: Math.sqrt(best.dist2) };
}

export function trackBounds(track) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of track.points) {
    minX = Math.min(minX, p.x); minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y);
  }
  return { minX, minY, maxX, maxY };
}
