// VOIDBLOOM entry point: canvas setup, the game loop, state transitions and
// the deterministic screenshot staging used by shots.js.
import { CONFIG } from './config.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { createWorld, startRun, updateWorld } from './world.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const input = new Input(canvas);
const sounds = new SoundBank();
const world = createWorld(20261201);

let scale = 1;
let lastStatus = '';

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  scale = Math.min(canvas.width / CONFIG.width, canvas.height / CONFIG.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - CONFIG.width * scale) / 2, (canvas.height - CONFIG.height * scale) / 2);
}

function announce() {
  const text = world.state === 'playing'
    ? `Score ${world.score}, wave ${world.wave}, ${world.lives} lives left.`
    : world.state === 'over'
      ? `Game over. Final score ${world.score}.`
      : world.state === 'title'
        ? 'VOIDBLOOM. Press Enter to play.'
        : '';
  if (text && text !== lastStatus) {
    statusLine.textContent = text;
    lastStatus = text;
  }
}

function handleKeys() {
  if (input.wasPressed('m')) sounds.toggleMute();
  if (input.wasPressed('p') && (world.state === 'playing' || world.state === 'paused')) {
    world.state = world.state === 'playing' ? 'paused' : 'playing';
  }
  if (input.wasPressed('r') && world.state !== 'title') {
    sounds.ensure();
    startRun(world);
  }
  if (world.state === 'title' && (input.wasPressed('enter') || input.clicked)) {
    sounds.ensure();
    startRun(world);
  }
  if (world.state === 'over' && (input.wasPressed('enter') || input.clicked)) {
    sounds.ensure();
    startRun(world);
  }
  if (world.state === 'playing' || world.state === 'waveBreak') {
    sounds.ensure();
  }
}

// A screenshot staging query (?shot=start|play|end&seed=N) puts the game in
// a fixed, deterministic scene and renders one frame: the screenshots are
// real renders of this game's own code, never edited or borrowed.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  const seed = Number(params.get('seed') ?? 7);
  resize();
  stageShot(world, shot, seed);
  render(ctx, world);
  window.__shotReady = true;
} else {
  window.addEventListener('resize', resize);
  resize();
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    handleKeys();
    if (world.state === 'playing' || world.state === 'waveBreak') {
      updateWorld(world, input, sounds, dt, scale);
    } else if (world.state === 'title' || world.state === 'over') {
      world.time += dt;
      if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 26);
    }
    render(ctx, world);
    announce();
    input.endFrame();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
