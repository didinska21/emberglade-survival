export function hashSeed(value) {
  const text = String(value ?? 'emberglade');
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export class Random {
  constructor(seed = 7) { this.state = hashSeed(seed) || 1; }
  next() {
    this.state = (this.state + 0x6D2B79F5) | 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  range(min, max) { return min + (max - min) * this.next(); }
  int(min, max) { return Math.floor(this.range(min, max + 1)); }
  pick(list) { return list[Math.floor(this.next() * list.length)]; }
}

export function distance(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
export function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
export function lerp(a, b, amount) { return a + (b - a) * amount; }
