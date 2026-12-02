// VOIDBLOOM tuning: every number that shapes how the game feels, in one place.
export const CONFIG = {
  // Logical playfield; the canvas scales to fit the window.
  width: 960,
  height: 600,
  hudHeight: 54,

  player: {
    radius: 15,
    speed: 330,
    accel: 2600,
    friction: 5.2,
    fireInterval: 0.14,
    bulletSpeed: 640,
    bulletRadius: 4,
    startLives: 3,
    maxLives: 5,
    invulnerableSeconds: 2.0,
    overdriveSeconds: 6.0,
  },

  // Combo: kills inside this window chain the multiplier.
  comboWindow: 2.5,
  comboMax: 8,
  riskDistance: 150, // a kill closer than this pays the Risk Bonus
  riskBonus: 0.5, // +50% score

  pollen: { value: 25, magnetRadius: 130, pickupRadius: 22, lifetime: 9 },
  heart: { dropChance: 0.02 },
  overdrive: { dropChance: 0.03 },

  waves: {
    breakSeconds: 3.0,
    baseCount: 6, // wave n spawns baseCount + n * perWave more blight
    perWave: 3,
    spawnIntervalStart: 1.15,
    spawnIntervalMin: 0.32,
    speedGrowth: 0.06, // +6% enemy speed per wave
    hpGrowth: 0.12, // +12% enemy health per wave (Bulwark only scales fully)
  },

  // Enemy kinds: speed, radius, health, score, colour, behaviour.
  enemies: {
    mote: { speed: 62, radius: 13, hp: 1, score: 100, color: '#ff5d8f', glow: '#ff2e63' },
    darter: { speed: 150, radius: 11, hp: 1, score: 150, color: '#ffb347', glow: '#ff8c00' },
    weaver: { speed: 74, radius: 14, hp: 2, score: 200, color: '#b06bff', glow: '#8a2be2' },
    bulwark: { speed: 34, radius: 30, hp: 8, score: 400, color: '#4dd8ff', glow: '#1899d6' },
  },

  // Wave mix: weights per kind, shifting toward the harder kinds as waves rise.
  mix: [
    { mote: 1.0, darter: 0.0, weaver: 0.0, bulwark: 0.0 },
    { mote: 0.75, darter: 0.25, weaver: 0.0, bulwark: 0.0 },
    { mote: 0.55, darter: 0.3, weaver: 0.15, bulwark: 0.0 },
    { mote: 0.45, darter: 0.3, weaver: 0.2, bulwark: 0.05 },
    { mote: 0.35, darter: 0.3, weaver: 0.25, bulwark: 0.1 },
    { mote: 0.3, darter: 0.3, weaver: 0.25, bulwark: 0.15 },
  ],

  palette: {
    background: '#070312',
    grid: 'rgba(88, 60, 180, 0.16)',
    player: '#7dffd4',
    playerGlow: '#2affc4',
    bullet: '#ffe66d',
    pollen: '#ffd94d',
    heart: '#ff5d8f',
    overdrive: '#7dffd4',
    text: '#f4f1ff',
    dim: '#9d94c9',
    danger: '#ff3b5c',
  },
};
