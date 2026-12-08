// Pure Web Audio API sound engine: 1.42x pitch-shifted voice mimicry + acoustic drum kit + playful SFX

class TomAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  // Continuous always-active voice mimicry state
  private micActive = false;
  private mediaStream: MediaStream | null = null;
  private scriptNode: ScriptProcessorNode | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private silenceGain: GainNode | null = null;
  private isSpeakingUser = false;
  private isPlayingBack = false;
  private preRollBuffers: Float32Array[] = [];
  private speechBuffers: Float32Array[] = [];
  private lastLoudTime = 0;
  private speechStartTime = 0;

  private activePlaybackSource: AudioBufferSourceNode | null = null;
  private rafId: number | null = null;
  private lullabyIntervalId: number | null = null;

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopPlayback();
      this.stopLullaby();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public stopPlayback() {
    if (this.activePlaybackSource) {
      try {
        this.activePlaybackSource.stop();
      } catch {
        // already stopped
      }
      this.activePlaybackSource = null;
    }
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.isPlayingBack = false;
  }

  // --- Always-Active Real-Time Voice Mimicry (1.42x pitch) ---
  public async startAlwaysReadyMic(callbacks: {
    onInputLevel: (level: number) => void;
    onSpeechStart: () => void;
    onPlaybackStart: () => void;
    onPlaybackAmplitude: (amp: number) => void;
    onPlaybackEnd: () => void;
  }): Promise<boolean> {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return false;
    }
    this.stopAlwaysReadyMic();

    try {
      const ctx = this.getContext();
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      this.micActive = true;
      this.isSpeakingUser = false;
      this.isPlayingBack = false;
      this.preRollBuffers = [];
      this.speechBuffers = [];

      const source = ctx.createMediaStreamSource(this.mediaStream);
      const processor = ctx.createScriptProcessor(2048, 1, 1);
      const zeroGain = ctx.createGain();
      zeroGain.gain.value = 0;

      source.connect(processor);
      processor.connect(zeroGain);
      zeroGain.connect(ctx.destination);

      this.sourceNode = source;
      this.scriptNode = processor;
      this.silenceGain = zeroGain;

      const SPEECH_THRESHOLD = 0.02;
      const SILENCE_MS = 650;
      const MAX_RECORD_MS = 7000;

      processor.onaudioprocess = (event) => {
        if (!this.micActive || this.isPlayingBack) {
          callbacks.onInputLevel(0);
          return;
        }

        const input = event.inputBuffer.getChannelData(0);
        const chunk = new Float32Array(input.length);
        chunk.set(input);

        let sum = 0;
        for (let i = 0; i < chunk.length; i++) {
          sum += chunk[i] * chunk[i];
        }
        const rms = Math.sqrt(sum / chunk.length);
        const level = Math.min(1, rms * 10);
        callbacks.onInputLevel(level);

        const now = performance.now();

        if (!this.isSpeakingUser) {
          this.preRollBuffers.push(chunk);
          if (this.preRollBuffers.length > 6) {
            this.preRollBuffers.shift();
          }
          if (rms > SPEECH_THRESHOLD) {
            this.isSpeakingUser = true;
            this.speechStartTime = now;
            this.lastLoudTime = now;
            this.speechBuffers = [...this.preRollBuffers];
            this.preRollBuffers = [];
            callbacks.onSpeechStart();
          }
        } else {
          this.speechBuffers.push(chunk);
          if (rms > SPEECH_THRESHOLD * 0.78) {
            this.lastLoudTime = now;
          }
          const silenceElapsed = now - this.lastLoudTime;
          const totalElapsed = now - this.speechStartTime;

          if (silenceElapsed > SILENCE_MS || totalElapsed > MAX_RECORD_MS) {
            const captured = this.speechBuffers;
            this.speechBuffers = [];
            this.isSpeakingUser = false;

            const totalSamples = captured.reduce((acc, b) => acc + b.length, 0);
            if (totalSamples > ctx.sampleRate * 0.2) {
              this.playCapturedMimic(
                captured,
                ctx.sampleRate,
                callbacks.onPlaybackStart,
                callbacks.onPlaybackAmplitude,
                callbacks.onPlaybackEnd
              );
            } else {
              callbacks.onPlaybackEnd();
            }
          }
        }
      };

      return true;
    } catch {
      this.stopAlwaysReadyMic();
      return false;
    }
  }

  private playCapturedMimic(
    chunks: Float32Array[],
    sampleRate: number,
    onStart: () => void,
    onAmplitude: (amp: number) => void,
    onEnd: () => void
  ) {
    const ctx = this.getContext();
    const totalLength = chunks.reduce((sum, c) => sum + c.length, 0);
    if (totalLength === 0) {
      onEnd();
      return;
    }

    const buffer = ctx.createBuffer(1, totalLength, sampleRate);
    const channelData = buffer.getChannelData(0);
    let offset = 0;
    let peak = 0.01;
    for (const c of chunks) {
      for (let i = 0; i < c.length; i++) {
        const abs = Math.abs(c[i]);
        if (abs > peak) peak = abs;
      }
      channelData.set(c, offset);
      offset += c.length;
    }

    const normFactor = Math.min(2.8, 0.78 / peak);
    for (let i = 0; i < channelData.length; i++) {
      channelData[i] = Math.max(-0.98, Math.min(0.98, channelData[i] * normFactor));
    }

    this.stopPlayback();
    this.isPlayingBack = true;
    onStart();

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = 1.42;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;

    const gain = ctx.createGain();
    gain.gain.value = this.muted ? 0 : 1.08;

    source.connect(analyser);
    analyser.connect(gain);
    gain.connect(ctx.destination);

    this.activePlaybackSource = source;
    const dataArray = new Uint8Array(analyser.frequencyBinCount);

    const trackMouth = () => {
      if (!this.isPlayingBack) {
        onAmplitude(0);
        return;
      }
      analyser.getByteTimeDomainData(dataArray);
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) {
        const v = (dataArray[i] - 128) / 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / dataArray.length);
      onAmplitude(Math.min(1, rms * 5.4));
      this.rafId = requestAnimationFrame(trackMouth);
    };

    source.onended = () => {
      this.isPlayingBack = false;
      this.activePlaybackSource = null;
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      onAmplitude(0);
      onEnd();
    };

    source.start(0);
    this.rafId = requestAnimationFrame(trackMouth);
  }

  public stopAlwaysReadyMic() {
    this.micActive = false;
    this.isSpeakingUser = false;
    this.preRollBuffers = [];
    this.speechBuffers = [];

    if (this.scriptNode) {
      this.scriptNode.onaudioprocess = null;
      this.scriptNode.disconnect();
      this.scriptNode = null;
    }
    if (this.sourceNode) {
      this.sourceNode.disconnect();
      this.sourceNode = null;
    }
    if (this.silenceGain) {
      this.silenceGain.disconnect();
      this.silenceGain = null;
    }
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((t) => t.stop());
      this.mediaStream = null;
    }
  }

  // --- Synthesized Acoustic & Playful Sound Effects ---
  public playMeow() {
    if (this.muted) return;
    const ctx = this.getContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(470, now);
    osc.frequency.exponentialRampToValueAtTime(810, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(360, now + 0.45);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, now);
    filter.Q.setValueAtTime(2.2, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.48);
  }

  public playPurr() {
    if (this.muted) return;
    const ctx = this.getContext();
    const now = ctx.currentTime;
    const carrier = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const masterGain = ctx.createGain();
    carrier.type = 'triangle';
    carrier.frequency.setValueAtTime(92, now);
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(26, now);
    lfoGain.gain.setValueAtTime(0.08, now);
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.linearRampToValueAtTime(0.15, now + 0.1);
    masterGain.gain.setValueAtTime(0.15, now + 0.7);
    masterGain.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
    lfo.connect(lfoGain);
    lfoGain.connect(masterGain.gain);
    carrier.connect(masterGain);
    masterGain.connect(ctx.destination);
    lfo.start(now);
    carrier.start(now);
    lfo.stop(now + 1.08);
    carrier.stop(now + 1.08);
  }

  public playStarChime() {
    if (this.muted) return;
    const ctx = this.getContext();
    const now = ctx.currentTime;
    [784, 988, 1175, 1568].forEach((freq, i) => {
      const t = now + i * 0.06;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  public playGiggle() {
    if (this.muted) return;
    const ctx = this.getContext();
    const now = ctx.currentTime;
    [560, 720, 610, 780, 650, 840].forEach((freq, idx) => {
      const t = now + idx * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.2, t + 0.055);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.16, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.08);
    });
  }

  public playBoop() {
    if (this.muted) return;
    const ctx = this.getContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.08);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.17, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playSidekickSqueak() {
    if (this.muted) return;
    const ctx = this.getContext();
    const now = ctx.currentTime;
    [980, 1280].forEach((freq, idx) => {
      const t = now + idx * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.35, t + 0.06);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.15, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.1);
    });
  }

  // Full 4-piece Drum Kit synthesis: Bass, Snare, Floor Tom, Cymbal
  public playDrum(piece: 'bass' | 'snare' | 'tom' | 'cymbal') {
    if (this.muted) return;
    const ctx = this.getContext();
    const now = ctx.currentTime;

    if (piece === 'bass') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.2);
      gain.gain.setValueAtTime(0.48, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.32);
      return;
    }

    if (piece === 'tom') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(88, now + 0.22);
      gain.gain.setValueAtTime(0.36, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.27);
      return;
    }

    if (piece === 'snare') {
      const bufferSize = Math.floor(ctx.sampleRate * 0.18);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.055));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(950, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.28, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);

      const osc = ctx.createOscillator();
      const oGain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.09);
      oGain.gain.setValueAtTime(0.22, now);
      oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(oGain);
      oGain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
      return;
    }

    // Shiny Gold Cymbal crash
    const bufferSize = Math.floor(ctx.sampleRate * 0.8);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.25));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(3600, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.78);
    noise.connect(hp);
    hp.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  public playPlaneWhoosh() {
    if (this.muted) return;
    const ctx = this.getContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.25);
    osc.frequency.exponentialRampToValueAtTime(170, now + 0.55);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(650, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.58);
  }

  public playChomp() {
    if (this.muted) return;
    const ctx = this.getContext();
    const now = ctx.currentTime;
    [0, 0.18, 0.36].forEach((offset) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(330, t);
      osc.frequency.exponentialRampToValueAtTime(140, t + 0.09);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.12);
    });
  }

  public playFireBreath() {
    if (this.muted) return;
    const ctx = this.getContext();
    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.95);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.45));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(1450, now + 0.3);
    filter.frequency.exponentialRampToValueAtTime(320, now + 0.9);
    filter.Q.setValueAtTime(1.4, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.36, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.92);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);

    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(1280, now + 0.18);
    oGain.gain.setValueAtTime(0.16, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(oGain);
    oGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playBrushScrub() {
    if (this.muted) return;
    const ctx = this.getContext();
    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.09);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2400, now);
    bp.Q.setValueAtTime(1.8, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    noise.connect(bp);
    bp.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  public playThermometerBeep() {
    if (this.muted) return;
    const ctx = this.getContext();
    const now = ctx.currentTime;
    [0, 0.15, 0.3].forEach((offset) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1500, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.13, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.1);
    });
  }

  public playHealSparkle() {
    if (this.muted) return;
    const ctx = this.getContext();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const t = now + i * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.16, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  public playCoin() {
    if (this.muted) return;
    const ctx = this.getContext();
    const now = ctx.currentTime;
    [987.77, 1318.51].forEach((freq, idx) => {
      const t = now + idx * 0.06;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  }

  public playZap() {
    if (this.muted) return;
    const ctx = this.getContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.11);
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playLevelUp() {
    if (this.muted) return;
    const ctx = this.getContext();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
      const t = now + i * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  public startLullaby() {
    this.stopLullaby();
    if (this.muted) return;

    const melody = [523.25, 440, 392, 440, 523.25, 587.33, 523.25, 392];
    let step = 0;

    const playNote = () => {
      if (this.muted) return;
      const ctx = this.getContext();
      const now = ctx.currentTime;
      const freq = melody[step % melody.length];
      step++;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.075, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.9);
    };

    playNote();
    this.lullabyIntervalId = window.setInterval(playNote, 780);
  }

  public stopLullaby() {
    if (this.lullabyIntervalId !== null) {
      window.clearInterval(this.lullabyIntervalId);
      this.lullabyIntervalId = null;
    }
  }
}

export const tomAudio = new TomAudioEngine();
