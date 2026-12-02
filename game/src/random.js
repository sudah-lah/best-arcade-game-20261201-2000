// Seeded random numbers (mulberry32) so staged screenshot scenes are
// deterministic: the same seed always stages the same arrangement.
export function makeRng(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickWeighted(rng, weights) {
  let total = 0;
  for (const key of Object.keys(weights)) total += weights[key];
  let roll = rng() * total;
  for (const key of Object.keys(weights)) {
    roll -= weights[key];
    if (roll <= 0) return key;
  }
  return Object.keys(weights)[0];
}

export function range(rng, min, max) {
  return min + rng() * (max - min);
}

export function pickEdgePoint(rng, width, height, margin) {
  const side = Math.floor(rng() * 4);
  if (side === 0) return { x: range(rng, margin, width - margin), y: margin };
  if (side === 1) return { x: range(rng, margin, width - margin), y: height - margin };
  if (side === 2) return { x: margin, y: range(rng, margin, height - margin) };
  return { x: width - margin, y: range(rng, margin, height - margin) };
}
