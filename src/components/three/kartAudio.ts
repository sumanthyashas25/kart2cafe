import { AudioSettings, DEFAULT_SETTINGS } from './gameState';
import { SurfaceType } from './trackEnvironment';

/**
 * Multi-channel Procedural Web Audio Engine for KART 2 CAFÉ:
 *  - Authentic continuous single-speed 4-stroke combustion synthesizer (RPM tracked)
 *  - Independent Master, Engine, Environment, SFX & Music gain buses
 *  - Surface-specific audio: asphalt scrub, serrated kerb rumble, gravel crunch, grass brush
 *  - Strictly waits for explicit user gesture before initializing AudioContext
 */
export class KartAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private engineBusGain: GainNode | null = null;
  private envBusGain: GainNode | null = null;
  private sfxBusGain: GainNode | null = null;
  private musicBusGain: GainNode | null = null;

  private engineOscMain: OscillatorNode | null = null;
  private engineOscHarmonic: OscillatorNode | null = null;
  private engineOscSub: OscillatorNode | null = null;
  private engineOscWhirr: OscillatorNode | null = null;
  private idleLfo: OscillatorNode | null = null;
  private idleLfoGain: GainNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private exhaustBodyFilter: BiquadFilterNode | null = null;
  private engineGain: GainNode | null = null;

  private screechSource: AudioBufferSourceNode | null = null;
  private screechFilter: BiquadFilterNode | null = null;
  private screechGain: GainNode | null = null;

  private kerbOsc: OscillatorNode | null = null;
  private kerbGain: GainNode | null = null;

  private windSource: AudioBufferSourceNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;

  private musicPadOsc1: OscillatorNode | null = null;
  private musicPadOsc2: OscillatorNode | null = null;

  private noiseBuffer: AudioBuffer | null = null;
  private isInitialized = false;
  private settings: AudioSettings = { ...DEFAULT_SETTINGS.audio };
  private isPaused = false;

  private createSaturationCurve(amount = 22): Float32Array<ArrayBuffer> {
    const samples = 1024;
    const buffer = new ArrayBuffer(samples * 4);
    const curve = new Float32Array(buffer);
    const deg = Math.PI / 180;
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }

  public init(): void {
    if (this.isInitialized) {
      if (this.ctx && this.ctx.state === 'suspended' && !this.isPaused) {
        void this.ctx.resume();
      }
      return;
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      this.ctx = ctx;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.12;
      compressor.connect(ctx.destination);

      const master = ctx.createGain();
      master.gain.value = this.settings.muted ? 0 : this.settings.master * 0.55;
      master.connect(compressor);
      this.masterGain = master;

      const engineBus = ctx.createGain();
      engineBus.gain.value = this.settings.engine;
      engineBus.connect(master);
      this.engineBusGain = engineBus;

      const envBus = ctx.createGain();
      envBus.gain.value = this.settings.environment;
      envBus.connect(master);
      this.envBusGain = envBus;

      const sfxBus = ctx.createGain();
      sfxBus.gain.value = this.settings.sfx;
      sfxBus.connect(master);
      this.sfxBusGain = sfxBus;

      const musicBus = ctx.createGain();
      musicBus.gain.value = this.settings.music * 0.14;
      musicBus.connect(master);
      this.musicBusGain = musicBus;

      // 1. 4-Stroke Single-Speed Kart Combustion Chain
      const shaper = ctx.createWaveShaper();
      shaper.curve = this.createSaturationCurve(20);
      shaper.oversample = '2x';

      const exhaustBody = ctx.createBiquadFilter();
      exhaustBody.type = 'peaking';
      exhaustBody.frequency.value = 138;
      exhaustBody.Q.value = 1.6;
      exhaustBody.gain.value = 6.0;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 280;
      filter.Q.value = 2.4;

      const engGain = ctx.createGain();
      engGain.gain.value = 0.0;

      const oscMain = ctx.createOscillator();
      oscMain.type = 'sawtooth';
      oscMain.frequency.value = 32;

      const oscHarmonic = ctx.createOscillator();
      oscHarmonic.type = 'sawtooth';
      oscHarmonic.frequency.value = 48;
      oscHarmonic.detune.value = 8;

      const oscSub = ctx.createOscillator();
      oscSub.type = 'triangle';
      oscSub.frequency.value = 16;

      const oscWhirr = ctx.createOscillator();
      oscWhirr.type = 'sine';
      oscWhirr.frequency.value = 96;

      const whirrGain = ctx.createGain();
      whirrGain.gain.value = 0.12;

      const idleLfo = ctx.createOscillator();
      idleLfo.type = 'triangle';
      idleLfo.frequency.value = 7.2;
      const idleLfoGain = ctx.createGain();
      idleLfoGain.gain.value = 2.0;
      idleLfo.connect(idleLfoGain);
      idleLfoGain.connect(oscMain.frequency);

      oscMain.connect(shaper);
      oscHarmonic.connect(shaper);
      oscSub.connect(shaper);
      oscWhirr.connect(whirrGain);
      whirrGain.connect(shaper);

      shaper.connect(exhaustBody);
      exhaustBody.connect(filter);
      filter.connect(engGain);
      engGain.connect(engineBus);

      oscMain.start();
      oscHarmonic.start();
      oscSub.start();
      oscWhirr.start();
      idleLfo.start();

      this.engineOscMain = oscMain;
      this.engineOscHarmonic = oscHarmonic;
      this.engineOscSub = oscSub;
      this.engineOscWhirr = oscWhirr;
      this.idleLfo = idleLfo;
      this.idleLfoGain = idleLfoGain;
      this.exhaustBodyFilter = exhaustBody;
      this.engineFilter = filter;
      this.engineGain = engGain;

      // 2. White Noise Buffer for Tire Scrub / Gravel / Grass / Wind
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = noiseBuffer;

      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = noiseBuffer;
      noiseSrc.loop = true;

      const screechFilter = ctx.createBiquadFilter();
      screechFilter.type = 'bandpass';
      screechFilter.frequency.value = 1300;
      screechFilter.Q.value = 4.6;

      const screechGain = ctx.createGain();
      screechGain.gain.value = 0;

      noiseSrc.connect(screechFilter);
      screechFilter.connect(screechGain);
      screechGain.connect(envBus);
      noiseSrc.start();

      this.screechSource = noiseSrc;
      this.screechFilter = screechFilter;
      this.screechGain = screechGain;

      // 3. Serrated FIA Kerb Rumble Channel
      const kerbOsc = ctx.createOscillator();
      kerbOsc.type = 'square';
      kerbOsc.frequency.value = 48;
      const kerbLp = ctx.createBiquadFilter();
      kerbLp.type = 'lowpass';
      kerbLp.frequency.value = 180;
      const kerbGain = ctx.createGain();
      kerbGain.gain.value = 0;
      kerbOsc.connect(kerbLp);
      kerbLp.connect(kerbGain);
      kerbGain.connect(envBus);
      kerbOsc.start();
      this.kerbOsc = kerbOsc;
      this.kerbGain = kerbGain;

      // 4. Wind Rush Channel
      const windSrc = ctx.createBufferSource();
      windSrc.buffer = noiseBuffer;
      windSrc.loop = true;

      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.value = 460;
      windFilter.Q.value = 0.85;

      const windGain = ctx.createGain();
      windGain.gain.value = 0;

      windSrc.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(envBus);
      windSrc.start();

      this.windSource = windSrc;
      this.windFilter = windFilter;
      this.windGain = windGain;

      // 5. Subtle Warm Motorsport Ambient Drone (Music Channel)
      const pad1 = ctx.createOscillator();
      pad1.type = 'sine';
      pad1.frequency.value = 55; // A1
      const pad2 = ctx.createOscillator();
      pad2.type = 'triangle';
      pad2.frequency.value = 82.41; // E2
      const padFilter = ctx.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.value = 160;
      pad1.connect(padFilter);
      pad2.connect(padFilter);
      padFilter.connect(musicBus);
      pad1.start();
      pad2.start();
      this.musicPadOsc1 = pad1;
      this.musicPadOsc2 = pad2;

      this.isInitialized = true;
    } catch {
      // Web Audio blocked or unavailable
    }
  }

  public applySettings(next: AudioSettings): void {
    this.settings = { ...next };
    if (!this.ctx || !this.isInitialized) return;
    const now = this.ctx.currentTime;
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(
        next.muted || this.isPaused ? 0 : next.master * 0.55,
        now,
        0.04
      );
    }
    if (this.engineBusGain) this.engineBusGain.gain.setTargetAtTime(next.engine, now, 0.04);
    if (this.envBusGain) this.envBusGain.gain.setTargetAtTime(next.environment, now, 0.04);
    if (this.sfxBusGain) this.sfxBusGain.gain.setTargetAtTime(next.sfx, now, 0.04);
    if (this.musicBusGain) this.musicBusGain.gain.setTargetAtTime(next.music * 0.14, now, 0.08);
  }

  public setMuted(muted: boolean): void {
    this.applySettings({ ...this.settings, muted });
  }

  public setPaused(paused: boolean): void {
    this.isPaused = paused;
    if (!this.ctx || !this.isInitialized) return;
    const now = this.ctx.currentTime;
    if (paused) {
      this.engineGain?.gain.setTargetAtTime(0, now, 0.03);
      this.screechGain?.gain.setTargetAtTime(0, now, 0.03);
      this.kerbGain?.gain.setTargetAtTime(0, now, 0.03);
      this.windGain?.gain.setTargetAtTime(0, now, 0.03);
    } else if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.applySettings(this.settings);
  }

  /**
   * Updates continuous single-speed 4-stroke kart combustion pitch and surface audio.
   */
  public updateTelemetry(
    rpmNorm: number,
    speedNorm: number,
    throttle: number,
    driftIntensity: number,
    surface: SurfaceType
  ): void {
    if (
      !this.isInitialized ||
      !this.ctx ||
      this.isPaused ||
      !this.engineOscMain ||
      !this.engineOscHarmonic ||
      !this.engineOscSub ||
      !this.engineOscWhirr ||
      !this.engineFilter ||
      !this.engineGain
    ) {
      return;
    }

    if (this.ctx.state === 'suspended' && !this.settings.muted) {
      void this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    const r = Math.max(0, Math.min(1.1, rpmNorm));
    const sp = Math.max(0, Math.min(1.2, speedNorm));

    // Continuous 4-stroke single-speed RPM pitch (31Hz idle -> ~102Hz flat-out)
    const basePitch = 31 + r * 68 + throttle * 5.5;
    this.engineOscMain.frequency.setTargetAtTime(basePitch, now, 0.03);
    this.engineOscHarmonic.frequency.setTargetAtTime(basePitch * 1.5, now, 0.03);
    this.engineOscSub.frequency.setTargetAtTime(basePitch * 0.5, now, 0.03);
    this.engineOscWhirr.frequency.setTargetAtTime(basePitch * 3.1, now, 0.03);

    if (this.idleLfoGain) {
      this.idleLfoGain.gain.setTargetAtTime(sp < 0.08 ? 2.1 : 0.35, now, 0.08);
    }
    if (this.exhaustBodyFilter) {
      this.exhaustBodyFilter.frequency.setTargetAtTime(125 + basePitch * 0.65, now, 0.05);
    }

    const cutoff = 230 + r * 950 + throttle * 340;
    this.engineFilter.frequency.setTargetAtTime(Math.min(2200, cutoff), now, 0.04);

    const engLevel = 0.12 + r * 0.14 + throttle * 0.07;
    this.engineGain.gain.setTargetAtTime(engLevel, now, 0.04);

    // Surface Tire Scrub / Gravel / Grass audio
    if (this.screechFilter && this.screechGain) {
      if (surface === 'gravel' && sp > 0.06) {
        this.screechFilter.frequency.setTargetAtTime(240 + sp * 140, now, 0.04);
        this.screechFilter.Q.setTargetAtTime(1.4, now, 0.04);
        this.screechGain.gain.setTargetAtTime(Math.min(0.28, sp * 0.34), now, 0.04);
      } else if (surface === 'grass' && sp > 0.06) {
        this.screechFilter.frequency.setTargetAtTime(420 + sp * 180, now, 0.04);
        this.screechFilter.Q.setTargetAtTime(2.0, now, 0.04);
        this.screechGain.gain.setTargetAtTime(Math.min(0.20, sp * 0.24), now, 0.04);
      } else {
        this.screechFilter.frequency.setTargetAtTime(1320 + sp * 420, now, 0.04);
        this.screechFilter.Q.setTargetAtTime(5.2, now, 0.04);
        this.screechGain.gain.setTargetAtTime(Math.min(0.16, driftIntensity * 0.24), now, 0.04);
      }
    }

    // Serrated FIA Kerb Rumble
    if (this.kerbOsc && this.kerbGain) {
      if (surface === 'kerb' && sp > 0.12) {
        this.kerbOsc.frequency.setTargetAtTime(34 + sp * 36, now, 0.03);
        this.kerbGain.gain.setTargetAtTime(Math.min(0.14, sp * 0.16), now, 0.03);
      } else {
        this.kerbGain.gain.setTargetAtTime(0, now, 0.04);
      }
    }

    // Wind Rush
    if (this.windFilter && this.windGain) {
      const windLevel = Math.max(0, sp - 0.20) * 0.15;
      this.windFilter.frequency.setTargetAtTime(360 + sp * 580, now, 0.06);
      this.windGain.gain.setTargetAtTime(windLevel, now, 0.06);
    }
  }

  public playCountdownBeep(isLightsOut: boolean): void {
    if (!this.isInitialized || !this.ctx || !this.sfxBusGain || this.settings.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(isLightsOut ? 784 : 440, now);
    osc2.frequency.setValueAtTime(isLightsOut ? 1174.66 : 880, now);

    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (isLightsOut ? 0.42 : 0.16));

    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(this.sfxBusGain);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + (isLightsOut ? 0.45 : 0.18));
    osc2.stop(now + (isLightsOut ? 0.45 : 0.18));
  }

  public playUiClick(): void {
    if (!this.isInitialized || !this.ctx || !this.sfxBusGain || this.settings.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.045);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(g);
    g.connect(this.sfxBusGain);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  public playCollision(intensity = 0.8): void {
    if (!this.isInitialized || !this.ctx || !this.sfxBusGain || this.settings.muted) return;
    const now = this.ctx.currentTime;

    const thud = this.ctx.createOscillator();
    const thudGain = this.ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(112, now);
    thud.frequency.exponentialRampToValueAtTime(34, now + 0.16);
    thudGain.gain.setValueAtTime(Math.min(0.45, 0.34 * intensity), now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    thud.connect(thudGain);
    thudGain.connect(this.sfxBusGain);
    thud.start(now);
    thud.stop(now + 0.19);

    if (this.noiseBuffer) {
      const crunch = this.ctx.createBufferSource();
      crunch.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 380;
      bp.Q.value = 1.4;
      const cg = this.ctx.createGain();
      cg.gain.setValueAtTime(Math.min(0.32, 0.24 * intensity), now);
      cg.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      crunch.connect(bp);
      bp.connect(cg);
      cg.connect(this.sfxBusGain);
      crunch.start(now);
      crunch.stop(now + 0.15);
    }
  }

  public playLapChime(isBestOrFinish: boolean): void {
    if (!this.isInitialized || !this.ctx || !this.sfxBusGain || this.settings.muted) return;
    const notes = isBestOrFinish ? [523.25, 659.25, 783.99, 1046.5] : [523.25, 783.99];
    const now = this.ctx.currentTime;
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxBusGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);
      gain.gain.setValueAtTime(0.18, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.22);
      osc.connect(gain);
      gain.connect(this.sfxBusGain);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.24);
    });
  }

  public dispose(): void {
    try {
      this.engineOscMain?.stop();
      this.engineOscHarmonic?.stop();
      this.engineOscSub?.stop();
      this.engineOscWhirr?.stop();
      this.idleLfo?.stop();
      this.screechSource?.stop();
      this.kerbOsc?.stop();
      this.windSource?.stop();
      this.musicPadOsc1?.stop();
      this.musicPadOsc2?.stop();
      void this.ctx?.close();
    } catch {
      // ignore cleanup errors
    }
    this.isInitialized = false;
  }
}
