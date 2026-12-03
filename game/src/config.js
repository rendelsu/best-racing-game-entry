export const VIEW = { width: 1280, height: 720 };
export const RACE = { laps: 3, countdownSeconds: 3, finishHoldSeconds: 2 };
export const TRACK = { width: 118, kerb: 13, samplesPerSegment: 18 };
export const CAR = {
  length: 44,
  width: 24,
  radius: 21,
  maxSpeed: 430,
  reverseSpeed: 120,
  acceleration: 285,
  brake: 430,
  drag: 0.55,
  offTrackDrag: 2.4,
  steering: 2.85,
  grip: 7.5,
  driftGrip: 2.1
};
export const COLORS = {
  grass: '#79b657',
  grassDark: '#6aa84d',
  asphalt: '#343a40',
  asphaltLight: '#454d55',
  kerbRed: '#d64545',
  kerbWhite: '#f7f3df',
  line: '#ffffff',
  ink: '#14231b',
  panel: 'rgba(16, 35, 27, .82)',
  gold: '#ffd23f'
};
export const RIVALS = [
  { name: 'Mara', color: '#ef476f', accent: '#ffffff', skill: .965, aggression: .35 },
  { name: 'Jun', color: '#118ab2', accent: '#ffd166', skill: .945, aggression: .55 },
  { name: 'Pia', color: '#06d6a0', accent: '#17301f', skill: .93, aggression: .25 },
  { name: 'Omar', color: '#f78c6b', accent: '#ffffff', skill: .915, aggression: .65 },
  { name: 'Suki', color: '#9b5de5', accent: '#f1fa8c', skill: .9, aggression: .45 }
];
