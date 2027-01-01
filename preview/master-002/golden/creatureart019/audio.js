// creatureart019/audio.js
// LIVE WORLD ENGINE — MASTER-019D
// Independent Zero-Asset Procedural WebAudio Spatial Sound Engine.
// Supports: dragon_breath, wing_flap, werewolf_howl, cloak_rustle, armor_clink, magic_chime, spirit_whisper.
// Enforces strict concurrency cap (maxVoices = 6) for iPhone Safari.

export const SOUND_TYPES_019D = Object.freeze([
  'dragon_breath',
  'wing_flap',
  'werewolf_howl',
  'cloak_rustle',
  'armor_clink',
  'magic_chime',
  'spirit_whisper'
]);

export class CreatureAudio019D {
  constructor({ maxVoices = 6, maxDistance = 65 } = {}) {
    this.maxVoices = maxVoices;
    this.maxDistance = maxDistance;
    this.activeVoices = 0;
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (typeof window === 'undefined') return false;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    if (!this.ctx) this.ctx = new AC();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return true;
  }

  play(soundType, worldPos, listenerPos) {
    if (this.muted || this.creatureVolume===0 || !this.ctx || this.ctx.state !== 'running') return false;
    if (this.activeVoices >= this.maxVoices) return false;

    const dx = (worldPos?.[0] || 0) - (listenerPos?.[0] || 0);
    const dz = (worldPos?.[2] || 0) - (listenerPos?.[2] || 0);
    const dist = Math.hypot(dx, dz);
    if (dist > this.maxDistance) return false;

    const gainVal = Math.max(0.02, 1 - dist / this.maxDistance) * 0.25 * (this.creatureVolume??1);
    const panVal = Math.max(-1, Math.min(1, dx / 24));
    const now = this.ctx.currentTime;

    const gain = this.ctx.createGain();
    const pan = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
    gain.gain.setValueAtTime(0.001, now);
    if (pan) {
      pan.pan.setValueAtTime(panVal, now);
      gain.connect(pan);
      pan.connect(this.ctx.destination);
    } else {
      gain.connect(this.ctx.destination);
    }

    let duration = 0.6;
    const osc = this.ctx.createOscillator();
    if (soundType === 'dragon_breath') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(75, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 1.1);
      duration = 1.1;
    } else if (soundType === 'wing_flap') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.35);
      duration = 0.35;
    } else if (soundType === 'werewolf_howl') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.55);
      osc.frequency.exponentialRampToValueAtTime(195, now + 1.45);
      duration = 1.45;
    } else if (soundType === 'cloak_rustle') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.25);
      duration = 0.25;
    } else if (soundType === 'armor_clink') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.16);
      duration = 0.16;
    } else if (soundType === 'magic_chime') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(990, now + 0.55);
      duration = 0.55;
    } else {
      // spirit_whisper
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(540, now + 0.75);
      duration = 0.75;
    }

    gain.gain.linearRampToValueAtTime(gainVal, now + Math.min(0.12, duration * 0.3));
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    this.activeVoices++;
    osc.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      osc.disconnect();
      gain.disconnect();
      if (pan) pan.disconnect();
    };
    osc.start(now);
    osc.stop(now + duration + 0.02);
    return true;
  }

  dispose() {
    if (this.ctx) {
      this.ctx.close();
      this.ctx = null;
    }
    this.activeVoices = 0;
  }
}
