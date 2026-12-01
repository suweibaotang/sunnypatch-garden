// Input for Sunnypatch Garden: mouse clicks pick plots and UI buttons,
// keys pick tools (1-5 seeds, W water, H harvest, X weed), WASD/arrows
// walk the gardener, Space ends the day, M mutes, P pauses, H help.
import { CROP_ORDER } from './config.js';
import { plotAt } from './world.js';

export class Input {
  constructor(canvas, game) {
    this.canvas = canvas;
    this.game = game;
    this.mouse = { x: 0, y: 0, down: false };
    this.keys = new Set();
    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
      this.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
    });
    canvas.addEventListener('mousedown', (e) => {
      this.mouse.down = true;
      const r = canvas.getBoundingClientRect();
      const x = (e.clientX - r.left) * (canvas.width / r.width);
      const y = (e.clientY - r.top) * (canvas.height / r.height);
      game.click(x, y);
    });
    window.addEventListener('mouseup', () => { this.mouse.down = false; });
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      this.keys.add(e.code);
      game.key(e.code);
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());
  }

  hoveredPlot(state) {
    return plotAt(state, this.mouse.x, this.mouse.y);
  }
}

// Key bindings shared by game.js: returns the tool a key selects, if any.
// Tools live on Q (watering can), E (harvest basket), X (trowel) and
// 1-5 (seed packets), so WASD stays free for walking the gardener.
export function toolForKey(code) {
  if (code === 'KeyQ') return 'water';
  if (code === 'KeyE') return 'harvest';
  if (code === 'KeyX') return 'weed';
  const digit = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].indexOf(code);
  if (digit >= 0) return `seed:${CROP_ORDER[digit]}`;
  return null;
}

export const MOVE_KEYS = {
  KeyW: [0, -1], ArrowUp: [0, -1],
  KeyS: [0, 1], ArrowDown: [0, 1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0],
  KeyD: [1, 0], ArrowRight: [1, 0],
};
