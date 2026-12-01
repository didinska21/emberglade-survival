export function createAudio() {
  let context = null;
  let master = null;
  let muted = false;
  let crackleTimer = null;

  function wake() {
    if (!context) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      context = new AudioContextClass(); master = context.createGain(); master.gain.value = .22; master.connect(context.destination);
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
    return context;
  }
  function tone(frequency, duration, shape = 'sine', volume = .18, slide = 0) {
    const ctx = wake(); if (!ctx || muted) return;
    const oscillator = ctx.createOscillator(); const gain = ctx.createGain();
    oscillator.type = shape; oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
    if (slide) oscillator.frequency.exponentialRampToValueAtTime(Math.max(24, frequency + slide), ctx.currentTime + duration);
    gain.gain.setValueAtTime(.0001, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + .012); gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + duration);
    oscillator.connect(gain); gain.connect(master); oscillator.start(); oscillator.stop(ctx.currentTime + duration + .025);
  }
  function crackle() {
    const ctx = wake(); if (!ctx || muted) return;
    const length = Math.floor(ctx.sampleRate * .07); const buffer = ctx.createBuffer(1, length, ctx.sampleRate); const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * .23));
    const source = ctx.createBufferSource(); const filter = ctx.createBiquadFilter(); const gain = ctx.createGain();
    source.buffer = buffer; filter.type = 'lowpass'; filter.frequency.value = 1000 + Math.random() * 1400; gain.gain.value = .12;
    source.connect(filter); filter.connect(gain); gain.connect(master); source.start();
  }
  function sound(name) {
    if (name !== 'mute') wake();
    switch (name) {
      case 'pickup': tone(690, .12, 'sine', .13, 340); break;
      case 'chop': tone(112, .09, 'triangle', .19, -60); tone(68, .14, 'sine', .08, -30); break;
      case 'craft': tone(440, .14, 'sine', .15, 180); setTimeout(() => tone(660, .18, 'sine', .12, 200), 85); break;
      case 'hit': tone(90, .16, 'square', .17, -45); break;
      case 'kill': tone(260, .22, 'triangle', .13, 370); break;
      case 'howl': tone(180, 1.2, 'sine', .13, -118); break;
      case 'shoot': tone(480, .1, 'triangle', .11, -220); break;
      case 'drain': tone(240, .24, 'sine', .1, -80); break;
      case 'build': tone(310, .11, 'triangle', .12, 140); break;
      case 'error': tone(125, .12, 'square', .1, -25); break;
      case 'crackle': crackle(); break;
      case 'mute': muted = !muted; break;
      default: break;
    }
  }
  function setFire(active) {
    if (active && !crackleTimer) crackleTimer = setInterval(() => sound('crackle'), 520 + Math.random() * 550);
    else if (!active && crackleTimer) { clearInterval(crackleTimer); crackleTimer = null; }
  }
  return { sound, wake, setFire, isMuted: () => muted, toggleMute: () => sound('mute') };
}
