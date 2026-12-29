/* Meadow Moo — Cow Simulator Engine & 2D Canvas Renderer
   ES5/ES6-safe vanilla JS for wide cross-platform support (PC, Mac, Android, iPhone X / iOS 15-16+). */

(function (global) {
  'use strict';

  var SAVE_KEY = 'meadow_moo_save_v1';

  var CALF_NAMES = [
    'Clover', 'Daisy', 'Buttercup', 'Pippin', 'Maple', 'Moochi',
    'Biscuit', 'Hazel', 'Poppy', 'Oatmeal', 'Willow', 'Pebble',
    'Acorn', 'Meadow', 'Nutmeg', 'Dandelion', 'Sunny', 'Patch'
  ];

  var COW_BREEDS = [
    {
      id: 'holstein',
      name: 'Holstein Friesian',
      perk: '+20% faster milk production',
      base: '#fbf8f1', nightBase: '#9ea6b8',
      stroke: '#d8cfbe', nightStroke: '#525b70',
      spot: '#2d2e36', nightSpot: '#1c202b',
      muzzle: '#f7c6cd', nightMuzzle: '#8f727e',
      nostril: '#9c6670', nightNostril: '#4f3a43',
      earInner: '#f2b6bf', nightEarInner: '#7c616e',
      leg: '#f4efe5', nightLeg: '#9aa2b3',
      tail: '#f2ede2', nightTail: '#8f96a6',
      pattern: 'spots', horns: 'small', shaggy: false,
      milkRate: 1.20, milkPrice: 8, energyDrain: 1.0, careBoost: 1.0, happyBoost: 1.0
    },
    {
      id: 'highland',
      name: 'Scottish Highland',
      perk: 'Cozy shaggy coat (-30% energy & hunger drain)',
      base: '#c96f32', nightBase: '#693c1e',
      stroke: '#9a4d1e', nightStroke: '#422512',
      spot: '#a95522', nightSpot: '#542d15',
      muzzle: '#b87654', nightMuzzle: '#614132',
      nostril: '#5e3522', nightNostril: '#331d13',
      earInner: '#d48d63', nightEarInner: '#6e4934',
      leg: '#b55e28', nightLeg: '#5c3318',
      tail: '#a95522', nightTail: '#542d15',
      pattern: 'shaggy', horns: 'wide', shaggy: true,
      milkRate: 1.0, milkPrice: 8, energyDrain: 0.70, careBoost: 1.0, happyBoost: 1.08
    },
    {
      id: 'jersey',
      name: 'Jersey',
      perk: 'Rich creamy milk (+3 coins/bottle)',
      base: '#d9a46c', nightBase: '#785a3d',
      stroke: '#b3804c', nightStroke: '#4d3926',
      spot: '#a67340', nightSpot: '#593e24',
      muzzle: '#54453d', nightMuzzle: '#2e2623',
      nostril: '#2b221e', nightNostril: '#171210',
      earInner: '#cfa078', nightEarInner: '#6b533e',
      leg: '#cca06e', nightLeg: '#6e563c',
      tail: '#b88551', nightTail: '#61472c',
      pattern: 'fawn', horns: 'curved', shaggy: false,
      milkRate: 1.0, milkPrice: 11, energyDrain: 1.0, careBoost: 1.0, happyBoost: 1.0
    },
    {
      id: 'brown_swiss',
      name: 'Brown Swiss',
      perk: '+15% milk speed & calmer mood',
      base: '#9c8675', nightBase: '#574b44',
      stroke: '#786557', nightStroke: '#3b322d',
      spot: '#7a6657', nightSpot: '#423832',
      muzzle: '#544c47', nightMuzzle: '#2e2a29',
      nostril: '#262220', nightNostril: '#141212',
      earInner: '#d9c6b4', nightEarInner: '#786e67',
      leg: '#8c7666', nightLeg: '#4d413a',
      tail: '#7d6859', nightTail: '#453a33',
      pattern: 'alpine', horns: 'medium', shaggy: false,
      milkRate: 1.15, milkPrice: 8, energyDrain: 0.92, careBoost: 1.0, happyBoost: 1.18
    },
    {
      id: 'belted',
      name: 'Belted Galloway',
      perk: '+25% happiness from brushing & pets',
      base: '#31333b', nightBase: '#1b1d26',
      stroke: '#1f2026', nightStroke: '#101218',
      spot: '#faf7f0', nightSpot: '#9ba3b5',
      muzzle: '#4d4a52', nightMuzzle: '#2a2830',
      nostril: '#1e1d24', nightNostril: '#101014',
      earInner: '#5e5861', nightEarInner: '#343138',
      leg: '#2b2d34', nightLeg: '#171921',
      tail: '#2b2d34', nightTail: '#171921',
      pattern: 'belt', horns: 'none', shaggy: true,
      milkRate: 1.0, milkPrice: 8, energyDrain: 0.95, careBoost: 1.0, happyBoost: 1.25
    },
    {
      id: 'ayrshire',
      name: 'Ayrshire',
      perk: '+15% faster food, water & care recovery',
      base: '#faf5ea', nightBase: '#9ca3b5',
      stroke: '#d6cbb8', nightStroke: '#50586c',
      spot: '#a8442a', nightSpot: '#5c2619',
      muzzle: '#f0b8b5', nightMuzzle: '#8a6b73',
      nostril: '#915b58', nightNostril: '#4c3438',
      earInner: '#ebb1ae', nightEarInner: '#7d6068',
      leg: '#f2ece0', nightLeg: '#949cad',
      tail: '#f0e9dc', nightTail: '#8f97a8',
      pattern: 'speckled', horns: 'lyre', shaggy: false,
      milkRate: 1.05, milkPrice: 8, energyDrain: 1.0, careBoost: 1.15, happyBoost: 1.0
    }
  ];

  var LEGACY_COAT_TO_BREED = ['holstein', 'jersey', 'ayrshire', 'brown_swiss', 'belted'];

  function getBreedById(id) {
    for (var i = 0; i < COW_BREEDS.length; i++) {
      if (COW_BREEDS[i].id === id) return COW_BREEDS[i];
    }
    return COW_BREEDS[0];
  }

  function breedSwatchBackground(breed) {
    if (breed.pattern === 'belt') {
      return 'linear-gradient(90deg, ' + breed.base + ' 32%, ' + breed.spot + ' 32%, ' + breed.spot + ' 68%, ' + breed.base + ' 68%)';
    }
    if (breed.pattern === 'shaggy' || breed.pattern === 'fawn' || breed.pattern === 'alpine') {
      return 'linear-gradient(135deg, ' + breed.base + ' 55%, ' + breed.spot + ' 100%)';
    }
    return 'radial-gradient(circle at 35% 35%, ' + breed.spot + ' 34%, ' + breed.base + ' 36%)';
  }

  function clamp(val, min, max) {
    return val < min ? min : (val > max ? max : val);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpColor(hexA, hexB, t) {
    var a = parseInt(hexA.slice(1), 16);
    var b = parseInt(hexB.slice(1), 16);
    var rA = (a >> 16) & 255, gA = (a >> 8) & 255, bA = a & 255;
    var rB = (b >> 16) & 255, gB = (b >> 8) & 255, bB = b & 255;
    var r = Math.round(lerp(rA, rB, t));
    var g = Math.round(lerp(gA, gB, t));
    var bl = Math.round(lerp(bA, bB, t));
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }

  function defaultState() {
    return {
      cowName: 'Bella',
      cowBreed: 'holstein',
      bullName: 'Barnaby',
      bullGateMode: 'occasional', // 'manual' | 'occasional' | 'frequent'
      day: 1,
      isNight: false,
      milkBottles: 0,
      coins: 25,
      totalCalvesRaised: 0,
      needsMorningMilk: false,
      reservePendingMilk: 0,
      reservePendingCoins: 0,
      upgrades: {
        waterer: false,
        clover: false,
        bell: false
      },
      cow: {
        hunger: 82,
        thirst: 80,
        milk: 52,
        happiness: 84,
        cleanliness: 92,
        energy: 92,
        pregnant: false,
        pregnancyProgress: 0,
        bullCooldown: 18
      },
      calves: [],
      reserveCattle: [],
      manures: [],
      mooSound: {
        mode: 'synthetic',
        online: null,
        localName: '',
        localDataUrl: ''
      }
    };
  }

  function Game() {
    this.audio = new global.CowAudio();
    this.state = this.loadState();

    // Scene runtime (non-persisted visual animation state)
    this.canvas = document.getElementById('pasture-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.width = 640;
    this.height = 360;
    this.time = 0;
    this.nightBlend = this.state.isNight ? 1 : 0;

    // Cow visual physics
    this.cowVis = {
      x: 0.48,
      y: 0.67,
      targetX: 0.48,
      targetY: 0.67,
      facing: 1,
      walkTimer: 3,
      mooTimer: 0,
      mooText: '',
      chewTimer: 0,
      drinkTimer: 0,
      blinkTimer: 2.5,
      isBlinking: false,
      tailPhase: 0,
      nextAmbientMoo: 12 + Math.random() * 10
    };

    // Bull runtime state
    this.bull = {
      active: false,
      phase: 'idle', // 'entering', 'courting', 'leaving'
      x: 1.15,
      y: 0.68,
      facing: -1,
      timer: 0,
      mooTimer: 0
    };

    // Milking mini-game runtime
    this.milking = {
      active: false,
      progress: 0,
      squirtTimer: 0,
      holdInterval: null
    };

    // Ambient sky & pasture particles
    this.clouds = [
      { x: 0.14, y: 0.16, scale: 1.0, speed: 0.008 },
      { x: 0.54, y: 0.12, scale: 1.25, speed: 0.0055 },
      { x: 0.84, y: 0.21, scale: 0.85, speed: 0.01 }
    ];
    this.stars = [];
    for (var i = 0; i < 42; i++) {
      this.stars.push({
        x: Math.random(),
        y: 0.04 + Math.random() * 0.38,
        r: 0.8 + Math.random() * 1.6,
        twinkle: Math.random() * Math.PI * 2
      });
    }
    this.fireflies = [];
    for (var f = 0; f < 14; f++) {
      this.fireflies.push({
        x: 0.08 + Math.random() * 0.84,
        y: 0.50 + Math.random() * 0.36,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 0.8
      });
    }
    this.flowers = [];
    var flowerColors = ['#fff275', '#ff9ebc', '#ffffff', '#b8e1ff', '#ffd166'];
    for (var fl = 0; fl < 22; fl++) {
      this.flowers.push({
        x: 0.06 + Math.random() * 0.88,
        y: 0.55 + Math.random() * 0.36,
        color: flowerColors[fl % flowerColors.length],
        size: 2.5 + Math.random() * 2
      });
    }

    this.particles = []; // hearts, Zzz, milk drops, sparkles, sound rings
    this.manureTimer = 28 + Math.random() * 16;
    this.autoSaveTimer = 0;
    this.lastFrame = 0;
    this.uiSyncTimer = 0;

    // Pasture view runtime ('home' | 'reserve')
    this.activePasture = 'home';

    // Moo sound search & local file runtime
    this.mooSearch = {
      results: [],
      loading: false,
      previewUrl: '',
      hasSearched: false,
      requestId: 0
    };
    this._localSessionUrl = '';
    this._testAudioEl = typeof document.createElement === 'function' ? document.createElement('audio') : null;

    this._initCalfVisuals();
    this._initReserveVisuals();
    this._applyMooSoundToAudio();
    this._bindDOM();
    this._applyPhaseToDOM();
    this._resizeCanvas();
    this.syncMooBarUI();
    this.syncPastureUI();
    this.syncUI();

    if (this.state.needsMorningMilk && !this.state.isNight) {
      this.showWakeupBanner();
    }

    var self = this;
    global.addEventListener('resize', function () { self._resizeCanvas(); });
    global.addEventListener('orientationchange', function () {
      setTimeout(function () { self._resizeCanvas(); }, 180);
    });

    this.lastFrame = global.performance ? global.performance.now() : Date.now();
    this._loop(this.lastFrame);
  }

  Game.prototype.loadState = function () {
    var base = defaultState();
    try {
      var raw = global.localStorage.getItem(SAVE_KEY);
      if (!raw) return base;
      var parsed = JSON.parse(raw);
      if (!parsed || !parsed.cow) return base;
      base.cowName = typeof parsed.cowName === 'string' && parsed.cowName.trim() ? parsed.cowName.trim().slice(0, 16) : 'Bella';
      base.cowBreed = typeof parsed.cowBreed === 'string' ? getBreedById(parsed.cowBreed).id : 'holstein';
      base.bullName = typeof parsed.bullName === 'string' && parsed.bullName.trim() ? parsed.bullName.trim().slice(0, 16) : 'Barnaby';
      if (parsed.bullGateMode === 'manual' || parsed.bullGateMode === 'occasional' || parsed.bullGateMode === 'frequent') {
        base.bullGateMode = parsed.bullGateMode;
      }
      base.day = typeof parsed.day === 'number' && parsed.day >= 1 ? parsed.day : 1;
      base.isNight = !!parsed.isNight;
      base.milkBottles = typeof parsed.milkBottles === 'number' ? parsed.milkBottles : 0;
      base.coins = typeof parsed.coins === 'number' ? parsed.coins : 25;
      base.totalCalvesRaised = typeof parsed.totalCalvesRaised === 'number' ? parsed.totalCalvesRaised : 0;
      base.needsMorningMilk = !!parsed.needsMorningMilk;
      base.reservePendingMilk = typeof parsed.reservePendingMilk === 'number' ? Math.max(0, parsed.reservePendingMilk) : 0;
      base.reservePendingCoins = typeof parsed.reservePendingCoins === 'number' ? Math.max(0, parsed.reservePendingCoins) : 0;
      if (parsed.upgrades) {
        base.upgrades.waterer = !!parsed.upgrades.waterer;
        base.upgrades.clover = !!parsed.upgrades.clover;
        base.upgrades.bell = !!parsed.upgrades.bell;
      }
      var keys = ['hunger', 'thirst', 'milk', 'happiness', 'cleanliness', 'energy'];
      for (var i = 0; i < keys.length; i++) {
        if (typeof parsed.cow[keys[i]] === 'number') {
          base.cow[keys[i]] = clamp(parsed.cow[keys[i]], 0, 100);
        }
      }
      base.cow.pregnant = !!parsed.cow.pregnant;
      base.cow.pregnancyProgress = typeof parsed.cow.pregnancyProgress === 'number' ? clamp(parsed.cow.pregnancyProgress, 0, 100) : 0;
      base.cow.bullCooldown = typeof parsed.cow.bullCooldown === 'number' ? Math.max(0, parsed.cow.bullCooldown) : 15;
      if (Array.isArray(parsed.calves)) {
        base.calves = parsed.calves.slice(0, 4).map(function (c) {
          var bId = c.breedId ? getBreedById(c.breedId).id : LEGACY_COAT_TO_BREED[(c.coatIndex || 0) % LEGACY_COAT_TO_BREED.length];
          return {
            id: c.id || (Date.now() + Math.floor(Math.random() * 1000)),
            name: (typeof c.name === 'string' && c.name.trim()) ? c.name.trim().slice(0, 16) : 'Clover',
            breedId: bId,
            ageDays: typeof c.ageDays === 'number' ? c.ageDays : 0,
            bornDay: typeof c.bornDay === 'number' ? c.bornDay : 1
          };
        });
      }
      if (Array.isArray(parsed.reserveCattle)) {
        base.reserveCattle = parsed.reserveCattle.slice(0, 16).map(function (r) {
          var bId = r.breedId ? getBreedById(r.breedId).id : 'holstein';
          return {
            id: r.id || (Date.now() + Math.floor(Math.random() * 1000)),
            name: (typeof r.name === 'string' && r.name.trim()) ? r.name.trim().slice(0, 16) : 'Meadow',
            breedId: bId,
            ageDays: typeof r.ageDays === 'number' ? r.ageDays : 3,
            bornDay: typeof r.bornDay === 'number' ? r.bornDay : 1
          };
        });
      }
      if (Array.isArray(parsed.manures)) {
        base.manures = parsed.manures.slice(0, 6);
      }
      if (parsed.mooSound && typeof parsed.mooSound === 'object') {
        var ms = parsed.mooSound;
        if (ms.mode === 'synthetic' || ms.mode === 'online' || ms.mode === 'local') {
          base.mooSound.mode = ms.mode;
        }
        if (ms.online && typeof ms.online.url === 'string' && ms.online.url) {
          base.mooSound.online = {
            url: ms.online.url,
            title: typeof ms.online.title === 'string' ? ms.online.title : 'Public Domain Moo',
            license: typeof ms.online.license === 'string' ? ms.online.license : 'Public Domain',
            source: typeof ms.online.source === 'string' ? ms.online.source : 'Public Domain',
            format: typeof ms.online.format === 'string' ? ms.online.format : ''
          };
        }
        if (typeof ms.localName === 'string') {
          base.mooSound.localName = ms.localName;
        }
        if (typeof ms.localDataUrl === 'string' && ms.localDataUrl.indexOf('data:audio/') === 0) {
          base.mooSound.localDataUrl = ms.localDataUrl;
        }
        // If saved mode requires missing audio source, safely revert to synthetic
        if (base.mooSound.mode === 'online' && !base.mooSound.online) {
          base.mooSound.mode = 'synthetic';
        }
        if (base.mooSound.mode === 'local' && !base.mooSound.localDataUrl) {
          base.mooSound.mode = 'synthetic';
        }
      }
    } catch (e) {
      // Safari Private Mode or corrupted storage fallback
    }
    return base;
  };

  Game.prototype.saveState = function () {
    try {
      var payload = {
        cowName: this.state.cowName,
        cowBreed: this.state.cowBreed,
        bullName: this.state.bullName,
        bullGateMode: this.state.bullGateMode,
        day: this.state.day,
        isNight: this.state.isNight,
        milkBottles: this.state.milkBottles,
        coins: this.state.coins,
        totalCalvesRaised: this.state.totalCalvesRaised,
        needsMorningMilk: this.state.needsMorningMilk,
        reservePendingMilk: this.state.reservePendingMilk,
        reservePendingCoins: this.state.reservePendingCoins,
        upgrades: this.state.upgrades,
        cow: this.state.cow,
        calves: this.state.calves.map(function (c) {
          return {
            id: c.id,
            name: c.name,
            breedId: c.breedId,
            ageDays: c.ageDays,
            bornDay: c.bornDay
          };
        }),
        reserveCattle: this.state.reserveCattle.map(function (r) {
          return {
            id: r.id,
            name: r.name,
            breedId: r.breedId,
            ageDays: r.ageDays,
            bornDay: r.bornDay
          };
        }),
        manures: this.state.manures,
        mooSound: {
          mode: this.state.mooSound.mode,
          online: this.state.mooSound.online,
          localName: this.state.mooSound.localName,
          localDataUrl: this.state.mooSound.localDataUrl
        }
      };
      try {
        global.localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
      } catch (quotaErr) {
        // Retry without embedded local audio data URL if storage quota is tight
        payload.mooSound.localDataUrl = '';
        global.localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
      }
    } catch (e) {
      // Ignore storage quota / private mode errors
    }
  };

  Game.prototype._initCalfVisuals = function () {
    for (var i = 0; i < this.state.calves.length; i++) {
      var c = this.state.calves[i];
      if (!c.breedId) c.breedId = 'holstein';
      if (typeof c.x !== 'number') {
        c.x = 0.25 + (i * 0.16) % 0.55;
        c.y = 0.72 + (i % 2) * 0.08;
        c.targetX = c.x;
        c.targetY = c.y;
        c.facing = i % 2 === 0 ? 1 : -1;
        c.walkTimer = 1 + Math.random() * 3;
        c.hopPhase = Math.random() * 6;
        c.mooTimer = 0;
      }
    }
  };

  Game.prototype._initReserveVisuals = function () {
    for (var i = 0; i < this.state.reserveCattle.length; i++) {
      var r = this.state.reserveCattle[i];
      if (!r.breedId) r.breedId = 'holstein';
      if (typeof r.x !== 'number') {
        r.x = 0.18 + ((i * 0.19) % 0.66);
        r.y = 0.64 + ((i * 0.07) % 0.20);
        r.targetX = r.x;
        r.targetY = r.y;
        r.facing = i % 2 === 0 ? 1 : -1;
        r.walkTimer = 2 + Math.random() * 4;
        r.tailPhase = Math.random() * 6;
        r.mooTimer = 0;
        r.mooText = '';
      }
    }
  };

  Game.prototype._bindDOM = function () {
    var self = this;

    // Unlock audio on very first user gesture (required by iOS Safari / iPhone X)
    var unlockOnce = function () {
      self.audio.unlock();
    };
    document.addEventListener('touchstart', unlockOnce, { passive: true });
    document.addEventListener('pointerdown', unlockOnce, { passive: true });
    document.addEventListener('click', unlockOnce);
    document.addEventListener('keydown', unlockOnce);

    // Day/Night Switch
    this.elDayNight = document.getElementById('day-night-toggle');
    this.elDayNight.addEventListener('click', function () {
      self.toggleDayNight();
    });

    // Sound Toggle
    this.elSoundToggle = document.getElementById('sound-toggle');
    this.elSoundIcon = document.getElementById('sound-icon');
    this.elSoundToggle.addEventListener('click', function () {
      self.audio.setMuted(!self.audio.muted);
      self.elSoundIcon.textContent = self.audio.muted ? '🔇' : '🔊';
      self.toast(self.audio.muted ? 'Sound muted' : 'Sound enabled');
    });

    // On-Command Moo Button
    document.getElementById('moo-btn').addEventListener('click', function () {
      self.commandMoo();
    });

    // Action Dock Buttons
    this.elActMilk = document.getElementById('act-milk');
    this.elActFeed = document.getElementById('act-feed');
    this.elActWater = document.getElementById('act-water');
    this.elActPet = document.getElementById('act-pet');
    this.elActClean = document.getElementById('act-clean');
    this.elActBull = document.getElementById('act-bull');

    this.elActMilk.addEventListener('click', function () { self.startMilking(); });
    this.elActFeed.addEventListener('click', function () { self.feedCow(); });
    this.elActWater.addEventListener('click', function () { self.waterCow(); });
    this.elActPet.addEventListener('click', function () { self.brushCow(); });
    this.elActClean.addEventListener('click', function () { self.cleanPasture(); });
    this.elActBull.addEventListener('click', function () {
      if (self.bull.active && self.bull.phase !== 'leaving') {
        self.sendBullHome();
      } else {
        self.inviteBull(true);
      }
    });

    // Pasture Switcher (Home / Reserve)
    var pastureTabs = document.querySelectorAll('.pasture-tab');
    for (var pt = 0; pt < pastureTabs.length; pt++) {
      pastureTabs[pt].addEventListener('click', function () {
        self.setActivePasture(this.getAttribute('data-pasture'));
      });
    }
    document.getElementById('collect-reserve-btn').addEventListener('click', function () {
      self.collectReserveHarvest();
    });

    // Wakeup Banner
    document.getElementById('wakeup-milk-btn').addEventListener('click', function () {
      self.hideWakeupBanner();
      self.startMilking();
    });
    document.getElementById('wakeup-dismiss-btn').addEventListener('click', function () {
      self.hideWakeupBanner();
    });

    // Milking Mini-Panel
    this.elMilkingPanel = document.getElementById('milking-panel');
    this.elBucketFill = document.getElementById('bucket-fill');
    this.elBucketPct = document.getElementById('bucket-pct');
    document.getElementById('milking-close').addEventListener('click', function () {
      self.stopMilking();
    });

    var pumpBtn = document.getElementById('pump-milk-btn');
    var startHold = function (e) {
      e.preventDefault();
      self.pumpMilk();
      if (self.milking.holdInterval) clearInterval(self.milking.holdInterval);
      self.milking.holdInterval = setInterval(function () {
        if (self.milking.active) self.pumpMilk();
      }, 220);
    };
    var endHold = function () {
      if (self.milking.holdInterval) {
        clearInterval(self.milking.holdInterval);
        self.milking.holdInterval = null;
      }
    };
    pumpBtn.addEventListener('pointerdown', startHold);
    pumpBtn.addEventListener('pointerleave', endHold);
    global.addEventListener('pointerup', endHold);
    global.addEventListener('pointercancel', endHold);

    // Canvas Tap / Click Interaction
    this.canvas.addEventListener('pointerdown', function (e) {
      self._onCanvasTap(e);
    });

    // Modals
    document.getElementById('herd-btn').addEventListener('click', function () {
      self.renderHerdModal();
      self.openModal('modal-herd');
    });
    document.getElementById('shop-btn').addEventListener('click', function () {
      self.renderShopModal();
      self.openModal('modal-shop');
    });
    document.getElementById('info-btn').addEventListener('click', function () {
      self.openModal('modal-info');
    });

    var closeBtns = document.querySelectorAll('.modal-close');
    for (var i = 0; i < closeBtns.length; i++) {
      closeBtns[i].addEventListener('click', function () {
        var id = this.getAttribute('data-close');
        self.closeModal(id);
      });
    }

    var backdrops = document.querySelectorAll('.modal-backdrop');
    for (var b = 0; b < backdrops.length; b++) {
      backdrops[b].addEventListener('click', function (e) {
        if (e.target === this) {
          self.closeModal(this.id);
        }
      });
    }

    // Moo Sound Switch Bar & Modal Controls
    var segBtns = document.querySelectorAll('.moo-seg-btn');
    for (var sm = 0; sm < segBtns.length; sm++) {
      segBtns[sm].addEventListener('click', function () {
        var mode = this.getAttribute('data-moo-mode');
        self.selectMooMode(mode);
      });
    }

    document.getElementById('moo-picker-btn').addEventListener('click', function () {
      self.openMooSoundModal(self.state.mooSound.mode);
    });

    var mooTabBtns = document.querySelectorAll('.moo-tab-btn');
    for (var mt = 0; mt < mooTabBtns.length; mt++) {
      mooTabBtns[mt].addEventListener('click', function () {
        self.switchMooTab(this.getAttribute('data-moo-tab'));
      });
    }

    document.getElementById('moo-test-synthetic').addEventListener('click', function () {
      self.audio.stopPreview();
      self.audio.playSyntheticMoo('normal');
    });
    document.getElementById('moo-use-synthetic').addEventListener('click', function () {
      self.state.mooSound.mode = 'synthetic';
      self._applyMooSoundToAudio();
      self.saveState();
      self.syncMooBarUI();
      self.audio.playSyntheticMoo('normal');
      self.toast('Switched to Synthetic Moo!');
    });

    document.getElementById('moo-search-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var q = document.getElementById('moo-search-input').value.trim();
      self.searchPublicDomainMoos(q || 'cow moo');
    });

    var quickChips = document.querySelectorAll('.quick-chip');
    for (var qc = 0; qc < quickChips.length; qc++) {
      quickChips[qc].addEventListener('click', function () {
        var q = this.getAttribute('data-query');
        document.getElementById('moo-search-input').value = q;
        self.searchPublicDomainMoos(q);
      });
    }

    document.getElementById('moo-online-preview-current').addEventListener('click', function () {
      var cur = self.state.mooSound.online;
      if (cur && cur.url) {
        self._togglePreviewUrl(cur.url);
      }
    });

    document.getElementById('local-moo-input').addEventListener('change', function () {
      if (this.files && this.files.length > 0) {
        self._handleLocalMooFile(this.files[0]);
      }
      this.value = '';
    });

    document.getElementById('moo-preview-local').addEventListener('click', function () {
      var url = self._getActiveLocalMooUrl();
      if (url) {
        self._togglePreviewUrl(url);
      }
    });

    document.getElementById('moo-use-local').addEventListener('click', function () {
      if (!self._getActiveLocalMooUrl()) {
        self.toast('Choose a local audio file first.');
        return;
      }
      self.state.mooSound.mode = 'local';
      self._applyMooSoundToAudio();
      self.saveState();
      self.syncMooBarUI();
      self.audio.playMoo('normal');
      self.toast('Using local file: ' + (self.state.mooSound.localName || 'Audio File'));
    });

    document.getElementById('moo-clear-local').addEventListener('click', function () {
      self.audio.stopPreview();
      self.audio.clearLocalMoo();
      if (self._localSessionUrl && global.URL && global.URL.revokeObjectURL) {
        try { global.URL.revokeObjectURL(self._localSessionUrl); } catch (e) {}
      }
      self._localSessionUrl = '';
      self.state.mooSound.localName = '';
      self.state.mooSound.localDataUrl = '';
      if (self.state.mooSound.mode === 'local') {
        self.state.mooSound.mode = 'synthetic';
      }
      self._applyMooSoundToAudio();
      self.saveState();
      self.syncMooBarUI();
      self.toast('Cleared local moo file.');
    });

    // Rename Cow
    document.getElementById('save-name-btn').addEventListener('click', function () {
      var input = document.getElementById('cow-name-input');
      var cleaned = input.value.trim().slice(0, 16);
      if (cleaned) {
        self.state.cowName = cleaned;
        self.saveState();
        self.syncUI();
        self.toast('Cow renamed to ' + cleaned + '!');
      }
    });

    // Rename Bull & Pasture Gate Controls
    document.getElementById('save-bull-name-btn').addEventListener('click', function () {
      var input = document.getElementById('bull-name-input');
      var cleaned = input.value.trim().slice(0, 16);
      if (cleaned) {
        self.state.bullName = cleaned;
        self.saveState();
        self.syncUI();
        self.renderHerdModal();
        self.toast('Bull renamed to ' + cleaned + '!');
      }
    });

    var gateBtns = document.querySelectorAll('.gate-seg-btn');
    for (var gb = 0; gb < gateBtns.length; gb++) {
      gateBtns[gb].addEventListener('click', function () {
        self.setBullGateMode(this.getAttribute('data-gate-mode'));
      });
    }

    document.getElementById('modal-call-bull-btn').addEventListener('click', function () {
      self.setActivePasture('home');
      self.inviteBull(true);
      self.renderHerdModal();
    });

    document.getElementById('modal-send-bull-btn').addEventListener('click', function () {
      self.sendBullHome();
      self.renderHerdModal();
    });

    // Shop Actions
    document.getElementById('sell-milk-btn').addEventListener('click', function () {
      self.sellAllMilk();
    });
    document.getElementById('buy-apple').addEventListener('click', function () {
      self.buyApple();
    });
    document.getElementById('buy-waterer').addEventListener('click', function () {
      self.buyUpgrade('waterer', 40, 'Automatic Waterer installed!');
    });
    document.getElementById('buy-clover').addEventListener('click', function () {
      self.buyUpgrade('clover', 60, 'Clover Pasture planted!');
    });
    document.getElementById('buy-bell').addEventListener('click', function () {
      self.buyUpgrade('bell', 50, 'Brass Cowbell equipped!');
    });

    // Reset Save
    document.getElementById('reset-save-btn').addEventListener('click', function () {
      if (global.confirm('Reset your entire farm and start fresh from Day 1?')) {
        try { global.localStorage.removeItem(SAVE_KEY); } catch (e) {}
        self.state = defaultState();
        self.audio.clearLocalMoo();
        self._localSessionUrl = '';
        self._applyMooSoundToAudio();
        self.syncMooBarUI();
        self.activePasture = 'home';
        self.syncPastureUI();
        self.bull.active = false;
        self.stopMilking();
        self.hideWakeupBanner();
        self._applyPhaseToDOM();
        self.syncUI();
        self.closeModal('modal-info');
        self.toast('Fresh pasture ready!');
      }
    });

    // Desktop Keyboard Controls
    document.addEventListener('keydown', function (e) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      var k = e.key ? e.key.toLowerCase() : '';
      if (k === 'm') {
        self.commandMoo();
      } else if (k === 'd') {
        self.toggleDayNight();
      } else if (k === ' ' || e.code === 'Space') {
        e.preventDefault();
        if (self.milking.active) {
          self.pumpMilk();
        } else {
          self.startMilking();
        }
      } else if (k === '1') {
        self.feedCow();
      } else if (k === '2') {
        self.waterCow();
      } else if (k === '3') {
        self.brushCow();
      } else if (k === '4') {
        self.cleanPasture();
      } else if (k === 'escape') {
        self.stopMilking();
        self.closeModal('modal-herd');
        self.closeModal('modal-shop');
        self.closeModal('modal-info');
        self.closeModal('modal-moo-sound');
      }
    });
  };

  Game.prototype._resizeCanvas = function () {
    var frame = document.getElementById('canvas-frame');
    if (!frame) return;
    var rect = frame.getBoundingClientRect();
    var w = Math.max(280, Math.floor(rect.width));
    var h = Math.max(180, Math.floor(rect.height));
    // Cap DPR at 2 for smooth performance & low RAM on iPhone X (3x screen) and older phones
    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.width = w;
    this.height = h;
  };

  Game.prototype.openModal = function (id) {
    var el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  };

  Game.prototype.closeModal = function (id) {
    var el = document.getElementById(id);
    if (el) el.classList.add('hidden');
    if (id === 'modal-moo-sound') {
      this.audio.stopPreview();
      this.mooSearch.previewUrl = '';
      this._renderMooSearchResults();
    }
  };

  /* ---------------- MOO SOUND SWITCH, PUBLIC DOMAIN SEARCH & LOCAL FILE ---------------- */

  Game.prototype._getActiveLocalMooUrl = function () {
    return this._localSessionUrl || this.state.mooSound.localDataUrl || '';
  };

  Game.prototype._applyMooSoundToAudio = function () {
    var ms = this.state.mooSound;
    this.audio.setOnlineMoo(ms.online);
    var localUrl = this._getActiveLocalMooUrl();
    if (localUrl) {
      this.audio.setLocalMoo({ url: localUrl, name: ms.localName || 'Local Audio' });
    } else {
      this.audio.setLocalMoo(null);
    }
    this.audio.setMooMode(ms.mode);
  };

  Game.prototype.syncMooBarUI = function () {
    var ms = this.state.mooSound;
    var modes = ['synthetic', 'online', 'local'];
    for (var i = 0; i < modes.length; i++) {
      var btn = document.getElementById('moo-mode-' + modes[i]);
      if (btn) {
        if (ms.mode === modes[i]) btn.classList.add('active');
        else btn.classList.remove('active');
      }
    }

    var labelEl = document.getElementById('moo-active-label');
    if (labelEl) {
      if (ms.mode === 'online' && ms.online && ms.online.title) {
        labelEl.textContent = ms.online.title;
      } else if (ms.mode === 'local' && ms.localName) {
        labelEl.textContent = ms.localName;
      } else {
        labelEl.textContent = 'Synthetic';
      }
    }

    // Update online selected banner inside modal
    var curBox = document.getElementById('moo-online-current');
    if (curBox) {
      if (ms.online && ms.online.url) {
        curBox.classList.remove('hidden');
        document.getElementById('moo-online-current-title').textContent = ms.online.title;
        document.getElementById('moo-online-current-license').textContent = ms.online.license || 'Public Domain';
      } else {
        curBox.classList.add('hidden');
      }
    }

    // Update local file panel inside modal
    var hasLocal = !!this._getActiveLocalMooUrl();
    var fileLabel = document.getElementById('local-moo-filename');
    if (fileLabel) {
      fileLabel.textContent = hasLocal ? (ms.localName || 'Local audio loaded') : 'No file selected';
    }
    var prevBtn = document.getElementById('moo-preview-local');
    var useBtn = document.getElementById('moo-use-local');
    var clrBtn = document.getElementById('moo-clear-local');
    if (prevBtn) prevBtn.disabled = !hasLocal;
    if (useBtn) useBtn.disabled = !hasLocal;
    if (clrBtn) clrBtn.disabled = !hasLocal;
  };

  Game.prototype.selectMooMode = function (mode) {
    if (mode === 'synthetic') {
      this.state.mooSound.mode = 'synthetic';
      this._applyMooSoundToAudio();
      this.saveState();
      this.syncMooBarUI();
      this.toast('Moo sound: Synthetic');
      return;
    }

    if (mode === 'online') {
      if (this.state.mooSound.online && this.state.mooSound.online.url) {
        this.state.mooSound.mode = 'online';
        this._applyMooSoundToAudio();
        this.saveState();
        this.syncMooBarUI();
        this.toast('Moo sound: ' + this.state.mooSound.online.title);
      } else {
        this.openMooSoundModal('online');
      }
      return;
    }

    if (mode === 'local') {
      if (this._getActiveLocalMooUrl()) {
        this.state.mooSound.mode = 'local';
        this._applyMooSoundToAudio();
        this.saveState();
        this.syncMooBarUI();
        this.toast('Moo sound: ' + (this.state.mooSound.localName || 'Local File'));
      } else {
        this.openMooSoundModal('local');
      }
    }
  };

  Game.prototype.openMooSoundModal = function (tab) {
    this.syncMooBarUI();
    this.switchMooTab(tab || this.state.mooSound.mode || 'synthetic');
    this.openModal('modal-moo-sound');
  };

  Game.prototype.switchMooTab = function (tab) {
    var tabs = ['synthetic', 'online', 'local'];
    var activeTab = tabs.indexOf(tab) !== -1 ? tab : 'synthetic';
    for (var i = 0; i < tabs.length; i++) {
      var t = tabs[i];
      var btn = document.getElementById('moo-tab-' + t);
      var pane = document.getElementById('moo-pane-' + t);
      if (btn) {
        if (t === activeTab) {
          btn.classList.add('active');
          btn.setAttribute('aria-selected', 'true');
        } else {
          btn.classList.remove('active');
          btn.setAttribute('aria-selected', 'false');
        }
      }
      if (pane) {
        if (t === activeTab) pane.classList.remove('hidden');
        else pane.classList.add('hidden');
      }
    }

    // Automatically run initial public domain search when first opening the tab
    if (activeTab === 'online' && !this.mooSearch.hasSearched && !this.mooSearch.loading) {
      var initialQ = document.getElementById('moo-search-input').value.trim() || 'cow moo';
      this.searchPublicDomainMoos(initialQ);
    }
  };

  Game.prototype._isVerifiedPublicDomain = function (licenseStr, licenseUrl) {
    var l = (licenseStr || '').toLowerCase().trim();
    var u = (licenseUrl || '').toLowerCase().trim();

    // Explicitly block non-public-domain licenses (CC-BY, NC, ND, SA, GPL, etc.)
    if (u.indexOf('/licenses/by') !== -1 || l.indexOf('cc-by') !== -1 || l.indexOf('cc by') !== -1 || l === 'by') {
      return false;
    }

    if (
      l === 'cc0' ||
      l === 'pdm' ||
      l === 'pd' ||
      l === 'cc-zero' ||
      l === 'public domain' ||
      l.indexOf('cc0') === 0 ||
      l.indexOf('pd-') === 0 ||
      l.indexOf('public domain') !== -1
    ) {
      return true;
    }

    if (u.indexOf('creativecommons.org/publicdomain/zero') !== -1 || u.indexOf('creativecommons.org/publicdomain/mark') !== -1) {
      return true;
    }

    return false;
  };

  Game.prototype._canBrowserPlay = function (format, mime) {
    if (!this._testAudioEl || typeof this._testAudioEl.canPlayType !== 'function') return true;
    var f = (format || '').toLowerCase();
    var m = (mime || '').toLowerCase();
    if (!m) {
      if (f === 'mp3') m = 'audio/mpeg';
      else if (f === 'wav') m = 'audio/wav';
      else if (f === 'm4a' || f === 'mp4') m = 'audio/mp4';
      else if (f === 'aac') m = 'audio/aac';
      else if (f === 'flac') m = 'audio/flac';
      else if (f === 'ogg' || f === 'oga') m = 'audio/ogg; codecs="vorbis"';
      else if (f === 'opus') m = 'audio/ogg; codecs="opus"';
      else if (f === 'webm') m = 'audio/webm';
    }
    if (!m) return true;
    var res = this._testAudioEl.canPlayType(m);
    return res === 'probably' || res === 'maybe';
  };

  Game.prototype._extractFormat = function (url, fallback) {
    if (fallback) return String(fallback).toLowerCase().replace(/^\./, '');
    if (!url) return '';
    var clean = url.split('?')[0].split('#')[0];
    var parts = clean.split('.');
    return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
  };

  Game.prototype._formatDuration = function (seconds) {
    if (typeof seconds !== 'number' || !isFinite(seconds) || seconds <= 0) return '';
    var s = Math.round(seconds);
    var m = Math.floor(s / 60);
    var rem = s % 60;
    return m > 0 ? (m + ':' + (rem < 10 ? '0' + rem : rem)) : (rem + 's');
  };

  Game.prototype.searchPublicDomainMoos = function (query) {
    var self = this;
    var statusEl = document.getElementById('moo-search-status');
    var listEl = document.getElementById('moo-search-results');

    if (typeof global.fetch !== 'function') {
      statusEl.textContent = 'Online search is unavailable in this browser. Use Synthetic or Local File instead.';
      return;
    }

    this.mooSearch.hasSearched = true;
    this.mooSearch.loading = true;
    this.mooSearch.requestId += 1;
    var reqId = this.mooSearch.requestId;

    statusEl.textContent = 'Searching Public Domain (CC0 / PDM) recordings for "' + query + '"...';
    listEl.innerHTML = '';

    var ovUrl = 'https://api.openverse.org/v1/audio/?q=' + encodeURIComponent(query) + '&license=cc0,pdm&page_size=15';
    var wmSearch = 'filetype:audio ' + query;
    var wmUrl = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrsearch=' +
      encodeURIComponent(wmSearch) + '&gsrnamespace=6&gsrlimit=15&prop=imageinfo&iiprop=url|mime|extmetadata|duration';

    var fetchOpenverse = global.fetch(ovUrl, { headers: { Accept: 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        var out = [];
        if (!data || !Array.isArray(data.results)) return out;
        for (var i = 0; i < data.results.length; i++) {
          var item = data.results[i];
          if (!self._isVerifiedPublicDomain(item.license, item.license_url)) continue;

          var chosenUrl = item.url || '';
          var chosenFmt = self._extractFormat(chosenUrl, item.filetype);

          // If primary file isn't playable on this browser (e.g. OGG on iPhone X Safari), check alt_files for MP3/WAV
          if (chosenUrl && !self._canBrowserPlay(chosenFmt, '') && Array.isArray(item.alt_files)) {
            for (var a = 0; a < item.alt_files.length; a++) {
              var af = item.alt_files[a];
              if (af && af.url) {
                var afFmt = self._extractFormat(af.url, af.filetype);
                if (self._canBrowserPlay(afFmt, '')) {
                  chosenUrl = af.url;
                  chosenFmt = afFmt;
                  break;
                }
              }
            }
          }

          if (!chosenUrl) continue;
          var durSec = typeof item.duration === 'number' ? (item.duration > 1000 ? item.duration / 1000 : item.duration) : 0;
          out.push({
            url: chosenUrl,
            title: (item.title || 'Public Domain Sound').trim(),
            license: (item.license || 'cc0').toUpperCase(),
            source: item.source ? ('Openverse / ' + item.source) : 'Openverse',
            format: chosenFmt.toUpperCase(),
            playable: self._canBrowserPlay(chosenFmt, ''),
            duration: durSec
          });
        }
        return out;
      })
      .catch(function () { return []; });

    var fetchWikimedia = global.fetch(wmUrl)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        var out = [];
        if (!data || !data.query || !data.query.pages) return out;
        var pages = data.query.pages;
        for (var key in pages) {
          if (!Object.prototype.hasOwnProperty.call(pages, key)) continue;
          var page = pages[key];
          if (!page || !page.imageinfo || !page.imageinfo.length) continue;
          var info = page.imageinfo[0];
          var meta = info.extmetadata || {};
          var licShort = meta.LicenseShortName && meta.LicenseShortName.value ? meta.LicenseShortName.value : '';
          var licUrl = meta.LicenseUrl && meta.LicenseUrl.value ? meta.LicenseUrl.value : '';
          if (!self._isVerifiedPublicDomain(licShort, licUrl)) continue;
          if (!info.url) continue;

          var fmt = self._extractFormat(info.url, '');
          var cleanTitle = (page.title || 'Wikimedia Audio').replace(/^File:/i, '').replace(/\.[^.]+$/, '');
          out.push({
            url: info.url,
            title: cleanTitle,
            license: licShort || 'Public Domain',
            source: 'Wikimedia Commons',
            format: fmt.toUpperCase(),
            playable: self._canBrowserPlay(fmt, info.mime || ''),
            duration: typeof info.duration === 'number' ? info.duration : 0
          });
        }
        return out;
      })
      .catch(function () { return []; });

    Promise.all([fetchOpenverse, fetchWikimedia]).then(function (batches) {
      if (reqId !== self.mooSearch.requestId) return;
      self.mooSearch.loading = false;

      var merged = [];
      var seen = {};
      for (var b = 0; b < batches.length; b++) {
        var list = batches[b];
        for (var i = 0; i < list.length; i++) {
          var item = list[i];
          if (!seen[item.url]) {
            seen[item.url] = true;
            merged.push(item);
          }
        }
      }

      // Sort browser-playable formats first, then shorter sound-effect clips first
      merged.sort(function (a, b) {
        if (a.playable !== b.playable) return a.playable ? -1 : 1;
        var da = a.duration > 0 ? a.duration : 999;
        var db = b.duration > 0 ? b.duration : 999;
        return da - db;
      });

      self.mooSearch.results = merged;
      if (merged.length === 0) {
        statusEl.textContent = 'No verified Public Domain audio found for "' + query + '". Try "cow", "cattle", or check your internet connection.';
      } else {
        var playableCount = 0;
        for (var p = 0; p < merged.length; p++) {
          if (merged[p].playable) playableCount += 1;
        }
        statusEl.textContent = 'Found ' + merged.length + ' verified Public Domain recording' + (merged.length === 1 ? '' : 's') +
          ' (' + playableCount + ' ready for this browser).';
      }
      self._renderMooSearchResults();
    });
  };

  Game.prototype._togglePreviewUrl = function (url) {
    var self = this;
    if (this.mooSearch.previewUrl === url) {
      this.audio.stopPreview();
      this.mooSearch.previewUrl = '';
      this._renderMooSearchResults();
      return;
    }

    this.mooSearch.previewUrl = url;
    this._renderMooSearchResults();
    this.audio.previewMooUrl(
      url,
      function () {
        if (self.mooSearch.previewUrl === url) {
          self.mooSearch.previewUrl = '';
          self._renderMooSearchResults();
        }
      },
      function (errMsg) {
        if (self.mooSearch.previewUrl === url) {
          self.mooSearch.previewUrl = '';
          self._renderMooSearchResults();
        }
        self.toast(errMsg || 'Could not preview this audio file.');
      }
    );
  };

  Game.prototype._renderMooSearchResults = function () {
    var listEl = document.getElementById('moo-search-results');
    if (!listEl) return;
    listEl.innerHTML = '';

    var results = this.mooSearch.results;
    var activeUrl = (this.state.mooSound.online && this.state.mooSound.online.url) ? this.state.mooSound.online.url : '';
    var isOnlineMode = this.state.mooSound.mode === 'online';
    var self = this;

    for (var i = 0; i < results.length; i++) {
      (function (item) {
        var card = document.createElement('div');
        var isCurrent = isOnlineMode && activeUrl === item.url;
        card.className = 'moo-result-card' + (isCurrent ? ' is-selected' : '');

        var info = document.createElement('div');
        info.className = 'moo-result-info';

        var title = document.createElement('span');
        title.className = 'moo-result-title';
        title.textContent = item.title;
        title.title = item.title;

        var meta = document.createElement('div');
        meta.className = 'moo-result-meta';

        var lic = document.createElement('span');
        lic.className = 'license-pill';
        lic.textContent = item.license;
        meta.appendChild(lic);

        if (item.format) {
          var fmt = document.createElement('span');
          fmt.className = 'fmt-pill' + (item.playable ? '' : ' warn-pill');
          fmt.textContent = item.playable ? item.format : (item.format + ' (browser may not play)');
          meta.appendChild(fmt);
        }

        var srcText = document.createElement('span');
        var durLabel = self._formatDuration(item.duration);
        srcText.textContent = item.source + (durLabel ? (' • ' + durLabel) : '');
        meta.appendChild(srcText);

        info.appendChild(title);
        info.appendChild(meta);

        var actions = document.createElement('div');
        actions.className = 'moo-result-actions';

        var prevBtn = document.createElement('button');
        prevBtn.type = 'button';
        prevBtn.className = 'btn-secondary btn-sm';
        prevBtn.textContent = self.mooSearch.previewUrl === item.url ? '⏹ Stop' : '▶ Preview';
        prevBtn.addEventListener('click', function () {
          self._togglePreviewUrl(item.url);
        });

        var useBtn = document.createElement('button');
        useBtn.type = 'button';
        useBtn.className = isCurrent ? 'btn-secondary btn-sm' : 'btn-primary btn-sm';
        useBtn.textContent = isCurrent ? '✓ Active' : 'Use';
        useBtn.addEventListener('click', function () {
          self.audio.stopPreview();
          self.mooSearch.previewUrl = '';
          self.state.mooSound.online = {
            url: item.url,
            title: item.title,
            license: item.license,
            source: item.source,
            format: item.format
          };
          self.state.mooSound.mode = 'online';
          self._applyMooSoundToAudio();
          self.saveState();
          self.syncMooBarUI();
          self._renderMooSearchResults();
          self.audio.playMoo('normal');
          self.toast('Selected Public Domain moo: ' + item.title);
        });

        actions.appendChild(prevBtn);
        actions.appendChild(useBtn);

        card.appendChild(info);
        card.appendChild(actions);
        listEl.appendChild(card);
      })(results[i]);
    }
  };

  Game.prototype._handleLocalMooFile = function (file) {
    if (!file) return;
    var name = file.name || 'local-audio';
    var isAudioType = file.type && file.type.indexOf('audio/') === 0;
    var hasAudioExt = /\.(mp3|wav|m4a|aac|ogg|oga|flac|webm|opus)$/i.test(name);
    if (!isAudioType && !hasAudioExt) {
      this.toast('Please choose an audio file (MP3, WAV, M4A, OGG, etc.).');
      return;
    }

    this.audio.stopPreview();
    if (this._localSessionUrl && global.URL && global.URL.revokeObjectURL) {
      try { global.URL.revokeObjectURL(this._localSessionUrl); } catch (e) {}
    }

    var objUrl = (global.URL && global.URL.createObjectURL) ? global.URL.createObjectURL(file) : '';
    this._localSessionUrl = objUrl;
    this.state.mooSound.localName = name;
    this.state.mooSound.localDataUrl = '';
    this.state.mooSound.mode = 'local';
    this._applyMooSoundToAudio();
    this.syncMooBarUI();

    // Persist smaller audio files (<= 1.5 MB) across page reloads via Data URL
    var self = this;
    if (file.size <= 1500000 && typeof global.FileReader === 'function') {
      try {
        var reader = new global.FileReader();
        reader.onload = function () {
          if (typeof reader.result === 'string' && reader.result.indexOf('data:audio/') === 0) {
            self.state.mooSound.localDataUrl = reader.result;
            self.saveState();
          }
        };
        reader.readAsDataURL(file);
      } catch (e) {}
    } else {
      this.saveState();
      this.toast('Loaded "' + name + '" for this session (over 1.5 MB, not saved after reload).');
    }

    this.audio.playMoo('normal');
    if (file.size <= 1500000) {
      this.toast('Using local moo file: ' + name);
    }
  };

  Game.prototype.toast = function (msg) {
    var container = document.getElementById('toast-container');
    if (!container) return;
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    while (container.children.length > 3) {
      container.removeChild(container.firstChild);
    }
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3200);
  };

  Game.prototype.spawnParticles = function (xNorm, yNorm, type, count) {
    for (var i = 0; i < count; i++) {
      this.particles.push({
        x: xNorm + (Math.random() - 0.5) * 0.06,
        y: yNorm + (Math.random() - 0.5) * 0.04,
        vx: (Math.random() - 0.5) * 0.06,
        vy: -0.05 - Math.random() * 0.08,
        life: 1.0,
        maxLife: 0.9 + Math.random() * 0.6,
        type: type,
        size: 10 + Math.random() * 8
      });
    }
  };

  /* ---------------- CORE GAMEPLAY ACTIONS ---------------- */

  Game.prototype.commandMoo = function () {
    // If viewing the Sunny Meadow Reserve, trigger a Reserve Herd Moo Chorus!
    if (this.activePasture === 'reserve') {
      if (this.state.reserveCattle.length === 0) {
        this.audio.playMoo('normal');
        this.toast('No grown cattle in the Reserve yet — switch to Home or move calves here!');
        return;
      }
      var selfRes = this;
      var chorusCount = Math.min(3, this.state.reserveCattle.length);
      var shuffled = this.state.reserveCattle.slice().sort(function () { return Math.random() - 0.5; });
      for (var rc = 0; rc < chorusCount; rc++) {
        (function (animal, delay) {
          setTimeout(function () {
            selfRes.audio.playMoo(selfRes.state.isNight ? 'normal' : (delay === 0 ? 'normal' : 'morning'));
            animal.mooTimer = 1.8;
            animal.mooText = selfRes.state.isNight ? 'mmmoo... zzz' : 'Moooo! 🌄';
            selfRes.spawnParticles(animal.x, animal.y - 0.12, selfRes.state.isNight ? 'zzz' : 'wave', 1);
          }, delay);
        })(shuffled[rc], rc * 340);
      }
      this.toast(this.state.isNight
        ? 'The Reserve herd murmurs softly in their sleep.'
        : '🌄 The Sunny Meadow Reserve herd moos in chorus!');
      return;
    }

    var name = this.state.cowName;
    if (this.state.isNight) {
      this.audio.playMoo('normal');
      this.cowVis.mooTimer = 1.6;
      this.cowVis.mooText = 'mmmoo... zzz';
      this.spawnParticles(this.cowVis.x, this.cowVis.y - 0.14, 'zzz', 1);
      this.toast(name + ' moos softly in her sleep.');
      return;
    }

    this.audio.playMoo('normal');
    this.cowVis.mooTimer = 1.8;
    var phrases = ['Moooo!', 'Mooo~ 🌿', 'Moooo! ❤️', 'Moo-moo!'];
    if (this.state.cow.milk >= 70) {
      this.cowVis.mooText = 'Mooo! Milk me! 🥛';
    } else if (this.state.cow.hunger <= 35) {
      this.cowVis.mooText = 'Mooo! Hungry! 🌾';
    } else if (this.state.cow.thirst <= 35) {
      this.cowVis.mooText = 'Mooo! Thirsty! 💧';
    } else {
      this.cowVis.mooText = phrases[Math.floor(Math.random() * phrases.length)];
    }

    this.spawnParticles(this.cowVis.x + this.cowVis.facing * 0.08, this.cowVis.y - 0.14, 'wave', 1);
    this.state.cow.happiness = clamp(this.state.cow.happiness + 1.5, 0, 100);

    // Sometimes a calf playfully echoes back!
    var self = this;
    if (this.state.calves.length > 0 && Math.random() < 0.65) {
      var calf = this.state.calves[Math.floor(Math.random() * this.state.calves.length)];
      setTimeout(function () {
        if (!self.state.isNight) {
          self.audio.playMoo('calf');
          calf.mooTimer = 1.2;
          self.spawnParticles(calf.x, calf.y - 0.08, 'heart', 1);
        }
      }, 520);
    }
  };

  Game.prototype.toggleDayNight = function () {
    this.stopMilking();
    this.state.isNight = !this.state.isNight;
    this._applyPhaseToDOM();

    if (this.state.isNight) {
      // Transition to Night -> Cow goes to sleep
      this.hideWakeupBanner();
      this.audio.playNightChime();
      this.cowVis.targetX = 0.30;
      this.cowVis.targetY = 0.68;
      this.cowVis.facing = 1;

      // If bull was visiting, send him politely home
      if (this.bull.active && this.bull.phase !== 'leaving') {
        this.bull.phase = 'leaving';
      }

      // Calves curl up near mom
      for (var i = 0; i < this.state.calves.length; i++) {
        this.state.calves[i].targetX = 0.42 + i * 0.09;
        this.state.calves[i].targetY = 0.72 + (i % 2) * 0.05;
      }

      this.toast('Good night! ' + this.state.cowName + ' is settling down to sleep.');
    } else {
      // Transition to Day -> Wake up, Moo, and Ask to be Milked!
      this.state.day += 1;

      // Overnight rest restores energy, builds up morning milk, ages calves, advances pregnancy
      this.state.cow.energy = clamp(this.state.cow.energy + 55, 75, 100);
      this.state.cow.milk = clamp(Math.max(this.state.cow.milk + 38, 72), 0, 100);
      this.state.cow.hunger = clamp(this.state.cow.hunger - 12, 18, 100);
      this.state.cow.thirst = clamp(this.state.cow.thirst - 12, 18, 100);
      this.state.needsMorningMilk = true;

      for (var c = 0; c < this.state.calves.length; c++) {
        this.state.calves[c].ageDays = (this.state.calves[c].ageDays || 0) + 1;
      }

      // Age Reserve cattle & generate passive morning Reserve harvest!
      if (this.state.reserveCattle.length > 0) {
        for (var rc = 0; rc < this.state.reserveCattle.length; rc++) {
          this.state.reserveCattle[rc].ageDays = (this.state.reserveCattle[rc].ageDays || 3) + 1;
        }
        var gainMilk = this.state.reserveCattle.length;
        var gainCoins = this.state.reserveCattle.length * 5;
        this.state.reservePendingMilk += gainMilk;
        this.state.reservePendingCoins += gainCoins;
      }

      if (this.state.cow.pregnant) {
        this.state.cow.pregnancyProgress = clamp(this.state.cow.pregnancyProgress + 55, 0, 100);
      }

      // Wake up animation & morning moo!
      this.cowVis.targetX = 0.48;
      this.cowVis.targetY = 0.68;
      this.cowVis.mooTimer = 2.6;
      this.cowVis.mooText = 'Good morning! Mooo! 🥛';
      this.spawnParticles(this.cowVis.x, this.cowVis.y - 0.14, 'wave', 2);

      this.audio.playMorningChime();
      var self = this;
      setTimeout(function () {
        if (!self.state.isNight) {
          self.audio.playMoo('morning');
        }
      }, 280);

      this.showWakeupBanner();
      this.toast('☀️ Day ' + this.state.day + '! ' + this.state.cowName + ' woke up and wants to be milked!');

      if (this.state.cow.pregnant && this.state.cow.pregnancyProgress >= 100) {
        setTimeout(function () {
          self.giveBirthToCalf();
        }, 1200);
      }
    }

    this.saveState();
    this.syncUI();
  };

  Game.prototype._applyPhaseToDOM = function () {
    var body = document.body;
    if (this.state.isNight) {
      body.classList.remove('phase-day');
      body.classList.add('phase-night');
      this.elDayNight.setAttribute('aria-checked', 'true');
      document.getElementById('switch-text').textContent = 'Night';
      document.getElementById('phase-label').textContent = 'Starry Night (Sleeping)';
    } else {
      body.classList.remove('phase-night');
      body.classList.add('phase-day');
      this.elDayNight.setAttribute('aria-checked', 'false');
      document.getElementById('switch-text').textContent = 'Day';
      document.getElementById('phase-label').textContent = 'Sunny Day';
    }
  };

  Game.prototype.showWakeupBanner = function () {
    var banner = document.getElementById('wakeup-banner');
    document.getElementById('wakeup-title').textContent = 'Good Morning! ' + this.state.cowName + ' woke up!';
    document.getElementById('wakeup-message').textContent =
      'Mooo! ' + this.state.cowName + ' had a restful sleep and is ready to be milked.';
    banner.classList.remove('hidden');
  };

  Game.prototype.hideWakeupBanner = function () {
    document.getElementById('wakeup-banner').classList.add('hidden');
  };

  Game.prototype.startMilking = function () {
    if (this.state.isNight) {
      this.toast(this.state.cowName + ' is sleeping! Switch to Day to milk her.');
      return;
    }
    if (this.state.cow.milk < 35) {
      this.toast(this.state.cowName + ' needs more milk built up (at least 35%). Feed & water her!');
      return;
    }
    this.milking.active = true;
    this.milking.progress = 0;
    document.getElementById('milking-cow-name').textContent = this.state.cowName;
    this._updateBucketUI();
    this.elMilkingPanel.classList.remove('hidden');
    this.cowVis.targetX = 0.50;
    this.cowVis.targetY = 0.68;
  };

  Game.prototype.stopMilking = function () {
    this.milking.active = false;
    if (this.milking.holdInterval) {
      clearInterval(this.milking.holdInterval);
      this.milking.holdInterval = null;
    }
    if (this.elMilkingPanel) {
      this.elMilkingPanel.classList.add('hidden');
    }
  };

  Game.prototype.pumpMilk = function () {
    if (!this.milking.active) return;
    this.milking.progress = clamp(this.milking.progress + 14, 0, 100);
    this.milking.squirtTimer = 0.28;
    this.audio.playMilkSquirt();
    this.spawnParticles(this.cowVis.x, this.cowVis.y + 0.04, 'milk', 3);
    this._updateBucketUI();

    if (this.milking.progress >= 100) {
      this._finishMilking();
    }
  };

  Game.prototype._updateBucketUI = function () {
    var pct = Math.round(this.milking.progress);
    this.elBucketFill.style.width = pct + '%';
    this.elBucketPct.textContent = pct + '%';
  };

  Game.prototype._finishMilking = function () {
    var milkLevel = this.state.cow.milk;
    var bottles = milkLevel >= 85 ? 3 : (milkLevel >= 60 ? 2 : 1);
    if (this.state.upgrades.clover) {
      bottles += 1;
    }

    this.state.milkBottles += bottles;
    this.state.cow.milk = 6;
    this.state.cow.happiness = clamp(this.state.cow.happiness + 12, 0, 100);
    this.state.needsMorningMilk = false;

    this.stopMilking();
    this.hideWakeupBanner();
    this.audio.playMilkDone();

    this.cowVis.mooTimer = 1.4;
    this.cowVis.mooText = 'Ahh, thanks! Mooo~ 🥛';
    this.spawnParticles(this.cowVis.x, this.cowVis.y - 0.12, 'heart', 5);
    this.toast('🥛 Collected ' + bottles + ' fresh bottle' + (bottles > 1 ? 's' : '') + ' of milk!');
    this.saveState();
    this.syncUI();
  };

  Game.prototype.feedCow = function () {
    if (this.state.isNight) {
      this.toast(this.state.cowName + ' is sleeping! Wait until morning to feed her.');
      return;
    }
    var breed = getBreedById(this.state.cowBreed);
    this.state.cow.hunger = clamp(this.state.cow.hunger + Math.round(28 * breed.careBoost), 0, 100);
    this.state.cow.happiness = clamp(this.state.cow.happiness + Math.round(5 * breed.happyBoost), 0, 100);
    this.cowVis.targetX = 0.24;
    this.cowVis.targetY = 0.67;
    this.cowVis.chewTimer = 2.4;
    this.audio.playFeed();
    this.spawnParticles(0.20, 0.63, 'hay', 6);
    this.toast('🌾 ' + this.state.cowName + ' munches on fresh golden hay!');
    this.saveState();
    this.syncUI();
  };

  Game.prototype.waterCow = function () {
    if (this.state.isNight) {
      this.toast(this.state.cowName + ' is sleeping! Refill water in the morning.');
      return;
    }
    var breed = getBreedById(this.state.cowBreed);
    this.state.cow.thirst = clamp(this.state.cow.thirst + Math.round(32 * breed.careBoost), 0, 100);
    this.state.cow.happiness = clamp(this.state.cow.happiness + Math.round(4 * breed.happyBoost), 0, 100);
    this.cowVis.targetX = 0.75;
    this.cowVis.targetY = 0.69;
    this.cowVis.drinkTimer = 2.2;
    this.audio.playWater();
    this.spawnParticles(0.82, 0.67, 'water', 7);
    this.toast('💧 Cool fresh water filled for ' + this.state.cowName + '!');
    this.saveState();
    this.syncUI();
  };

  Game.prototype.brushCow = function () {
    if (this.state.isNight) {
      this.spawnParticles(this.cowVis.x, this.cowVis.y - 0.1, 'heart', 2);
      this.toast('You gently pat ' + this.state.cowName + ' while she dreams.');
      return;
    }
    var breed = getBreedById(this.state.cowBreed);
    this.state.cow.happiness = clamp(this.state.cow.happiness + Math.round(18 * breed.happyBoost), 0, 100);
    this.state.cow.cleanliness = clamp(this.state.cow.cleanliness + Math.round(10 * breed.careBoost), 0, 100);
    this.audio.playHappyChime();
    this.spawnParticles(this.cowVis.x, this.cowVis.y - 0.1, 'heart', 6);
    this.toast('🪥 ' + this.state.cowName + ' loves being brushed!');
    this.saveState();
    this.syncUI();
  };

  Game.prototype.cleanPasture = function () {
    if (this.state.manures.length === 0 && this.state.cow.cleanliness >= 95) {
      this.toast('✨ The pasture is already spotless!');
      return;
    }
    var removed = this.state.manures.length;
    this.state.manures = [];
    this.state.cow.cleanliness = 100;
    this.state.cow.happiness = clamp(this.state.cow.happiness + 6, 0, 100);
    this.audio.playClean();
    this.spawnParticles(this.cowVis.x, this.cowVis.y, 'sparkle', 8);
    this.toast(removed > 0 ? '🧹 Cleaned ' + removed + ' pasture mess' + (removed > 1 ? 'es' : '') + '!' : '✨ Pasture tidied up!');
    this.saveState();
    this.syncUI();
  };

  Game.prototype.setCowBreed = function (breedId) {
    var breed = getBreedById(breedId);
    this.state.cowBreed = breed.id;
    this.saveState();
    this.syncUI();
    this.renderHerdModal();
    this.renderShopModal();
    this.toast('🐄 ' + this.state.cowName + ' is now a ' + breed.name + '!');
  };

  Game.prototype.setBullGateMode = function (mode) {
    if (mode !== 'manual' && mode !== 'occasional' && mode !== 'frequent') return;
    this.state.bullGateMode = mode;
    if (mode === 'frequent') {
      this.state.cow.bullCooldown = Math.min(this.state.cow.bullCooldown, 6);
    }
    this.saveState();
    this.renderHerdModal();
    var labels = {
      manual: 'Gate Closed: ' + this.state.bullName + ' only visits when you call him.',
      occasional: 'Gate Balanced: ' + this.state.bullName + ' visits occasionally during the day.',
      frequent: 'Gate Open: ' + this.state.bullName + ' will visit frequently!'
    };
    this.toast('🚪 ' + labels[mode]);
  };

  Game.prototype.sendBullHome = function () {
    if (!this.bull.active) {
      this.toast(this.state.bullName + ' is not currently in the pasture.');
      return;
    }
    this.bull.phase = 'leaving';
    this.bull.facing = 1;
    this.audio.playMoo('bull');
    this.toast('🚪 ' + this.state.bullName + ' is heading back through the pasture gate.');
    this.syncUI();
  };

  Game.prototype.inviteBull = function (manual) {
    var bullName = this.state.bullName || 'Barnaby';
    if (this.state.isNight) {
      if (manual) this.toast(bullName + ' the Bull sleeps at night too! Try during the day.');
      return;
    }
    if (this.bull.active) {
      if (manual) this.toast(bullName + ' the Bull is already visiting the pasture!');
      return;
    }
    if (this.state.cow.pregnant) {
      if (manual) this.toast(this.state.cowName + ' is already expecting a calf!');
      return;
    }
    var minStat = manual ? 30 : 45;
    if (this.state.cow.hunger < minStat || this.state.cow.thirst < minStat || this.state.cow.happiness < minStat) {
      if (manual) this.toast('Feed, water, and brush ' + this.state.cowName + ' first so she feels ready for a visit!');
      return;
    }

    if (manual && this.activePasture !== 'home') {
      this.setActivePasture('home');
    }

    this.bull.active = true;
    this.bull.phase = 'entering';
    this.bull.x = 1.12;
    this.bull.y = 0.69;
    this.bull.facing = -1;
    this.bull.timer = 0;
    this.bull.mooTimer = 2.0;

    this.audio.playMoo('bull');
    this.toast('🐂 ' + bullName + ' the Bull is strolling over to visit ' + this.state.cowName + '!');
    this.syncUI();
  };

  Game.prototype.setActivePasture = function (pasture) {
    var target = pasture === 'reserve' ? 'reserve' : 'home';
    if (target === 'reserve') {
      this.stopMilking();
    }
    this.activePasture = target;
    this.syncPastureUI();
  };

  Game.prototype.syncPastureUI = function () {
    var homeTab = document.getElementById('pasture-tab-home');
    var resTab = document.getElementById('pasture-tab-reserve');
    var resOverlay = document.getElementById('reserve-overlay');
    var resCount = document.getElementById('reserve-tab-count');
    var bonusDot = document.getElementById('reserve-bonus-dot');
    var collectBtn = document.getElementById('collect-reserve-btn');
    var resSub = document.getElementById('reserve-overlay-sub');

    if (resCount) resCount.textContent = this.state.reserveCattle.length;
    if (homeTab) {
      if (this.activePasture === 'home') {
        homeTab.classList.add('active');
        homeTab.setAttribute('aria-selected', 'true');
      } else {
        homeTab.classList.remove('active');
        homeTab.setAttribute('aria-selected', 'false');
      }
    }
    if (resTab) {
      if (this.activePasture === 'reserve') {
        resTab.classList.add('active');
        resTab.setAttribute('aria-selected', 'true');
      } else {
        resTab.classList.remove('active');
        resTab.setAttribute('aria-selected', 'false');
      }
    }

    var hasHarvest = this.state.reservePendingMilk > 0 || this.state.reservePendingCoins > 0;
    if (bonusDot) {
      if (hasHarvest) bonusDot.classList.remove('hidden');
      else bonusDot.classList.add('hidden');
    }

    if (resOverlay) {
      if (this.activePasture === 'reserve') resOverlay.classList.remove('hidden');
      else resOverlay.classList.add('hidden');
    }

    if (resSub) {
      if (this.state.reserveCattle.length === 0) {
        resSub.textContent = 'No grown cattle yet — move calves here from the Herd menu!';
      } else {
        resSub.textContent = this.state.reserveCattle.length + ' grown cattle roaming • Tap to pet & hear them moo!';
      }
    }

    if (collectBtn) {
      if (hasHarvest) {
        collectBtn.classList.remove('hidden');
        collectBtn.textContent = '🥛 Collect (+' + this.state.reservePendingMilk + ' 🥛, +' + this.state.reservePendingCoins + ' 🪙)';
      } else {
        collectBtn.classList.add('hidden');
      }
    }
  };

  Game.prototype.collectReserveHarvest = function () {
    var m = this.state.reservePendingMilk;
    var c = this.state.reservePendingCoins;
    if (m <= 0 && c <= 0) {
      this.toast('No Reserve harvest ready yet — your grown herd produces a new harvest each morning!');
      return;
    }
    this.state.milkBottles += m;
    this.state.coins += c;
    this.state.reservePendingMilk = 0;
    this.state.reservePendingCoins = 0;
    this.audio.playMilkDone();
    this.spawnParticles(0.50, 0.62, 'sparkle', 10);
    this.toast('🌄 Collected Reserve Harvest: +' + m + ' Milk & +' + c + ' Coins!');
    this.saveState();
    this.syncPastureUI();
    this.syncUI();
  };

  Game.prototype.moveCalfToReserve = function (calfId) {
    var idx = -1;
    for (var i = 0; i < this.state.calves.length; i++) {
      if (this.state.calves[i].id === calfId) { idx = i; break; }
    }
    if (idx === -1) return;
    var calf = this.state.calves.splice(idx, 1)[0];
    var grown = {
      id: calf.id,
      name: calf.name,
      breedId: calf.breedId || 'holstein',
      ageDays: Math.max(calf.ageDays || 0, 3),
      bornDay: calf.bornDay || 1,
      x: 0.22 + Math.random() * 0.56,
      y: 0.65 + Math.random() * 0.18,
      targetX: 0.25 + Math.random() * 0.50,
      targetY: 0.66 + Math.random() * 0.16,
      facing: Math.random() < 0.5 ? 1 : -1,
      walkTimer: 2 + Math.random() * 4,
      tailPhase: Math.random() * 6,
      mooTimer: 0,
      mooText: ''
    };
    this.state.reserveCattle.push(grown);
    this.saveState();
    this.syncPastureUI();
    this.syncUI();
    this.renderHerdModal();
    this.toast('🌄 ' + grown.name + ' moved to the Sunny Meadow Reserve!');
  };

  Game.prototype.moveReserveToHome = function (animalId) {
    if (this.state.calves.length >= 4) {
      this.toast('Home Pasture is full (4/4). Move one calf to the Reserve first!');
      return;
    }
    var idx = -1;
    for (var i = 0; i < this.state.reserveCattle.length; i++) {
      if (this.state.reserveCattle[i].id === animalId) { idx = i; break; }
    }
    if (idx === -1) return;
    var animal = this.state.reserveCattle.splice(idx, 1)[0];
    animal.x = 0.35 + Math.random() * 0.3;
    animal.y = 0.72;
    animal.targetX = animal.x;
    animal.targetY = animal.y;
    animal.hopPhase = 0;
    this.state.calves.push(animal);
    this.saveState();
    this.syncPastureUI();
    this.syncUI();
    this.renderHerdModal();
    this.toast('🏡 ' + animal.name + ' came back to the Home Pasture!');
  };

  Game.prototype.giveBirthToCalf = function () {
    this.state.cow.pregnant = false;
    this.state.cow.pregnancyProgress = 0;
    if (this.state.bullGateMode === 'frequent') {
      this.state.cow.bullCooldown = 10;
    } else {
      this.state.cow.bullCooldown = this.state.upgrades.bell ? 24 : 38;
    }

    // Pick a fresh calf name not already in home or reserve pasture
    var used = {};
    for (var i = 0; i < this.state.calves.length; i++) {
      used[this.state.calves[i].name] = true;
    }
    for (var r = 0; r < this.state.reserveCattle.length; r++) {
      used[this.state.reserveCattle[r].name] = true;
    }
    var chosenName = CALF_NAMES[Math.floor(Math.random() * CALF_NAMES.length)];
    for (var n = 0; n < CALF_NAMES.length; n++) {
      if (!used[CALF_NAMES[n]]) {
        chosenName = CALF_NAMES[n];
        break;
      }
    }

    // If already 4 calves in Home Pasture, graduate the oldest into the visible Sunny Meadow Reserve!
    if (this.state.calves.length >= 4) {
      var graduated = this.state.calves.shift();
      this.state.reserveCattle.push({
        id: graduated.id,
        name: graduated.name,
        breedId: graduated.breedId || 'holstein',
        ageDays: Math.max(graduated.ageDays || 0, 3),
        bornDay: graduated.bornDay || 1,
        x: 0.22 + Math.random() * 0.56,
        y: 0.65 + Math.random() * 0.18,
        targetX: 0.25 + Math.random() * 0.50,
        targetY: 0.66 + Math.random() * 0.16,
        facing: Math.random() < 0.5 ? 1 : -1,
        walkTimer: 2 + Math.random() * 4,
        tailPhase: Math.random() * 6,
        mooTimer: 0,
        mooText: ''
      });
      this.toast('🌄 Grown calf ' + graduated.name + ' graduated to the Sunny Meadow Reserve!');
    }

    // 55% chance to inherit mother's breed, 45% chance of another heritage breed
    var chosenBreed = Math.random() < 0.55
      ? getBreedById(this.state.cowBreed)
      : COW_BREEDS[Math.floor(Math.random() * COW_BREEDS.length)];

    var newCalf = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      name: chosenName,
      breedId: chosenBreed.id,
      ageDays: 0,
      bornDay: this.state.day,
      x: clamp(this.cowVis.x + 0.1, 0.18, 0.82),
      y: clamp(this.cowVis.y + 0.06, 0.62, 0.84),
      targetX: clamp(this.cowVis.x + 0.14, 0.18, 0.82),
      targetY: 0.74,
      facing: -1,
      walkTimer: 2,
      hopPhase: 0,
      mooTimer: 1.8
    };

    this.state.calves.push(newCalf);
    this.state.totalCalvesRaised += 1;
    this.state.cow.happiness = clamp(this.state.cow.happiness + 20, 0, 100);
    this.state.cow.milk = clamp(this.state.cow.milk + 25, 0, 100);

    this.audio.playCalfBorn();
    var self = this;
    setTimeout(function () { self.audio.playMoo('calf'); }, 450);

    this.spawnParticles(newCalf.x, newCalf.y - 0.08, 'heart', 10);
    this.spawnParticles(newCalf.x, newCalf.y - 0.06, 'sparkle', 8);
    this.toast('🎉 A baby ' + chosenBreed.name + ' calf named ' + chosenName + ' was born!');

    this.saveState();
    this.syncPastureUI();
    this.syncUI();
  };

  /* ---------------- SHOP & HERD MODALS ---------------- */

  Game.prototype.sellAllMilk = function () {
    if (this.state.milkBottles <= 0) {
      this.toast('No milk bottles to sell yet — milk ' + this.state.cowName + ' first!');
      return;
    }
    var pricePerBottle = getBreedById(this.state.cowBreed).milkPrice || 8;
    var earned = this.state.milkBottles * pricePerBottle;
    var count = this.state.milkBottles;
    this.state.milkBottles = 0;
    this.state.coins += earned;
    this.audio.playMilkDone();
    this.toast('🪙 Sold ' + count + ' milk bottle' + (count > 1 ? 's' : '') + ' for ' + earned + ' coins!');
    this.saveState();
    this.syncUI();
    this.renderShopModal();
  };

  Game.prototype.buyApple = function () {
    if (this.state.isNight) {
      this.toast('Save the sweet apple for morning when ' + this.state.cowName + ' wakes up!');
      return;
    }
    if (this.state.coins < 10) {
      this.toast('Need 10 coins! Sell fresh milk to earn coins.');
      return;
    }
    this.state.coins -= 10;
    this.state.cow.hunger = clamp(this.state.cow.hunger + 35, 0, 100);
    this.state.cow.happiness = clamp(this.state.cow.happiness + 25, 0, 100);
    this.audio.playFeed();
    this.commandMoo();
    this.spawnParticles(this.cowVis.x, this.cowVis.y - 0.12, 'heart', 7);
    this.toast('🍎 ' + this.state.cowName + ' loved the crisp sweet apple!');
    this.saveState();
    this.syncUI();
    this.renderShopModal();
  };

  Game.prototype.buyUpgrade = function (key, cost, successMsg) {
    if (this.state.upgrades[key]) {
      this.toast('Already owned!');
      return;
    }
    if (this.state.coins < cost) {
      this.toast('Need ' + cost + ' coins! Milk ' + this.state.cowName + ' and sell bottles.');
      return;
    }
    this.state.coins -= cost;
    this.state.upgrades[key] = true;
    this.audio.playMilkDone();
    this.toast('✨ ' + successMsg);
    this.saveState();
    this.syncUI();
    this.renderShopModal();
  };

  Game.prototype.renderShopModal = function () {
    var pricePerBottle = getBreedById(this.state.cowBreed).milkPrice || 8;
    document.getElementById('shop-milk-count').textContent = this.state.milkBottles;
    var priceEl = document.getElementById('shop-milk-price');
    if (priceEl) priceEl.textContent = pricePerBottle;
    var sellBtn = document.getElementById('sell-milk-btn');
    sellBtn.textContent = this.state.milkBottles > 0
      ? 'Sell All (+' + (this.state.milkBottles * pricePerBottle) + ' 🪙)'
      : 'No Milk';
    sellBtn.disabled = this.state.milkBottles <= 0;

    var upgDefs = [
      { id: 'buy-waterer', key: 'waterer', cost: 40 },
      { id: 'buy-clover', key: 'clover', cost: 60 },
      { id: 'buy-bell', key: 'bell', cost: 50 }
    ];
    for (var i = 0; i < upgDefs.length; i++) {
      var btn = document.getElementById(upgDefs[i].id);
      if (this.state.upgrades[upgDefs[i].key]) {
        btn.textContent = 'Owned ✓';
        btn.disabled = true;
      } else {
        btn.textContent = upgDefs[i].cost + ' 🪙';
        btn.disabled = this.state.coins < upgDefs[i].cost;
      }
    }
  };

  Game.prototype.renderHerdModal = function () {
    var self = this;
    var bullName = this.state.bullName || 'Barnaby';
    document.getElementById('cow-name-input').value = this.state.cowName;
    document.getElementById('bull-name-input').value = bullName;
    document.getElementById('modal-calf-count').textContent = this.state.calves.length;
    document.getElementById('modal-reserve-count').textContent = this.state.reserveCattle.length;
    document.getElementById('total-calves-note').textContent = 'Total calves raised: ' + this.state.totalCalvesRaised;

    // 1. Mother Cow Breeding Status
    var statusEl = document.getElementById('breeding-status-text');
    if (this.state.cow.pregnant) {
      statusEl.textContent = this.state.cowName + ' is expecting a calf! (' + Math.round(this.state.cow.pregnancyProgress) + '% ready)';
    } else if (this.bull.active) {
      statusEl.textContent = bullName + ' the Bull is visiting right now!';
    } else {
      statusEl.textContent = 'Keep ' + this.state.cowName + ' happy and well-fed during the day for visits from ' + bullName + '!';
    }

    // 2. Breed Selector Grid (6 Breeds)
    var breedGrid = document.getElementById('breed-grid');
    if (breedGrid) {
      breedGrid.innerHTML = '';
      for (var bi = 0; bi < COW_BREEDS.length; bi++) {
        (function (breed) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'breed-card' + (self.state.cowBreed === breed.id ? ' active' : '');
          btn.setAttribute('role', 'radio');
          btn.setAttribute('aria-checked', self.state.cowBreed === breed.id ? 'true' : 'false');

          var swatch = document.createElement('span');
          swatch.className = 'breed-swatch';
          swatch.style.background = breedSwatchBackground(breed);

          var txt = document.createElement('span');
          var title = document.createElement('span');
          title.className = 'breed-name';
          title.textContent = breed.name;
          var perk = document.createElement('span');
          perk.className = 'breed-perk';
          perk.textContent = breed.perk;
          txt.appendChild(title);
          txt.appendChild(perk);

          btn.appendChild(swatch);
          btn.appendChild(txt);
          btn.addEventListener('click', function () {
            self.setCowBreed(breed.id);
          });
          breedGrid.appendChild(btn);
        })(COW_BREEDS[bi]);
      }
    }

    // 3. Bull Gate Mode Controls
    var gateModes = ['manual', 'occasional', 'frequent'];
    for (var g = 0; g < gateModes.length; g++) {
      var gBtn = document.getElementById('gate-mode-' + gateModes[g]);
      if (gBtn) {
        if (this.state.bullGateMode === gateModes[g]) gBtn.classList.add('active');
        else gBtn.classList.remove('active');
      }
    }
    var gateHint = document.getElementById('gate-mode-hint');
    if (gateHint) {
      if (this.state.bullGateMode === 'manual') {
        gateHint.textContent = 'Gate closed — ' + bullName + ' only comes when you press Call Bull.';
      } else if (this.state.bullGateMode === 'frequent') {
        gateHint.textContent = 'Gate wide open — ' + bullName + ' visits frequently during the day.';
      } else {
        gateHint.textContent = 'Balanced — occasional daytime visits plus Call Bull anytime.';
      }
    }
    var callBtn = document.getElementById('modal-call-bull-btn');
    var sendBtn = document.getElementById('modal-send-bull-btn');
    if (callBtn && sendBtn) {
      if (this.bull.active && this.bull.phase !== 'leaving') {
        callBtn.classList.add('hidden');
        sendBtn.classList.remove('hidden');
        sendBtn.textContent = '🚪 Send ' + bullName + ' Home';
      } else {
        callBtn.classList.remove('hidden');
        callBtn.textContent = '🐂 Call ' + bullName;
        sendBtn.classList.add('hidden');
      }
    }

    // Helper to build a herd card with inline rename, pet, and move buttons
    var renderAnimalList = function (containerEl, animals, isReserve) {
      containerEl.innerHTML = '';
      if (animals.length === 0) {
        var p = document.createElement('p');
        p.className = 'empty-state';
        p.textContent = isReserve
          ? 'No grown cattle in the Sunny Meadow Reserve yet. Move calves here or raise more than 4 calves!'
          : ('No calves yet! Keep ' + self.state.cowName + ' well-fed and happy during the day — ' + bullName + ' visits or tap "Call Bull".');
        containerEl.appendChild(p);
        return;
      }

      for (var i = 0; i < animals.length; i++) {
        (function (animal) {
          var breed = getBreedById(animal.breedId);
          var stage = isReserve
            ? 'Grown Reserve Cattle'
            : (animal.ageDays >= 3 ? 'Young Heifer' : (animal.ageDays >= 1 ? 'Playful Calf' : 'Newborn Calf'));

          var card = document.createElement('div');
          card.className = 'calf-card';

          var topRow = document.createElement('div');
          topRow.className = 'calf-card-top';

          var left = document.createElement('div');
          left.className = 'calf-card-left';

          var swatch = document.createElement('div');
          swatch.className = 'calf-swatch';
          swatch.style.background = breedSwatchBackground(breed);

          var info = document.createElement('div');
          var strong = document.createElement('strong');
          strong.textContent = animal.name + ' (' + breed.name + ')';
          var sub = document.createElement('p');
          sub.className = 'muted-note';
          sub.textContent = stage + ' • Born Day ' + (animal.bornDay || 1);
          info.appendChild(strong);
          info.appendChild(sub);

          left.appendChild(swatch);
          left.appendChild(info);

          var actions = document.createElement('div');
          actions.className = 'calf-card-actions';

          var petBtn = document.createElement('button');
          petBtn.type = 'button';
          petBtn.className = 'btn-secondary btn-sm';
          petBtn.textContent = 'Pet ❤️';
          petBtn.addEventListener('click', function () {
            self.audio.playMoo(isReserve ? 'normal' : 'calf');
            animal.mooTimer = 1.5;
            animal.mooText = isReserve ? 'Mooo! ❤️' : 'moo! 💕';
            self.spawnParticles(animal.x || 0.5, (animal.y || 0.7) - 0.08, 'heart', 5);
            self.state.cow.happiness = clamp(self.state.cow.happiness + 4, 0, 100);
            self.toast(animal.name + ' lets out a happy moo!');
            self.syncUI();
          });

          var renameToggleBtn = document.createElement('button');
          renameToggleBtn.type = 'button';
          renameToggleBtn.className = 'btn-secondary btn-sm';
          renameToggleBtn.textContent = '✏️';
          renameToggleBtn.title = 'Rename ' + animal.name;

          var moveBtn = document.createElement('button');
          moveBtn.type = 'button';
          moveBtn.className = 'btn-secondary btn-sm';
          moveBtn.textContent = isReserve ? '🏡 Home' : '🌄 Reserve';
          moveBtn.title = isReserve ? 'Bring back to Home Pasture' : 'Move to Sunny Meadow Reserve';
          moveBtn.addEventListener('click', function () {
            if (isReserve) self.moveReserveToHome(animal.id);
            else self.moveCalfToReserve(animal.id);
          });

          actions.appendChild(petBtn);
          actions.appendChild(renameToggleBtn);
          actions.appendChild(moveBtn);

          topRow.appendChild(left);
          topRow.appendChild(actions);

          // Inline Rename Row (toggled by pencil button)
          var renameRow = document.createElement('div');
          renameRow.className = 'calf-rename-row hidden';
          var nameInput = document.createElement('input');
          nameInput.type = 'text';
          nameInput.maxLength = 16;
          nameInput.value = animal.name;
          nameInput.className = 'name-input';
          nameInput.setAttribute('aria-label', 'New name for ' + animal.name);
          var saveRenameBtn = document.createElement('button');
          saveRenameBtn.type = 'button';
          saveRenameBtn.className = 'btn-primary btn-sm';
          saveRenameBtn.textContent = 'Save';

          var commitRename = function () {
            var nextName = nameInput.value.trim().slice(0, 16);
            if (nextName) {
              animal.name = nextName;
              self.saveState();
              self.renderHerdModal();
              self.toast('Renamed to ' + nextName + '!');
            }
          };
          saveRenameBtn.addEventListener('click', commitRename);
          nameInput.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter') commitRename();
          });
          renameToggleBtn.addEventListener('click', function () {
            renameRow.classList.toggle('hidden');
            if (!renameRow.classList.contains('hidden')) {
              nameInput.focus();
              nameInput.select();
            }
          });

          renameRow.appendChild(nameInput);
          renameRow.appendChild(saveRenameBtn);

          card.appendChild(topRow);
          card.appendChild(renameRow);
          containerEl.appendChild(card);
        })(animals[i]);
      }
    };

    renderAnimalList(document.getElementById('calf-list'), this.state.calves, false);
    renderAnimalList(document.getElementById('reserve-list'), this.state.reserveCattle, true);
  };

  /* ---------------- CANVAS TAP INTERACTION ---------------- */

  Game.prototype._onCanvasTap = function (e) {
    var rect = this.canvas.getBoundingClientRect();
    var xNorm = (e.clientX - rect.left) / rect.width;
    var yNorm = (e.clientY - rect.top) / rect.height;

    // Reserve Pasture tap interaction: pet grown cattle directly!
    if (this.activePasture === 'reserve') {
      for (var r = this.state.reserveCattle.length - 1; r >= 0; r--) {
        var animal = this.state.reserveCattle[r];
        var dxR = xNorm - animal.x;
        var dyR = yNorm - animal.y;
        if (dxR * dxR + dyR * dyR < 0.012) {
          if (this.state.isNight) {
            this.spawnParticles(animal.x, animal.y - 0.08, 'heart', 2);
            this.toast(animal.name + ' is sleeping peacefully in the Reserve... Zzz');
          } else {
            this.audio.playMoo('normal');
            animal.mooTimer = 1.6;
            animal.mooText = 'Mooo! ❤️';
            this.spawnParticles(animal.x, animal.y - 0.10, 'heart', 5);
            this.toast('❤️ ' + animal.name + ' is happy to see you!');
          }
          return;
        }
      }
      return;
    }

    // 1. Check if tapped on a manure pile to clean it directly
    for (var m = this.state.manures.length - 1; m >= 0; m--) {
      var pile = this.state.manures[m];
      var dxM = xNorm - pile.x;
      var dyM = yNorm - pile.y;
      if (dxM * dxM + dyM * dyM < 0.0045) {
        this.state.manures.splice(m, 1);
        this.state.cow.cleanliness = clamp(this.state.cow.cleanliness + 18, 0, 100);
        this.audio.playClean();
        this.spawnParticles(pile.x, pile.y, 'sparkle', 6);
        this.toast('🧹 Cleaned up the pasture!');
        this.syncUI();
        return;
      }
    }

    // 2. Check if tapped on a calf
    for (var c = 0; c < this.state.calves.length; c++) {
      var calf = this.state.calves[c];
      var dxC = xNorm - calf.x;
      var dyC = yNorm - calf.y;
      if (dxC * dxC + dyC * dyC < 0.0055) {
        this.audio.playMoo('calf');
        calf.mooTimer = 1.3;
        this.spawnParticles(calf.x, calf.y - 0.08, 'heart', 4);
        this.state.cow.happiness = clamp(this.state.cow.happiness + 3, 0, 100);
        this.toast('❤️ ' + calf.name + ' wags its tail and moos!');
        return;
      }
    }

    // 3. Check if tapped on the mother cow
    var dx = xNorm - this.cowVis.x;
    var dy = yNorm - this.cowVis.y;
    if (dx * dx + dy * dy < 0.014) {
      if (this.state.isNight) {
        this.spawnParticles(this.cowVis.x, this.cowVis.y - 0.1, 'heart', 2);
        this.toast(this.state.cowName + ' is sleeping soundly... Zzz');
      } else if (this.state.cow.milk >= 75 && !this.milking.active) {
        this.startMilking();
      } else {
        this.brushCow();
      }
      return;
    }

    // 4. Tap on hay rack (left side) or water trough (right side)
    if (!this.state.isNight) {
      if (xNorm < 0.25 && yNorm > 0.56 && yNorm < 0.80) {
        this.feedCow();
        return;
      }
      if (xNorm > 0.76 && yNorm > 0.58 && yNorm < 0.84) {
        this.waterCow();
        return;
      }
    }
  };

  /* ---------------- SIMULATION UPDATE LOOP ---------------- */

  Game.prototype._update = function (dt) {
    this.time += dt;
    this.autoSaveTimer += dt;
    this.uiSyncTimer += dt;

    // Smooth Day <-> Night lighting transition
    var targetNight = this.state.isNight ? 1 : 0;
    this.nightBlend += (targetNight - this.nightBlend) * Math.min(1, dt * 3.2);

    var cow = this.state.cow;

    // Update clouds
    for (var i = 0; i < this.clouds.length; i++) {
      this.clouds[i].x += this.clouds[i].speed * dt;
      if (this.clouds[i].x > 1.18) this.clouds[i].x = -0.18;
    }

    // Update particles
    for (var p = this.particles.length - 1; p >= 0; p--) {
      var pt = this.particles[p];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt / pt.maxLife;
      if (pt.life <= 0) this.particles.splice(p, 1);
    }

    // Cow blink & tail
    this.cowVis.tailPhase += dt * (this.state.isNight ? 0.6 : 3.2);
    this.cowVis.blinkTimer -= dt;
    if (this.cowVis.blinkTimer <= 0) {
      this.cowVis.isBlinking = !this.cowVis.isBlinking;
      this.cowVis.blinkTimer = this.cowVis.isBlinking ? 0.14 : (2.4 + Math.random() * 3.2);
    }
    if (this.cowVis.mooTimer > 0) this.cowVis.mooTimer = Math.max(0, this.cowVis.mooTimer - dt);
    if (this.cowVis.chewTimer > 0) this.cowVis.chewTimer = Math.max(0, this.cowVis.chewTimer - dt);
    if (this.cowVis.drinkTimer > 0) this.cowVis.drinkTimer = Math.max(0, this.cowVis.drinkTimer - dt);
    if (this.milking.squirtTimer > 0) this.milking.squirtTimer = Math.max(0, this.milking.squirtTimer - dt);

    if (this.state.isNight) {
      // NIGHTTIME SLEEP SIMULATION
      cow.energy = clamp(cow.energy + dt * 2.6, 0, 100);
      cow.milk = clamp(cow.milk + dt * 1.1, 0, 100);
      cow.hunger = clamp(cow.hunger - dt * 0.18, 10, 100);
      cow.thirst = clamp(cow.thirst - dt * 0.16, 10, 100);

      // Gentle Zzz bubbles while sleeping
      if (Math.random() < dt * 0.85) {
        this.spawnParticles(this.cowVis.x + 0.05, this.cowVis.y - 0.09, 'zzz', 1);
      }

      // Move cow toward cozy straw bed near barn
      this.cowVis.x = lerp(this.cowVis.x, 0.30, Math.min(1, dt * 1.8));
      this.cowVis.y = lerp(this.cowVis.y, 0.69, Math.min(1, dt * 1.8));
    } else {
      // DAYTIME SIMULATION (with subtle breed perks)
      var breed = getBreedById(this.state.cowBreed);
      var hungerDrain = 0.55 * (breed.id === 'highland' ? 0.72 : 1.0);
      var thirstDrain = (this.state.upgrades.waterer ? 0.34 : 0.62) * (breed.id === 'highland' ? 0.85 : 1.0);
      var energyDrain = 0.36 * breed.energyDrain;

      cow.hunger = clamp(cow.hunger - dt * hungerDrain, 0, 100);
      cow.thirst = clamp(cow.thirst - dt * thirstDrain, 0, 100);
      cow.energy = clamp(cow.energy - dt * energyDrain, 5, 100);

      // Manure lowers cleanliness gradually
      if (this.state.manures.length > 0) {
        cow.cleanliness = clamp(cow.cleanliness - dt * (0.25 * this.state.manures.length), 0, 100);
      } else {
        cow.cleanliness = clamp(cow.cleanliness - dt * 0.08, 0, 100);
      }

      // Milk production scales with care & breed!
      var careFactor = (cow.hunger > 30 && cow.thirst > 30) ? 1.0 : 0.25;
      var cloverBoost = this.state.upgrades.clover ? 1.35 : 1.0;
      cow.milk = clamp(cow.milk + dt * 0.92 * careFactor * cloverBoost * breed.milkRate, 0, 100);

      // Happiness responds to needs
      var happyDelta = 0;
      if (cow.hunger < 25 || cow.thirst < 25) happyDelta -= 0.7 / breed.happyBoost;
      if (cow.cleanliness < 35) happyDelta -= 0.5 / breed.happyBoost;
      if (cow.milk > 92) happyDelta -= 0.45; // Uncomfortable if udder stays very full!
      if (this.state.upgrades.bell) happyDelta += 0.22;
      if (happyDelta === 0 && cow.hunger > 55 && cow.thirst > 55) happyDelta += 0.12 * breed.happyBoost;
      cow.happiness = clamp(cow.happiness + dt * happyDelta, 0, 100);

      // Occasional manure appearance
      this.manureTimer -= dt;
      if (this.manureTimer <= 0 && this.state.manures.length < 4) {
        this.state.manures.push({
          x: clamp(this.cowVis.x - this.cowVis.facing * 0.09, 0.16, 0.84),
          y: clamp(this.cowVis.y + 0.06, 0.64, 0.86)
        });
        this.manureTimer = 32 + Math.random() * 22;
      }

      // Occasional spontaneous Mooing!
      this.cowVis.nextAmbientMoo -= dt;
      if (this.cowVis.nextAmbientMoo <= 0 && !this.milking.active) {
        var urgency = (cow.milk >= 82 || cow.hunger <= 30 || cow.thirst <= 30) ? 0.65 : 1.0;
        this.cowVis.nextAmbientMoo = (15 + Math.random() * 14) * urgency;
        this.audio.playMoo('normal');
        this.cowVis.mooTimer = 1.8;
        if (cow.milk >= 82) {
          this.cowVis.mooText = 'Mooo! Time to milk! 🥛';
        } else if (cow.hunger <= 30) {
          this.cowVis.mooText = 'Mooo... hay please! 🌾';
        } else if (cow.thirst <= 30) {
          this.cowVis.mooText = 'Mooo... water! 💧';
        } else if (cow.energy <= 22) {
          this.cowVis.mooText = 'Mooo... sleepy 🌙';
        } else {
          this.cowVis.mooText = 'Moooo~ 🌼';
        }
        this.spawnParticles(this.cowVis.x + this.cowVis.facing * 0.08, this.cowVis.y - 0.14, 'wave', 1);
      }

      // Natural Bull Visit Timer (respects Pasture Gate mode!)
      if (!cow.pregnant && !this.bull.active) {
        if (cow.bullCooldown > 0) {
          cow.bullCooldown = Math.max(0, cow.bullCooldown - dt);
        } else if (this.state.bullGateMode !== 'manual' && cow.hunger > 45 && cow.thirst > 45 && cow.happiness > 45) {
          var baseChance = this.state.bullGateMode === 'frequent' ? 0.065 : 0.018;
          var chancePerSec = this.state.upgrades.bell ? (baseChance * 1.6) : baseChance;
          if (Math.random() < dt * chancePerSec) {
            this.inviteBull(false);
          }
        }
      }

      // Pregnancy progress -> Calf birth!
      if (cow.pregnant) {
        cow.pregnancyProgress = clamp(cow.pregnancyProgress + dt * 2.7, 0, 100);
        if (cow.pregnancyProgress >= 100) {
          this.giveBirthToCalf();
        }
      }

      // Cow gentle wandering during day
      if (!this.milking.active && !this.bull.active) {
        this.cowVis.walkTimer -= dt;
        if (this.cowVis.walkTimer <= 0) {
          this.cowVis.targetX = 0.25 + Math.random() * 0.48;
          this.cowVis.targetY = 0.64 + Math.random() * 0.14;
          this.cowVis.walkTimer = 4.5 + Math.random() * 5.0;
        }
      }

      var dxCow = this.cowVis.targetX - this.cowVis.x;
      var dyCow = this.cowVis.targetY - this.cowVis.y;
      var distCow = Math.sqrt(dxCow * dxCow + dyCow * dyCow);
      if (distCow > 0.006) {
        var speed = 0.095;
        this.cowVis.x += (dxCow / distCow) * Math.min(distCow, speed * dt);
        this.cowVis.y += (dyCow / distCow) * Math.min(distCow, speed * dt);
        this.cowVis.facing = dxCow >= 0 ? 1 : -1;
      }
    }

    // Update Visiting Bull
    if (this.bull.active) {
      if (this.bull.mooTimer > 0) this.bull.mooTimer = Math.max(0, this.bull.mooTimer - dt);
      if (this.bull.phase === 'entering') {
        var meetX = clamp(this.cowVis.x + 0.17, 0.35, 0.80);
        var dxB = meetX - this.bull.x;
        var dyB = this.cowVis.y - this.bull.y;
        this.bull.facing = -1;
        this.bull.x += dxB * Math.min(1, dt * 1.4);
        this.bull.y += dyB * Math.min(1, dt * 1.4);
        if (Math.abs(dxB) < 0.025) {
          this.bull.phase = 'courting';
          this.bull.timer = 5.2;
          this.cowVis.facing = 1;
          this.audio.playMoo('bull');
          this.bull.mooTimer = 1.5;
        }
      } else if (this.bull.phase === 'courting') {
        this.bull.timer -= dt;
        if (Math.random() < dt * 3.0) {
          this.spawnParticles((this.cowVis.x + this.bull.x) * 0.5, this.cowVis.y - 0.14, 'heart', 1);
        }
        if (this.bull.timer <= 0) {
          this.bull.phase = 'leaving';
          this.bull.facing = 1;
          this.state.cow.pregnant = true;
          this.state.cow.pregnancyProgress = 6;
          this.state.cow.happiness = clamp(this.state.cow.happiness + 15, 0, 100);
          this.audio.playMoo('normal');
          this.cowVis.mooTimer = 1.8;
          this.cowVis.mooText = 'Mooo~ ❤️';
          this.toast('💕 ' + this.state.cowName + ' is expecting a baby calf soon!');
          this.saveState();
          this.syncUI();
        }
      } else if (this.bull.phase === 'leaving') {
        this.bull.facing = 1;
        this.bull.x += 0.18 * dt;
        if (this.bull.x > 1.18) {
          this.bull.active = false;
          this.bull.phase = 'idle';
          this.syncUI();
        }
      }
    }

    // Update Calves
    for (var c = 0; c < this.state.calves.length; c++) {
      var calf = this.state.calves[c];
      if (calf.mooTimer > 0) calf.mooTimer = Math.max(0, calf.mooTimer - dt);
      if (this.state.isNight) {
        var bedX = 0.42 + c * 0.085;
        var bedY = 0.74 + (c % 2) * 0.04;
        calf.x = lerp(calf.x, bedX, Math.min(1, dt * 1.6));
        calf.y = lerp(calf.y, bedY, Math.min(1, dt * 1.6));
      } else {
        calf.walkTimer -= dt;
        if (calf.walkTimer <= 0) {
          calf.targetX = clamp(this.cowVis.x + (Math.random() - 0.5) * 0.45, 0.14, 0.86);
          calf.targetY = 0.66 + Math.random() * 0.19;
          calf.walkTimer = 2.4 + Math.random() * 3.6;
        }
        var dxc = calf.targetX - calf.x;
        var dyc = calf.targetY - calf.y;
        var distc = Math.sqrt(dxc * dxc + dyc * dyc);
        if (distc > 0.008) {
          var cSpeed = 0.13;
          calf.x += (dxc / distc) * Math.min(distc, cSpeed * dt);
          calf.y += (dyc / distc) * Math.min(distc, cSpeed * dt);
          calf.facing = dxc >= 0 ? 1 : -1;
          calf.hopPhase += dt * 11;
        }
      }
    }

    // Update Reserve Pasture Grown Cattle
    for (var rc = 0; rc < this.state.reserveCattle.length; rc++) {
      var resCow = this.state.reserveCattle[rc];
      resCow.tailPhase = (resCow.tailPhase || 0) + dt * (this.state.isNight ? 0.6 : 2.8);
      if (resCow.mooTimer > 0) resCow.mooTimer = Math.max(0, resCow.mooTimer - dt);

      if (this.state.isNight) {
        var rBedX = 0.22 + ((rc * 0.14) % 0.60);
        var rBedY = 0.69 + (rc % 2) * 0.08;
        resCow.x = lerp(resCow.x, rBedX, Math.min(1, dt * 1.5));
        resCow.y = lerp(resCow.y, rBedY, Math.min(1, dt * 1.5));
        if (this.activePasture === 'reserve' && Math.random() < dt * 0.35) {
          this.spawnParticles(resCow.x + 0.04, resCow.y - 0.09, 'zzz', 1);
        }
      } else {
        resCow.walkTimer = (resCow.walkTimer || 2) - dt;
        if (resCow.walkTimer <= 0) {
          resCow.targetX = 0.14 + Math.random() * 0.72;
          resCow.targetY = 0.62 + Math.random() * 0.22;
          resCow.walkTimer = 3.5 + Math.random() * 5.0;
        }
        var dxr = resCow.targetX - resCow.x;
        var dyr = resCow.targetY - resCow.y;
        var distr = Math.sqrt(dxr * dxr + dyr * dyr);
        if (distr > 0.006) {
          var rSpeed = 0.075;
          resCow.x += (dxr / distr) * Math.min(distr, rSpeed * dt);
          resCow.y += (dyr / distr) * Math.min(distr, rSpeed * dt);
          resCow.facing = dxr >= 0 ? 1 : -1;
        }
      }
    }

    if (this.uiSyncTimer >= 0.35) {
      this.uiSyncTimer = 0;
      this.syncUI();
    }

    if (this.autoSaveTimer >= 10) {
      this.autoSaveTimer = 0;
      this.saveState();
    }
  };

  /* ---------------- UI SYNCHRONIZATION ---------------- */

  Game.prototype.syncUI = function () {
    var cow = this.state.cow;
    var totalActiveHerd = this.state.calves.length + this.state.reserveCattle.length;
    document.getElementById('day-label').textContent = 'Day ' + this.state.day;
    document.getElementById('milk-count').textContent = this.state.milkBottles;
    document.getElementById('coin-count').textContent = this.state.coins;
    document.getElementById('herd-count').textContent = totalActiveHerd;
    document.getElementById('calf-badge').textContent = totalActiveHerd;
    this.syncPastureUI();

    var stats = [
      { key: 'hunger', lowAlert: 30 },
      { key: 'thirst', lowAlert: 30 },
      { key: 'milk', highAlert: 85 },
      { key: 'happiness', lowAlert: 30 },
      { key: 'cleanliness', lowAlert: 35 },
      { key: 'energy', lowAlert: 25 }
    ];

    for (var i = 0; i < stats.length; i++) {
      var st = stats[i];
      var val = Math.round(cow[st.key]);
      document.getElementById('stat-' + st.key + '-val').textContent = val + '%';
      document.getElementById('bar-' + st.key).style.width = val + '%';
      var item = document.querySelector('.stat-item[data-stat="' + st.key + '"]');
      if (item) {
        var alertOn = (st.lowAlert && val <= st.lowAlert) || (st.highAlert && val >= st.highAlert);
        if (alertOn) item.classList.add('stat-alert');
        else item.classList.remove('stat-alert');
      }
    }

    // Mood chip
    var moodIcon = document.getElementById('mood-icon');
    var moodText = document.getElementById('cow-mood-text');
    if (this.state.isNight) {
      moodIcon.textContent = '😴';
      moodText.textContent = 'Sleeping';
    } else if (cow.milk >= 75) {
      moodIcon.textContent = '🥛';
      moodText.textContent = 'Needs Milking!';
    } else if (cow.hunger <= 30) {
      moodIcon.textContent = '🌾';
      moodText.textContent = 'Hungry';
    } else if (cow.thirst <= 30) {
      moodIcon.textContent = '💧';
      moodText.textContent = 'Thirsty';
    } else if (cow.energy <= 25) {
      moodIcon.textContent = '🌙';
      moodText.textContent = 'Sleepy';
    } else if (cow.happiness >= 75) {
      moodIcon.textContent = '🥰';
      moodText.textContent = 'Happy';
    } else {
      moodIcon.textContent = '😊';
      moodText.textContent = 'Content';
    }

    // Highlight Milk button when ready
    if (!this.state.isNight && (cow.milk >= 65 || this.state.needsMorningMilk)) {
      this.elActMilk.classList.add('pulse-ready');
    } else {
      this.elActMilk.classList.remove('pulse-ready');
    }

    // Dynamic Bull Action Button (Call Bull vs Send Home)
    if (this.elActBull) {
      var bullIcon = this.elActBull.querySelector('.act-icon');
      var bullLabel = this.elActBull.querySelector('.act-label');
      if (this.bull.active && this.bull.phase !== 'leaving') {
        if (bullIcon) bullIcon.textContent = '🚪';
        if (bullLabel) bullLabel.textContent = 'Send Home';
      } else {
        if (bullIcon) bullIcon.textContent = '🐂';
        if (bullLabel) bullLabel.textContent = 'Call Bull';
      }
    }

    // Event Chip (Bull Visit / Pregnancy)
    var chip = document.getElementById('event-chip');
    var chipIcon = document.getElementById('event-chip-icon');
    var chipText = document.getElementById('event-chip-text');
    var bullName = this.state.bullName || 'Barnaby';
    if (this.bull.active) {
      chip.classList.remove('hidden');
      chipIcon.textContent = '🐂';
      chipText.textContent = bullName + ' the Bull is visiting!';
    } else if (cow.pregnant) {
      chip.classList.remove('hidden');
      chipIcon.textContent = '💕';
      chipText.textContent = 'Expecting a calf... ' + Math.round(cow.pregnancyProgress) + '%';
    } else {
      chip.classList.add('hidden');
    }
  };

  /* ---------------- 2D CANVAS RENDERER ---------------- */

  Game.prototype._render = function () {
    var ctx = this.ctx;
    var w = this.width;
    var h = this.height;
    var nb = this.nightBlend;

    // 1. Sky Gradient
    var skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.62);
    skyGrad.addColorStop(0, lerpColor('#5cb4ef', '#0d1530', nb));
    skyGrad.addColorStop(1, lerpColor('#cceeff', '#263766', nb));
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Stars (visible at night)
    if (nb > 0.08) {
      for (var s = 0; s < this.stars.length; s++) {
        var st = this.stars[s];
        var alpha = nb * (0.45 + 0.55 * Math.sin(this.time * 2.2 + st.twinkle));
        ctx.fillStyle = 'rgba(255, 252, 225, ' + alpha.toFixed(2) + ')';
        ctx.beginPath();
        ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3. Sun & Moon
    var sunY = lerp(h * 0.16, h * 0.65, nb);
    if (nb < 0.92) {
      ctx.save();
      ctx.globalAlpha = 1 - nb;
      var sunX = w * 0.82;
      var sunGlow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 54);
      sunGlow.addColorStop(0, 'rgba(255, 236, 130, 0.95)');
      sunGlow.addColorStop(0.5, 'rgba(255, 220, 95, 0.35)');
      sunGlow.addColorStop(1, 'rgba(255, 220, 95, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 54, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe169';
      ctx.beginPath();
      ctx.arc(sunX, sunY, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (nb > 0.08) {
      ctx.save();
      ctx.globalAlpha = nb;
      var moonX = w * 0.80;
      var moonY = lerp(h * 0.60, h * 0.17, nb);
      ctx.fillStyle = '#f8f0c6';
      ctx.beginPath();
      ctx.arc(moonX, moonY, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = lerpColor('#5cb4ef', '#121d3e', nb);
      ctx.beginPath();
      ctx.arc(moonX + 7, moonY - 4, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4. Clouds
    for (var cl = 0; cl < this.clouds.length; cl++) {
      var c = this.clouds[cl];
      this._drawCloud(ctx, c.x * w, c.y * h, 26 * c.scale, nb);
    }

    var unit = clamp(Math.min(w * 0.11, h * 0.18), 36, 68);

    if (this.activePasture === 'reserve') {
      this._renderReservePasture(ctx, w, h, unit, nb);
    } else {
      // 5. Rolling Back Hills (Home Pasture)
      ctx.fillStyle = lerpColor('#7fc265', '#1d3629', nb);
      ctx.beginPath();
      ctx.moveTo(0, h * 0.56);
      ctx.quadraticCurveTo(w * 0.25, h * 0.43, w * 0.52, h * 0.54);
      ctx.quadraticCurveTo(w * 0.78, h * 0.45, w, h * 0.55);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // 6. Main Meadow Ground
      var grassGrad = ctx.createLinearGradient(0, h * 0.54, 0, h);
      grassGrad.addColorStop(0, lerpColor(this.state.upgrades.clover ? '#68b853' : '#74ba57', '#1a3022', nb));
      grassGrad.addColorStop(1, lerpColor('#4f943c', '#122218', nb));
      ctx.fillStyle = grassGrad;
      ctx.fillRect(0, h * 0.54, w, h * 0.46);

      // 7. Cozy Red Barn (left background)
      this._drawBarn(ctx, w * 0.14, h * 0.55, Math.min(w, h) * 0.28, nb);

      // 8. Wooden Pasture Fence
      this._drawFence(ctx, w, h * 0.56, nb);

      // 9. Cozy Straw Sleeping Bed near Barn
      this._drawStrawBed(ctx, w * 0.30, h * 0.72, Math.min(w, h) * 0.16, nb);

      // 10. Wildflowers & Clover
      for (var fl = 0; fl < this.flowers.length; fl++) {
        var fw = this.flowers[fl];
        ctx.fillStyle = nb > 0.5 ? 'rgba(200,210,190,0.35)' : fw.color;
        ctx.beginPath();
        ctx.arc(fw.x * w, fw.y * h, fw.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 11. Hay Rack (left) & Water Trough (right)
      this._drawHayRack(ctx, w * 0.14, h * 0.71, nb);
      this._drawWaterTrough(ctx, w * 0.85, h * 0.73, nb);

      // 12. Manure Piles (if any)
      for (var m = 0; m < this.state.manures.length; m++) {
        this._drawManure(ctx, this.state.manures[m].x * w, this.state.manures[m].y * h, nb);
      }

      // 13. Sort Entities by Y-depth so closer animals draw in front
      var entities = [];
      entities.push({ kind: 'cow', y: this.cowVis.y });
      if (this.bull.active) {
        entities.push({ kind: 'bull', y: this.bull.y });
      }
      for (var ci = 0; ci < this.state.calves.length; ci++) {
        entities.push({ kind: 'calf', y: this.state.calves[ci].y, ref: this.state.calves[ci] });
      }
      entities.sort(function (a, b) { return a.y - b.y; });

      for (var e = 0; e < entities.length; e++) {
        var ent = entities[e];
        if (ent.kind === 'cow') {
          this._drawMotherCow(ctx, this.cowVis.x * w, this.cowVis.y * h, unit, nb);
        } else if (ent.kind === 'bull') {
          this._drawBull(ctx, this.bull.x * w, this.bull.y * h, unit * 1.12, nb);
        } else if (ent.kind === 'calf') {
          this._drawCalf(ctx, ent.ref, unit * 0.62, nb);
        }
      }

      // 14. Milk Bucket when milking
      if (this.milking.active) {
        this._drawMilkBucket(ctx, this.cowVis.x * w, this.cowVis.y * h + unit * 0.62, unit * 0.45);
      }
    }

    // 15. Night Fireflies
    if (nb > 0.25) {
      for (var ff = 0; ff < this.fireflies.length; ff++) {
        var fly = this.fireflies[ff];
        var fx = (fly.x + Math.sin(this.time * fly.speed + fly.phase) * 0.025) * w;
        var fy = (fly.y + Math.cos(this.time * fly.speed * 0.8 + fly.phase) * 0.02) * h;
        var glow = nb * (0.35 + 0.65 * Math.abs(Math.sin(this.time * 2.5 + fly.phase)));
        ctx.fillStyle = 'rgba(235, 255, 130, ' + glow.toFixed(2) + ')';
        ctx.beginPath();
        ctx.arc(fx, fy, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 16. Floating Particles (hearts, Zzz, milk drops, hay, water, sound rings)
    this._drawParticles(ctx, w, h);
  };

  Game.prototype._drawCloud = function (ctx, x, y, r, nb) {
    ctx.fillStyle = nb > 0.5 ? 'rgba(130, 150, 195, 0.26)' : 'rgba(255, 255, 255, 0.86)';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.72, 0, Math.PI * 2);
    ctx.arc(x + r * 0.65, y - r * 0.14, r * 0.82, 0, Math.PI * 2);
    ctx.arc(x + r * 1.35, y + r * 0.04, r * 0.65, 0, Math.PI * 2);
    ctx.fill();
  };

  Game.prototype._drawBarn = function (ctx, cx, groundY, size, nb) {
    var bw = size * 1.15;
    var bh = size * 0.82;
    var left = cx - bw * 0.5;
    var top = groundY - bh;

    // Barn body
    ctx.fillStyle = lerpColor('#c2402b', '#4d1b18', nb);
    ctx.fillRect(left, top + bh * 0.32, bw, bh * 0.68);

    // Gambrel Roof
    ctx.fillStyle = lerpColor('#634334', '#241a18', nb);
    ctx.beginPath();
    ctx.moveTo(left - 6, top + bh * 0.35);
    ctx.lineTo(left + bw * 0.16, top + bh * 0.08);
    ctx.lineTo(cx, top - 4);
    ctx.lineTo(left + bw * 0.84, top + bh * 0.08);
    ctx.lineTo(left + bw + 6, top + bh * 0.35);
    ctx.closePath();
    ctx.fill();

    // White roof trim
    ctx.strokeStyle = lerpColor('#f8f4e8', '#7d879e', nb);
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Double barn door
    var dw = bw * 0.42;
    var dh = bh * 0.48;
    ctx.fillStyle = lerpColor('#962d1c', '#361210', nb);
    ctx.fillRect(cx - dw * 0.5, groundY - dh, dw, dh);
    ctx.strokeStyle = lerpColor('#f5efe0', '#697288', nb);
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - dw * 0.5, groundY - dh, dw, dh);
    ctx.beginPath();
    ctx.moveTo(cx - dw * 0.5, groundY - dh);
    ctx.lineTo(cx + dw * 0.5, groundY);
    ctx.moveTo(cx + dw * 0.5, groundY - dh);
    ctx.lineTo(cx - dw * 0.5, groundY);
    ctx.stroke();

    // Loft Window (glows warm golden at night!)
    var winW = bw * 0.22;
    var winH = bh * 0.18;
    if (nb > 0.2) {
      var glow = ctx.createRadialGradient(cx, top + bh * 0.26, 2, cx, top + bh * 0.26, bw * 0.45);
      glow.addColorStop(0, 'rgba(255, 224, 120, ' + (0.55 * nb).toFixed(2) + ')');
      glow.addColorStop(1, 'rgba(255, 224, 120, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, top + bh * 0.26, bw * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = nb > 0.3 ? '#ffe082' : '#4a3525';
    ctx.fillRect(cx - winW * 0.5, top + bh * 0.18, winW, winH);
    ctx.strokeStyle = lerpColor('#f8f4e8', '#7d879e', nb);
    ctx.strokeRect(cx - winW * 0.5, top + bh * 0.18, winW, winH);
  };

  Game.prototype._drawFence = function (ctx, w, y, nb) {
    var postColor = lerpColor('#b98c5d', '#47392c', nb);
    var railColor = lerpColor('#c99d6e', '#524234', nb);

    ctx.fillStyle = railColor;
    ctx.fillRect(0, y - 16, w, 5);
    ctx.fillRect(0, y - 7, w, 5);

    ctx.fillStyle = postColor;
    var step = 52;
    for (var x = 14; x < w; x += step) {
      ctx.fillRect(x, y - 24, 7, 27);
    }
  };

  Game.prototype._drawStrawBed = function (ctx, x, y, r, nb) {
    ctx.fillStyle = lerpColor('#e5c163', '#5c4e2a', nb);
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.15, r * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = lerpColor('#cfa344', '#473c20', nb);
    ctx.lineWidth = 2;
    ctx.stroke();
  };

  Game.prototype._drawHayRack = function (ctx, x, y, nb) {
    var hayRatio = clamp(this.state.cow.hunger / 100, 0.15, 1);
    // Golden hay mound
    ctx.fillStyle = lerpColor('#e6b843', '#634f21', nb);
    ctx.beginPath();
    ctx.ellipse(x, y - 6, 26 * hayRatio + 8, 13 * hayRatio + 5, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    // Wooden trough frame
    ctx.fillStyle = lerpColor('#9c6839', '#3d2a1b', nb);
    ctx.fillRect(x - 32, y - 6, 64, 15);
    ctx.fillStyle = lerpColor('#7a4e28', '#2e1f14', nb);
    ctx.fillRect(x - 28, y + 8, 6, 9);
    ctx.fillRect(x + 22, y + 8, 6, 9);
  };

  Game.prototype._drawWaterTrough = function (ctx, x, y, nb) {
    var waterRatio = clamp(this.state.cow.thirst / 100, 0.1, 1);
    // Basin outer
    ctx.fillStyle = lerpColor('#7d8b96', '#323d47', nb);
    ctx.beginPath();
    ctx.ellipse(x, y, 32, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Water surface
    ctx.fillStyle = lerpColor('#4fb3e8', '#1f4d73', nb);
    ctx.beginPath();
    ctx.ellipse(x, y - 2, 26 * (0.65 + 0.35 * waterRatio), 9 * (0.65 + 0.35 * waterRatio), 0, 0, Math.PI * 2);
    ctx.fill();

    // Auto waterer pipe indicator if purchased
    if (this.state.upgrades.waterer) {
      ctx.fillStyle = lerpColor('#b2bec3', '#535c68', nb);
      ctx.fillRect(x + 24, y - 22, 6, 20);
      ctx.fillRect(x + 15, y - 22, 14, 5);
    }
  };

  Game.prototype._drawManure = function (ctx, x, y, nb) {
    ctx.fillStyle = lerpColor('#6e4b2a', '#2c1f13', nb);
    ctx.beginPath();
    ctx.ellipse(x, y, 11, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x - 2, y - 4, 7, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x, y - 7, 4, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  };

  Game.prototype._renderReservePasture = function (ctx, w, h, unit, nb) {
    // Distant Highland Ridge
    ctx.fillStyle = lerpColor('#76b377', '#1a2e2c', nb);
    ctx.beginPath();
    ctx.moveTo(0, h * 0.53);
    ctx.quadraticCurveTo(w * 0.20, h * 0.36, w * 0.44, h * 0.50);
    ctx.quadraticCurveTo(w * 0.72, h * 0.34, w, h * 0.49);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Rolling Golden-Sage Reserve Hills
    ctx.fillStyle = lerpColor('#8ac964', '#1e3828', nb);
    ctx.beginPath();
    ctx.moveTo(0, h * 0.56);
    ctx.quadraticCurveTo(w * 0.35, h * 0.46, w * 0.65, h * 0.55);
    ctx.quadraticCurveTo(w * 0.85, h * 0.49, w, h * 0.55);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Lush Reserve Meadow
    var grassGrad = ctx.createLinearGradient(0, h * 0.54, 0, h);
    grassGrad.addColorStop(0, lerpColor('#7bc45c', '#193022', nb));
    grassGrad.addColorStop(1, lerpColor('#4e913e', '#112117', nb));
    ctx.fillStyle = grassGrad;
    ctx.fillRect(0, h * 0.54, w, h * 0.46);

    // Sparkling Meadow Pond (right side)
    ctx.fillStyle = lerpColor('#5bc0eb', '#1d4063', nb);
    ctx.beginPath();
    ctx.ellipse(w * 0.80, h * 0.72, w * 0.14, h * 0.075, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = lerpColor('#a8e4ff', '#3a668f', nb);
    ctx.lineWidth = 1.5;
    var ripple = Math.sin(this.time * 2.5) * 4;
    ctx.beginPath();
    ctx.ellipse(w * 0.79, h * 0.71, w * 0.06 + ripple, h * 0.025, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Cozy Wooden Windmill (left background)
    this._drawWindmill(ctx, w * 0.16, h * 0.55, Math.min(w, h) * 0.28, nb);

    // Tall Shade Oak Tree (right background)
    this._drawOakTree(ctx, w * 0.86, h * 0.55, Math.min(w, h) * 0.25, nb);

    // Split-Rail Reserve Fence
    this._drawFence(ctx, w, h * 0.56, nb);

    // Wildflowers
    for (var fl = 0; fl < this.flowers.length; fl++) {
      var fw = this.flowers[fl];
      ctx.fillStyle = nb > 0.5 ? 'rgba(200,210,190,0.35)' : fw.color;
      ctx.beginPath();
      ctx.arc(fw.x * w, fw.y * h, fw.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Reserve Grown Cattle (sorted by Y-depth)
    if (this.state.reserveCattle.length === 0) {
      ctx.save();
      ctx.font = '700 13px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = nb > 0.5 ? 'rgba(225, 236, 255, 0.82)' : 'rgba(38, 48, 28, 0.78)';
      ctx.fillText('Sunny Meadow Reserve awaits your grown calves!', w * 0.5, h * 0.67);
      ctx.font = '600 11px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('Open the Herd menu (🐮) to move calves here or raise 5+ calves.', w * 0.5, h * 0.73);
      ctx.restore();
      return;
    }

    var sorted = this.state.reserveCattle.slice().sort(function (a, b) { return a.y - b.y; });
    for (var i = 0; i < sorted.length; i++) {
      var animal = sorted[i];
      var breed = getBreedById(animal.breedId);
      this._drawBreedCow(ctx, {
        x: animal.x * w,
        y: animal.y * h,
        s: unit * 0.86,
        nb: nb,
        breed: breed,
        facing: animal.facing || 1,
        sleeping: this.state.isNight,
        tailPhase: animal.tailPhase || 0,
        mooTimer: animal.mooTimer || 0,
        mooText: animal.mooText || '',
        headLift: animal.mooTimer > 0 ? -unit * 0.08 : 0,
        isBlinking: false,
        milkLevel: 45,
        showUdder: false,
        showBell: false,
        isMilking: false,
        name: animal.name
      });
    }
  };

  Game.prototype._drawWindmill = function (ctx, cx, groundY, size, nb) {
    var tw = size * 0.34;
    var th = size * 1.05;
    // Wooden tower
    ctx.fillStyle = lerpColor('#9e744c', '#3d2d21', nb);
    ctx.beginPath();
    ctx.moveTo(cx - tw * 0.7, groundY);
    ctx.lineTo(cx - tw * 0.32, groundY - th);
    ctx.lineTo(cx + tw * 0.32, groundY - th);
    ctx.lineTo(cx + tw * 0.7, groundY);
    ctx.closePath();
    ctx.fill();

    // Spinning wooden blades
    ctx.save();
    ctx.translate(cx, groundY - th + 6);
    ctx.rotate(this.time * 0.55);
    ctx.strokeStyle = lerpColor('#f2e6cf', '#6e768a', nb);
    ctx.lineWidth = 3;
    for (var b = 0; b < 4; b++) {
      ctx.rotate(Math.PI * 0.5);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -size * 0.44);
      ctx.stroke();
      ctx.fillStyle = lerpColor('#f5eedc', '#78849e', nb);
      ctx.globalAlpha = 0.78;
      ctx.fillRect(2, -size * 0.42, size * 0.13, size * 0.28);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  };

  Game.prototype._drawOakTree = function (ctx, cx, groundY, size, nb) {
    ctx.fillStyle = lerpColor('#785032', '#2e1f15', nb);
    ctx.fillRect(cx - size * 0.12, groundY - size * 0.65, size * 0.24, size * 0.65);

    ctx.fillStyle = lerpColor('#4c8f43', '#193322', nb);
    ctx.beginPath();
    ctx.arc(cx, groundY - size * 0.85, size * 0.46, 0, Math.PI * 2);
    ctx.arc(cx - size * 0.32, groundY - size * 0.70, size * 0.34, 0, Math.PI * 2);
    ctx.arc(cx + size * 0.32, groundY - size * 0.70, size * 0.34, 0, Math.PI * 2);
    ctx.fill();
  };

  Game.prototype._drawMotherCow = function (ctx, x, y, s, nb) {
    var breed = getBreedById(this.state.cowBreed);
    var headLift = this.cowVis.mooTimer > 0
      ? -s * 0.10
      : (this.cowVis.chewTimer > 0 || this.cowVis.drinkTimer > 0 ? s * 0.12 : 0);

    this._drawBreedCow(ctx, {
      x: x,
      y: y,
      s: s,
      nb: nb,
      breed: breed,
      facing: this.cowVis.facing,
      sleeping: this.state.isNight,
      tailPhase: this.cowVis.tailPhase,
      mooTimer: this.cowVis.mooTimer,
      mooText: this.cowVis.mooText,
      headLift: headLift,
      isBlinking: this.cowVis.isBlinking,
      milkLevel: this.state.cow.milk,
      showUdder: true,
      showBell: !!this.state.upgrades.bell,
      isMilking: this.milking.active && this.milking.squirtTimer > 0,
      name: this.state.cowName
    });
  };

  Game.prototype._drawBreedCow = function (ctx, opt) {
    var x = opt.x, y = opt.y, s = opt.s, nb = opt.nb, breed = opt.breed;
    var sleeping = opt.sleeping;
    var breathe = Math.sin(this.time * (sleeping ? 2.0 : 3.4) + x * 0.02) * (s * 0.025);
    var facing = opt.facing || 1;

    ctx.save();
    ctx.translate(x, y);

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.20)';
    ctx.beginPath();
    ctx.ellipse(0, sleeping ? s * 0.32 : s * 0.54, s * 0.82, s * 0.20, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(facing, 1);

    // Tail
    var tailSwing = Math.sin(opt.tailPhase || 0) * 0.35;
    ctx.save();
    ctx.translate(-s * 0.68, sleeping ? s * 0.04 : -s * 0.06);
    ctx.rotate(tailSwing);
    ctx.strokeStyle = lerpColor(breed.tail, breed.nightTail, nb);
    ctx.lineWidth = Math.max(3, s * 0.08);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-s * 0.18, s * 0.18, -s * 0.12, s * 0.38);
    ctx.stroke();
    ctx.fillStyle = lerpColor(breed.spot, breed.nightSpot, nb);
    ctx.beginPath();
    ctx.ellipse(-s * 0.12, s * 0.42, s * 0.08, s * 0.11, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Legs & Udder when awake
    if (!sleeping) {
      var legColor = lerpColor(breed.leg, breed.nightLeg, nb);
      var hoofColor = lerpColor('#35353d', '#16171d', nb);
      var legXs = [-s * 0.45, -s * 0.24, s * 0.22, s * 0.43];
      for (var l = 0; l < legXs.length; l++) {
        ctx.fillStyle = legColor;
        ctx.fillRect(legXs[l] - s * 0.075, s * 0.12, s * 0.15, s * 0.38);
        ctx.fillStyle = hoofColor;
        ctx.fillRect(legXs[l] - s * 0.08, s * 0.44, s * 0.16, s * 0.09);
      }

      if (opt.showUdder) {
        var udderScale = 0.72 + ((opt.milkLevel || 50) / 100) * 0.48;
        ctx.fillStyle = lerpColor('#f6b8c0', '#8c6978', nb);
        ctx.beginPath();
        ctx.ellipse(-s * 0.14, s * 0.27, s * 0.22 * udderScale, s * 0.14 * udderScale, 0, 0, Math.PI * 2);
        ctx.fill();

        if (opt.isMilking) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-s * 0.18, s * 0.38);
          ctx.lineTo(-s * 0.04, s * 0.62);
          ctx.moveTo(-s * 0.10, s * 0.38);
          ctx.lineTo(s * 0.02, s * 0.62);
          ctx.stroke();
        }
      }
    }

    // Main Torso
    var bodyY = (sleeping ? s * 0.06 : -s * 0.04) + breathe;
    ctx.fillStyle = lerpColor(breed.base, breed.nightBase, nb);
    ctx.beginPath();
    ctx.ellipse(0, bodyY, s * 0.72, s * (breed.shaggy ? 0.48 : 0.44), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = lerpColor(breed.stroke, breed.nightStroke, nb);
    ctx.lineWidth = 2;
    ctx.stroke();

    // Breed-Specific Coat Patterns!
    var patColor = lerpColor(breed.spot, breed.nightSpot, nb);
    if (breed.pattern === 'spots') {
      // Classic Holstein dairy spots
      ctx.fillStyle = patColor;
      ctx.beginPath();
      ctx.ellipse(-s * 0.22, bodyY - s * 0.12, s * 0.24, s * 0.18, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(s * 0.22, bodyY + s * 0.06, s * 0.19, s * 0.15, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-s * 0.46, bodyY + s * 0.06, s * 0.13, s * 0.11, 0.1, 0, Math.PI * 2);
      ctx.fill();
    } else if (breed.pattern === 'belt') {
      // Belted Galloway crisp white middle belt
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, bodyY, s * 0.71, s * 0.47, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = patColor;
      ctx.fillRect(-s * 0.24, bodyY - s * 0.52, s * 0.48, s * 1.04);
      ctx.restore();
    } else if (breed.pattern === 'shaggy') {
      // Scottish Highland shaggy ginger fur fringe along belly & back
      ctx.fillStyle = patColor;
      for (var t = -4; t <= 4; t++) {
        ctx.beginPath();
        ctx.arc(t * s * 0.13, bodyY + s * 0.35, s * 0.11, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = lerpColor(breed.base, breed.nightBase, nb);
      for (var tb = -3; tb <= 3; tb++) {
        ctx.beginPath();
        ctx.arc(tb * s * 0.15, bodyY - s * 0.38, s * 0.11, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (breed.pattern === 'speckled') {
      // Ayrshire mahogany-red patches & speckles
      ctx.fillStyle = patColor;
      ctx.beginPath();
      ctx.ellipse(-s * 0.18, bodyY - s * 0.10, s * 0.25, s * 0.17, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(s * 0.24, bodyY - s * 0.08, s * 0.16, s * 0.12, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-s * 0.44, bodyY + s * 0.08, s * 0.09, 0, Math.PI * 2);
      ctx.arc(s * 0.04, bodyY + s * 0.16, s * 0.08, 0, Math.PI * 2);
      ctx.fill();
    } else if (breed.pattern === 'fawn' || breed.pattern === 'alpine') {
      // Soft lighter belly shading for Jersey & Brown Swiss
      ctx.fillStyle = lerpColor('#f2dfc4', '#6b6359', nb);
      ctx.globalAlpha = 0.42;
      ctx.beginPath();
      ctx.ellipse(0, bodyY + s * 0.18, s * 0.50, s * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Brass Cowbell Upgrade
    if (opt.showBell) {
      ctx.fillStyle = '#c84b31';
      ctx.fillRect(s * 0.42, bodyY - s * 0.16, s * 0.12, s * 0.34);
      ctx.fillStyle = '#f2c14e';
      ctx.beginPath();
      ctx.arc(s * 0.50, bodyY + s * 0.22, s * 0.11, 0, Math.PI * 2);
      ctx.fill();
    }

    // Head
    var hx = s * 0.68;
    var hy = bodyY - s * 0.18 + (opt.headLift || 0);

    ctx.save();
    ctx.translate(hx, hy);
    if (opt.mooTimer > 0) ctx.rotate(-0.18);

    // Ears
    ctx.fillStyle = lerpColor(breed.base, breed.nightBase, nb);
    ctx.beginPath();
    ctx.ellipse(-s * 0.16, -s * 0.16, s * 0.16, s * 0.08, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = lerpColor(breed.earInner, breed.nightEarInner, nb);
    ctx.beginPath();
    ctx.ellipse(-s * 0.16, -s * 0.16, s * 0.10, s * 0.045, -0.45, 0, Math.PI * 2);
    ctx.fill();

    // Breed-Specific Horns!
    var hornColor = lerpColor('#ead7aa', '#78715e', nb);
    if (breed.horns === 'wide') {
      // Iconic sweeping Scottish Highland horns
      ctx.strokeStyle = hornColor;
      ctx.lineWidth = Math.max(4, s * 0.085);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-s * 0.10, -s * 0.20);
      ctx.quadraticCurveTo(-s * 0.44, -s * 0.28, -s * 0.46, -s * 0.48);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 0.08, -s * 0.22);
      ctx.quadraticCurveTo(s * 0.38, -s * 0.30, s * 0.46, -s * 0.48);
      ctx.stroke();
    } else if (breed.horns === 'lyre') {
      // Ayrshire upturned lyre horns
      ctx.strokeStyle = hornColor;
      ctx.lineWidth = Math.max(3, s * 0.065);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-s * 0.10, -s * 0.22);
      ctx.quadraticCurveTo(-s * 0.24, -s * 0.34, -s * 0.14, -s * 0.44);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 0.06, -s * 0.23);
      ctx.quadraticCurveTo(s * 0.22, -s * 0.34, s * 0.20, -s * 0.45);
      ctx.stroke();
    } else if (breed.horns !== 'none') {
      ctx.fillStyle = hornColor;
      ctx.beginPath();
      ctx.moveTo(-s * 0.12, -s * 0.22);
      ctx.quadraticCurveTo(-s * 0.20, -s * 0.38, -s * 0.04, -s * 0.34);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(s * 0.06, -s * 0.24);
      ctx.quadraticCurveTo(s * 0.04, -s * 0.40, s * 0.18, -s * 0.34);
      ctx.closePath();
      ctx.fill();
    }

    // Head Base
    ctx.fillStyle = lerpColor(breed.base, breed.nightBase, nb);
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.28, s * 0.24, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = lerpColor(breed.stroke, breed.nightStroke, nb);
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Eye patch spot for Holstein / Ayrshire
    if (breed.pattern === 'spots' || breed.pattern === 'speckled') {
      ctx.fillStyle = patColor;
      ctx.beginPath();
      ctx.ellipse(s * 0.04, -s * 0.05, s * 0.12, s * 0.11, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pale muzzle ring for Brown Swiss
    if (breed.pattern === 'alpine') {
      ctx.fillStyle = lerpColor('#e3d4c3', '#7d756d', nb);
      ctx.beginPath();
      ctx.ellipse(s * 0.17, s * 0.09, s * 0.23, s * 0.16, 0.08, 0, Math.PI * 2);
      ctx.fill();
    }

    // Snout / Muzzle
    ctx.fillStyle = lerpColor(breed.muzzle, breed.nightMuzzle, nb);
    ctx.beginPath();
    ctx.ellipse(s * 0.18, s * 0.10, s * 0.20, s * 0.14, 0.08, 0, Math.PI * 2);
    ctx.fill();

    // Nostrils
    ctx.fillStyle = lerpColor(breed.nostril, breed.nightNostril, nb);
    ctx.beginPath();
    ctx.arc(s * 0.14, s * 0.08, s * 0.032, 0, Math.PI * 2);
    ctx.arc(s * 0.26, s * 0.09, s * 0.032, 0, Math.PI * 2);
    ctx.fill();

    // Open mouth when mooing!
    if (opt.mooTimer > 0) {
      ctx.fillStyle = '#7a2e3a';
      ctx.beginPath();
      ctx.ellipse(s * 0.21, s * 0.19, s * 0.075, s * 0.055, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Eye (closed when sleeping or blinking)
    if (sleeping || opt.isBlinking) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(s * 0.05, -s * 0.05, s * 0.05, 0.15, Math.PI - 0.15);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s * 0.05, -s * 0.05, s * 0.052, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#181820';
      ctx.beginPath();
      ctx.arc(s * 0.065, -s * 0.05, s * 0.028, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fluffy Highland Forehead Bangs (iconic peek-a-boo hair!)
    if (breed.pattern === 'shaggy') {
      ctx.fillStyle = lerpColor('#d47b3a', '#734423', nb);
      ctx.beginPath();
      ctx.ellipse(s * 0.02, -s * 0.14, s * 0.21, s * 0.10, 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-s * 0.08, -s * 0.14);
      ctx.lineTo(s * 0.02, -s * 0.02);
      ctx.lineTo(s * 0.11, -s * 0.12);
      ctx.lineTo(s * 0.18, -s * 0.03);
      ctx.lineTo(s * 0.22, -s * 0.15);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
    ctx.restore();

    // Speech Bubble when Mooing!
    if (opt.mooTimer > 0 && opt.mooText) {
      this._drawSpeechBubble(ctx, x + facing * s * 0.65, y - s * 0.78, opt.mooText);
    }

    // Nameplate
    if (opt.name) {
      ctx.save();
      ctx.font = '700 12px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = nb > 0.5 ? 'rgba(235, 242, 255, 0.85)' : 'rgba(40, 32, 22, 0.82)';
      ctx.fillText(opt.name, x, y + (sleeping ? s * 0.56 : s * 0.74));
      ctx.restore();
    }
  };

  Game.prototype._drawBull = function (ctx, x, y, s, nb) {
    var facing = this.bull.facing;
    var breathe = Math.sin(this.time * 3.0) * (s * 0.02);

    ctx.save();
    ctx.translate(x, y);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, s * 0.54, s * 0.85, s * 0.20, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(facing, 1);

    // Sturdy Legs
    var legXs = [-s * 0.45, -s * 0.22, s * 0.22, s * 0.45];
    for (var l = 0; l < legXs.length; l++) {
      ctx.fillStyle = lerpColor('#4a2f24', '#261814', nb);
      ctx.fillRect(legXs[l] - s * 0.08, s * 0.12, s * 0.16, s * 0.38);
      ctx.fillStyle = '#1b1412';
      ctx.fillRect(legXs[l] - s * 0.085, s * 0.44, s * 0.17, s * 0.09);
    }

    // Muscular Body
    ctx.fillStyle = lerpColor('#5c392b', '#2e1d18', nb);
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.04 + breathe, s * 0.76, s * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();

    // Broad shoulders hump
    ctx.fillStyle = lerpColor('#4a2c20', '#241511', nb);
    ctx.beginPath();
    ctx.ellipse(s * 0.28, -s * 0.14 + breathe, s * 0.42, s * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.save();
    ctx.translate(s * 0.70, -s * 0.18 + breathe);

    // Curved Bull Horns
    ctx.strokeStyle = '#efe2be';
    ctx.lineWidth = Math.max(4, s * 0.08);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-s * 0.08, -s * 0.20);
    ctx.quadraticCurveTo(-s * 0.26, -s * 0.42, -s * 0.02, -s * 0.44);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.12, -s * 0.20);
    ctx.quadraticCurveTo(s * 0.26, -s * 0.42, s * 0.36, -s * 0.36);
    ctx.stroke();

    // Head shape
    ctx.fillStyle = lerpColor('#4f3023', '#291914', nb);
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.30, s * 0.25, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Snout
    ctx.fillStyle = lerpColor('#8c6b5d', '#4f3c36', nb);
    ctx.beginPath();
    ctx.ellipse(s * 0.19, s * 0.10, s * 0.19, s * 0.13, 0.08, 0, Math.PI * 2);
    ctx.fill();

    // Golden Nose Ring!
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(s * 0.24, s * 0.18, s * 0.075, 0, Math.PI * 2);
    ctx.stroke();

    // Friendly Eye
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(s * 0.06, -s * 0.05, s * 0.048, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#181820';
    ctx.beginPath();
    ctx.arc(s * 0.075, -s * 0.05, s * 0.026, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.restore();

    if (this.bull.mooTimer > 0) {
      this._drawSpeechBubble(ctx, x, y - s * 0.78, 'MOOOO! 🐂');
    }

    ctx.save();
    ctx.font = '700 11px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = nb > 0.5 ? 'rgba(235, 242, 255, 0.85)' : 'rgba(45, 30, 18, 0.85)';
    ctx.fillText(this.state.bullName || 'Barnaby', x, y + s * 0.72);
    ctx.restore();
  };

  Game.prototype._drawCalf = function (ctx, calf, s, nb) {
    var breed = getBreedById(calf.breedId);
    var sleeping = this.state.isNight;
    var growScale = 1 + Math.min(calf.ageDays || 0, 3) * 0.08;
    var cs = s * growScale;
    var hop = sleeping ? 0 : Math.abs(Math.sin(calf.hopPhase || 0)) * 3.5;

    var x = calf.x * this.width;
    var y = calf.y * this.height - hop;

    ctx.save();
    ctx.translate(x, y);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.beginPath();
    ctx.ellipse(0, sleeping ? cs * 0.28 : cs * 0.50 + hop, cs * 0.74, cs * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(calf.facing || 1, 1);

    // Legs when awake
    if (!sleeping) {
      var legXs = [-cs * 0.38, -cs * 0.18, cs * 0.18, cs * 0.38];
      for (var l = 0; l < legXs.length; l++) {
        ctx.fillStyle = lerpColor(breed.leg, breed.nightLeg, nb);
        ctx.fillRect(legXs[l] - cs * 0.07, cs * 0.10, cs * 0.14, cs * 0.36);
      }
    }

    // Body
    var bodyY = sleeping ? cs * 0.08 : -cs * 0.02;
    ctx.fillStyle = lerpColor(breed.base, breed.nightBase, nb);
    ctx.beginPath();
    ctx.ellipse(0, bodyY, cs * 0.66, cs * (breed.shaggy ? 0.44 : 0.40), 0, 0, Math.PI * 2);
    ctx.fill();

    // Breed pattern on calf
    if (breed.pattern === 'belt') {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, bodyY, cs * 0.65, cs * 0.43, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = lerpColor(breed.spot, breed.nightSpot, nb);
      ctx.fillRect(-cs * 0.22, bodyY - cs * 0.46, cs * 0.44, cs * 0.92);
      ctx.restore();
    } else if (breed.pattern === 'spots' || breed.pattern === 'speckled') {
      ctx.fillStyle = lerpColor(breed.spot, breed.nightSpot, nb);
      ctx.beginPath();
      ctx.ellipse(-cs * 0.12, bodyY - cs * 0.05, cs * 0.24, cs * 0.18, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Head
    ctx.save();
    ctx.translate(cs * 0.62, bodyY - cs * 0.18);
    ctx.fillStyle = lerpColor(breed.base, breed.nightBase, nb);
    ctx.beginPath();
    ctx.ellipse(0, 0, cs * 0.30, cs * 0.26, 0.05, 0, Math.PI * 2);
    ctx.fill();

    // Floppy cute calf ear
    ctx.fillStyle = lerpColor(breed.spot, breed.nightSpot, nb);
    ctx.beginPath();
    ctx.ellipse(-cs * 0.18, -cs * 0.12, cs * 0.18, cs * 0.09, -0.5, 0, Math.PI * 2);
    ctx.fill();

    // Muzzle
    ctx.fillStyle = lerpColor(breed.muzzle, breed.nightMuzzle, nb);
    ctx.beginPath();
    ctx.ellipse(cs * 0.18, cs * 0.09, cs * 0.19, cs * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eye
    if (sleeping) {
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cs * 0.06, -cs * 0.04, cs * 0.055, 0.1, Math.PI - 0.1);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#181820';
      ctx.beginPath();
      ctx.arc(cs * 0.06, -cs * 0.04, cs * 0.055, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(cs * 0.075, -cs * 0.055, cs * 0.02, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cute fluffy Highland calf bangs!
    if (breed.pattern === 'shaggy') {
      ctx.fillStyle = lerpColor('#d47b3a', '#734423', nb);
      ctx.beginPath();
      ctx.ellipse(cs * 0.02, -cs * 0.15, cs * 0.22, cs * 0.11, 0.1, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    ctx.restore();

    if (calf.mooTimer > 0) {
      this._drawSpeechBubble(ctx, x, y - cs * 0.72, 'moo! 💕');
    }

    ctx.save();
    ctx.font = '700 10px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = nb > 0.5 ? 'rgba(220, 232, 255, 0.8)' : 'rgba(40, 32, 22, 0.78)';
    ctx.fillText(calf.name, x, y + (sleeping ? cs * 0.50 : cs * 0.68));
    ctx.restore();
  };

  Game.prototype._drawMilkBucket = function (ctx, x, y, r) {
    // Metal pail
    ctx.fillStyle = '#c4cfd6';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.85, y - r * 0.6);
    ctx.lineTo(x + r * 0.85, y - r * 0.6);
    ctx.lineTo(x + r * 0.68, y + r * 0.6);
    ctx.lineTo(x - r * 0.68, y + r * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7e8c96';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Foamy milk inside top
    var fill = clamp(this.milking.progress / 100, 0.05, 1);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(x, y - r * 0.58 + (1 - fill) * r * 0.15, r * 0.78, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
  };

  Game.prototype._drawSpeechBubble = function (ctx, x, y, text) {
    ctx.save();
    ctx.font = '700 12px -apple-system, BlinkMacSystemFont, sans-serif';
    var padX = 10;
    var textW = ctx.measureText(text).width;
    var bw = textW + padX * 2;
    var bh = 26;
    var bx = clamp(x - bw * 0.5, 8, this.width - bw - 8);
    var by = clamp(y - bh * 0.5, 8, this.height - bh - 8);

    ctx.fillStyle = 'rgba(255, 253, 245, 0.96)';
    ctx.strokeStyle = '#d4b882';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(bx, by, bw, bh, 12);
    } else {
      ctx.rect(bx, by, bw, bh);
    }
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#2d2419';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + bw * 0.5, by + bh * 0.5 + 1);
    ctx.restore();
  };

  Game.prototype._drawParticles = function (ctx, w, h) {
    for (var i = 0; i < this.particles.length; i++) {
      var pt = this.particles[i];
      var px = pt.x * w;
      var py = pt.y * h;
      ctx.save();
      ctx.globalAlpha = clamp(pt.life, 0, 1);

      if (pt.type === 'heart') {
        ctx.font = Math.round(pt.size) + 'px sans-serif';
        ctx.fillText('❤️', px, py);
      } else if (pt.type === 'zzz') {
        ctx.font = '700 ' + Math.round(pt.size + 2) + 'px sans-serif';
        ctx.fillStyle = '#dbe8ff';
        ctx.fillText('Zzz', px, py);
      } else if (pt.type === 'milk') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(px, py, 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (pt.type === 'water') {
        ctx.fillStyle = '#63c5ff';
        ctx.beginPath();
        ctx.arc(px, py, 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (pt.type === 'hay') {
        ctx.fillStyle = '#f0c34a';
        ctx.fillRect(px, py, 7, 2.5);
      } else if (pt.type === 'sparkle') {
        ctx.font = Math.round(pt.size) + 'px sans-serif';
        ctx.fillText('✨', px, py);
      } else if (pt.type === 'wave') {
        var radius = (1 - pt.life) * 34 + 8;
        ctx.strokeStyle = 'rgba(255, 240, 165, 0.9)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(px, py, radius, -0.7, 0.7);
        ctx.stroke();
      }
      ctx.restore();
    }
  };

  Game.prototype._loop = function (now) {
    var dt = (now - this.lastFrame) / 1000;
    this.lastFrame = now;
    // Clamp delta time so switching tabs or locking phone screen doesn't break physics
    if (dt < 0) dt = 0;
    if (dt > 0.15) dt = 0.15;

    this._update(dt);
    this._render();

    var self = this;
    global.requestAnimationFrame(function (t) { self._loop(t); });
  };

  // Start once DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      global.meadowMooGame = new Game();
    });
  } else {
    global.meadowMooGame = new Game();
  }
})(window);
