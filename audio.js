/* Meadow Moo — Web Audio Synthesizer + Custom Moo Playback (Public Domain & Local File)
   Compatible with desktop browsers and older iOS Safari (iPhone X / iOS 15-16). */

(function (global) {
  'use strict';

  var AudioCtx = global.AudioContext || global.webkitAudioContext;

  function CowAudio() {
    this.ctx = null;
    this.muted = false;
    this.noiseBuffer = null;

    // Moo source settings: 'synthetic' | 'online' | 'local'
    this.mooMode = 'synthetic';
    this.onlineMoo = null; // { url, title, license, source, format }
    this.localMoo = null;  // { url, name }

    this.mooPlayer = null;
    this.previewPlayer = null;
    this._audioUnlocked = false;
  }

  CowAudio.prototype.unlock = function () {
    if (AudioCtx) {
      if (!this.ctx) {
        try {
          this.ctx = new AudioCtx();
        } catch (e) {
          // Ignore AudioContext init failure
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        try {
          this.ctx.resume();
        } catch (e) {
          // Ignore resume rejection if not inside a direct user gesture
        }
      }
      if (!this.noiseBuffer && this.ctx) {
        this.noiseBuffer = this._createNoiseBuffer();
      }
    }

    // Prime reusable HTML5 Audio element on first gesture for iOS Safari
    if (!this._audioUnlocked && typeof global.Audio === 'function') {
      try {
        if (!this.mooPlayer) {
          this.mooPlayer = new global.Audio();
          this.mooPlayer.preload = 'auto';
        }
        this._audioUnlocked = true;
      } catch (e) {
        // Ignore
      }
    }
  };

  CowAudio.prototype._createNoiseBuffer = function () {
    var sr = this.ctx.sampleRate;
    var length = Math.floor(sr * 0.5);
    var buffer = this.ctx.createBuffer(1, length, sr);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  };

  CowAudio.prototype.setMuted = function (flag) {
    this.muted = !!flag;
    if (this.muted) {
      this.stopPreview();
      if (this.mooPlayer) {
        try { this.mooPlayer.pause(); } catch (e) {}
      }
    }
  };

  CowAudio.prototype.setMooMode = function (mode) {
    if (mode === 'online' || mode === 'local' || mode === 'synthetic') {
      this.mooMode = mode;
    }
  };

  CowAudio.prototype.setOnlineMoo = function (info) {
    this.onlineMoo = info && info.url ? info : null;
  };

  CowAudio.prototype.setLocalMoo = function (info) {
    this.localMoo = info && info.url ? info : null;
  };

  CowAudio.prototype.clearLocalMoo = function () {
    if (this.localMoo && this.localMoo.url && this.localMoo.url.indexOf('blob:') === 0) {
      try {
        if (global.URL && global.URL.revokeObjectURL) {
          global.URL.revokeObjectURL(this.localMoo.url);
        }
      } catch (e) {}
    }
    this.localMoo = null;
  };

  CowAudio.prototype.stopPreview = function () {
    if (this.previewPlayer) {
      try {
        this.previewPlayer.pause();
        this.previewPlayer.currentTime = 0;
      } catch (e) {}
      this.previewPlayer = null;
    }
  };

  CowAudio.prototype.previewMooUrl = function (url, onEnd, onError) {
    this.stopPreview();
    if (!url || typeof global.Audio !== 'function') {
      if (onError) onError('Audio playback is not supported in this browser.');
      return;
    }
    var player = new global.Audio();
    player.preload = 'auto';
    player.src = url;
    this.previewPlayer = player;

    var finished = false;
    var finishOnce = function (cb, arg) {
      if (finished) return;
      finished = true;
      if (cb) cb(arg);
    };

    player.addEventListener('ended', function () {
      finishOnce(onEnd);
    });
    player.addEventListener('error', function () {
      finishOnce(onError, 'Could not play this audio format in your browser.');
    });

    try {
      var p = player.play();
      if (p && typeof p.catch === 'function') {
        p.catch(function () {
          finishOnce(onError, 'Playback failed or format not supported on this device.');
        });
      }
    } catch (e) {
      finishOnce(onError, 'Playback failed.');
    }
  };

  CowAudio.prototype._ready = function () {
    if (this.muted || !AudioCtx) return false;
    this.unlock();
    return !!(this.ctx && this.ctx.state !== 'closed');
  };

  CowAudio.prototype._playExternalMoo = function (url, variant) {
    if (this.muted || !url || typeof global.Audio !== 'function') return false;
    var self = this;
    try {
      if (!this.mooPlayer) {
        this.mooPlayer = new global.Audio();
      }
      var el = this.mooPlayer;
      el.pause();
      if (el.src !== url) {
        el.src = url;
      }
      try { el.currentTime = 0; } catch (e) {}

      // Subtle pitch/speed variation for bull, calf, and morning moos
      var rate = 1.0;
      if (variant === 'bull') {
        rate = 0.78;
      } else if (variant === 'calf') {
        rate = 1.38;
      } else if (variant === 'morning') {
        rate = 1.04;
      } else {
        rate = 0.96 + Math.random() * 0.08;
      }

      try {
        if ('preservesPitch' in el) el.preservesPitch = false;
        if ('webkitPreservesPitch' in el) el.webkitPreservesPitch = false;
        if ('mozPreservesPitch' in el) el.mozPreservesPitch = false;
        el.playbackRate = rate;
      } catch (e) {}

      var playPromise = el.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(function () {
          // Graceful fallback to built-in synthetic moo if network/codec fails
          self.playSyntheticMoo(variant);
        });
      }
      return true;
    } catch (e) {
      return false;
    }
  };

  /* Play moo using the currently selected mode (Synthetic, Public Domain online, or Local File) */
  CowAudio.prototype.playMoo = function (variant) {
    if (this.muted) return;
    this.unlock();

    if (this.mooMode === 'online' && this.onlineMoo && this.onlineMoo.url) {
      if (this._playExternalMoo(this.onlineMoo.url, variant)) return;
    } else if (this.mooMode === 'local' && this.localMoo && this.localMoo.url) {
      if (this._playExternalMoo(this.localMoo.url, variant)) return;
    }

    this.playSyntheticMoo(variant);
  };

  /* Formant-filtered realistic cow / bull / calf synthetic moo */
  CowAudio.prototype.playSyntheticMoo = function (variant) {
    if (!this._ready()) return;
    var ctx = this.ctx;
    var now = ctx.currentTime + 0.01;

    var baseFreq = 138;
    var duration = 1.05;
    var f1Peak = 400;
    var f2Peak = 860;
    var volume = 0.34;

    if (variant === 'bull') {
      baseFreq = 92 + (Math.random() * 10 - 5);
      duration = 1.3;
      f1Peak = 290;
      f2Peak = 640;
      volume = 0.38;
    } else if (variant === 'calf') {
      baseFreq = 265 + (Math.random() * 40 - 20);
      duration = 0.58 + Math.random() * 0.14;
      f1Peak = 560;
      f2Peak = 1280;
      volume = 0.25;
    } else if (variant === 'morning') {
      baseFreq = 150 + Math.random() * 10;
      duration = 1.2;
      f1Peak = 440;
      f2Peak = 920;
      volume = 0.36;
    } else {
      baseFreq = 132 + Math.random() * 22;
      duration = 0.92 + Math.random() * 0.25;
      f1Peak = 380 + Math.random() * 50;
      f2Peak = 820 + Math.random() * 110;
    }

    // Main vocal cords oscillator (sawtooth) + warm sub oscillator (triangle)
    var osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    var osc2 = ctx.createOscillator();
    osc2.type = 'triangle';

    // Pitch contour: gentle lift -> sustain -> warm drop
    osc1.frequency.setValueAtTime(baseFreq * 0.9, now);
    osc1.frequency.linearRampToValueAtTime(baseFreq * 1.12, now + duration * 0.24);
    osc1.frequency.linearRampToValueAtTime(baseFreq * 1.04, now + duration * 0.65);
    osc1.frequency.exponentialRampToValueAtTime(baseFreq * 0.82, now + duration);

    osc2.frequency.setValueAtTime(baseFreq * 0.45, now);
    osc2.frequency.linearRampToValueAtTime(baseFreq * 0.56, now + duration * 0.24);
    osc2.frequency.exponentialRampToValueAtTime(baseFreq * 0.41, now + duration);

    // Gentle vocal vibrato
    var lfo = ctx.createOscillator();
    var lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(variant === 'calf' ? 7.2 : 5.2, now);
    lfoGain.gain.setValueAtTime(baseFreq * 0.025, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc1.frequency);

    // Parallel formant filters ("mm" -> "oo" -> "uh")
    var f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.Q.setValueAtTime(3.2, now);
    f1.frequency.setValueAtTime(f1Peak * 0.65, now);
    f1.frequency.linearRampToValueAtTime(f1Peak, now + duration * 0.22);
    f1.frequency.linearRampToValueAtTime(f1Peak * 0.72, now + duration);

    var f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.Q.setValueAtTime(4.0, now);
    f2.frequency.setValueAtTime(f2Peak * 0.6, now);
    f2.frequency.linearRampToValueAtTime(f2Peak, now + duration * 0.28);
    f2.frequency.linearRampToValueAtTime(f2Peak * 0.68, now + duration);

    var warmth = ctx.createBiquadFilter();
    warmth.type = 'lowpass';
    warmth.frequency.setValueAtTime(1400, now);

    var master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(volume, now + duration * 0.14);
    master.gain.setValueAtTime(volume * 0.92, now + duration * 0.68);
    master.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    var subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.28, now);

    osc1.connect(f1);
    osc1.connect(f2);
    osc2.connect(subGain);
    subGain.connect(f1);

    f1.connect(warmth);
    f2.connect(warmth);
    warmth.connect(master);
    master.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    lfo.start(now);
    osc1.stop(now + duration + 0.04);
    osc2.stop(now + duration + 0.04);
    lfo.stop(now + duration + 0.04);
  };

  CowAudio.prototype.playMilkSquirt = function () {
    if (!this._ready() || !this.noiseBuffer) return;
    var ctx = this.ctx;
    var now = ctx.currentTime + 0.005;

    var src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.setValueAtTime(2.8, now);
    bp.frequency.setValueAtTime(1700 + Math.random() * 450, now);
    bp.frequency.exponentialRampToValueAtTime(850, now + 0.11);

    var gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(ctx.destination);

    src.start(now);
    src.stop(now + 0.13);
  };

  CowAudio.prototype._playNote = function (freq, startTime, duration, type, vol) {
    var ctx = this.ctx;
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(vol || 0.12, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  };

  CowAudio.prototype.playMilkDone = function () {
    if (!this._ready()) return;
    var t = this.ctx.currentTime + 0.01;
    this._playNote(523.25, t, 0.18, 'triangle', 0.14);
    this._playNote(659.25, t + 0.09, 0.18, 'triangle', 0.14);
    this._playNote(783.99, t + 0.18, 0.3, 'triangle', 0.16);
  };

  CowAudio.prototype.playFeed = function () {
    if (!this._ready() || !this.noiseBuffer) return;
    var ctx = this.ctx;
    var now = ctx.currentTime + 0.01;
    for (var i = 0; i < 3; i++) {
      var st = now + i * 0.1;
      var src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(900 + i * 180, st);
      bp.Q.setValueAtTime(1.6, st);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.001, st);
      g.gain.linearRampToValueAtTime(0.14, st + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.08);
      src.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      src.start(st);
      src.stop(st + 0.09);
    }
  };

  CowAudio.prototype.playWater = function () {
    if (!this._ready()) return;
    var t = this.ctx.currentTime + 0.01;
    var freqs = [380, 490, 620, 540];
    for (var i = 0; i < freqs.length; i++) {
      this._playNote(freqs[i], t + i * 0.06, 0.11, 'sine', 0.09);
    }
  };

  CowAudio.prototype.playHappyChime = function () {
    if (!this._ready()) return;
    var t = this.ctx.currentTime + 0.01;
    this._playNote(587.33, t, 0.15, 'sine', 0.1);
    this._playNote(880.0, t + 0.08, 0.22, 'sine', 0.11);
  };

  CowAudio.prototype.playClean = function () {
    if (!this._ready()) return;
    var t = this.ctx.currentTime + 0.01;
    this._playNote(660, t, 0.12, 'triangle', 0.09);
    this._playNote(990, t + 0.07, 0.18, 'triangle', 0.1);
  };

  CowAudio.prototype.playNightChime = function () {
    if (!this._ready()) return;
    var t = this.ctx.currentTime + 0.01;
    this._playNote(523.25, t, 0.35, 'sine', 0.1);
    this._playNote(392.0, t + 0.2, 0.4, 'sine', 0.09);
    this._playNote(329.63, t + 0.42, 0.55, 'sine', 0.08);
  };

  CowAudio.prototype.playMorningChime = function () {
    if (!this._ready()) return;
    var t = this.ctx.currentTime + 0.01;
    this._playNote(392.0, t, 0.18, 'triangle', 0.1);
    this._playNote(493.88, t + 0.1, 0.18, 'triangle', 0.11);
    this._playNote(587.33, t + 0.2, 0.2, 'triangle', 0.12);
    this._playNote(783.99, t + 0.3, 0.35, 'triangle', 0.13);
  };

  CowAudio.prototype.playCalfBorn = function () {
    if (!this._ready()) return;
    var t = this.ctx.currentTime + 0.01;
    var notes = [523.25, 659.25, 783.99, 1046.5];
    for (var i = 0; i < notes.length; i++) {
      this._playNote(notes[i], t + i * 0.1, 0.26, 'triangle', 0.14);
    }
  };

  global.CowAudio = CowAudio;
})(window);
