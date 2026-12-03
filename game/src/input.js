export function createInput() {
  const keys = new Set();
  const down = (event) => {
    keys.add(event.key.toLowerCase());
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(event.key.toLowerCase())) event.preventDefault();
  };
  const up = (event) => keys.delete(event.key.toLowerCase());
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  return {
    read() {
      return {
        throttle: keys.has('w') || keys.has('arrowup') ? 1 : 0,
        brake: keys.has('s') || keys.has('arrowdown') ? 1 : 0,
        steer: (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0),
        handbrake: keys.has(' '),
        pause: keys.has('p'),
        restart: keys.has('r'),
        start: keys.has('enter')
      };
    }
  };
}
