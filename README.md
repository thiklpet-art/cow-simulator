# Meadow Moo — Cross-Platform Cow Simulator 🐄

A cozy, cross-platform browser game where you care for your own dairy cow, milk her, welcome visiting bulls, raise spotted calves, and control the day/night cycle.

## Features
- **Realistic Cow Care:** Feed golden hay, refill fresh water, brush/pet your cow, clean pasture messes, monitor energy, and milk her interactively as her udder fills.
- **Interactive Milking & Dairy Stand:** Pump fresh milk into a bucket, collect milk bottles, sell them for farm coins, and buy treats (Sweet Apples) and permanent farm upgrades (Automatic Waterer, Clover Pasture, Brass Cowbell).
- **Moo on Command & Ambient Mooing:** Your cow moos naturally during the day (with contextual speech bubbles when hungry, thirsty, or ready to milk) and moos immediately whenever you press the **MOO!** button (or key `M`). Calves even echo back!
- **Customizable Moo Sound (Synthetic / Public Domain / Local File):** Use the **Moo Sound Bar** to switch anytime between the built-in synthetic cow moo, a live **Public Domain–only** online search (verified `CC0` & `PDM` recordings via Openverse & Wikimedia Commons with one-tap preview), or your own local audio file (MP3, WAV, M4A, etc.).
- **Day / Night Control & Sleep:** Flip the top **Day / Night switch** (or key `D`) anytime. At night, the sky fills with stars and fireflies, the barn lantern glows, and your cow (plus her calves) curls up on her straw bed to sleep and restore energy.
- **Morning Wake-Up Milking Prompt:** When switched back to Day, your cow wakes up, lets out a cheerful morning **"Mooo!"**, and shows a prominent banner reminding you she is ready to be milked.
- **6 Selectable Cow Breeds with Subtle Perks:** Choose between **Holstein Friesian** (+20% milk speed), **Scottish Highland** (shaggy ginger coat, bangs & wide horns, -30% energy/hunger drain), **Jersey** (+3 coins per milk bottle), **Brown Swiss** (+15% milk speed & calmer mood), **Belted Galloway** (+25% happiness from brushing/pets), and **Ayrshire** (+15% faster food/water/care recovery).
- **Bull Pasture Gate Control & Custom Names:** Rename your mother cow, your visiting bull (default **Barnaby**), every calf, and every grown cow in the Reserve. Control bull visits with the **Pasture Gate** (`Manual Only`, `Occasional`, or `Frequent`) plus instant **Call Bull** and **Send Home** buttons.
- **Interactive Second Pasture (Sunny Meadow Reserve):** Switch anytime between **Home Pasture** and **Sunny Meadow Reserve** right on the pasture stage. See all your grown cattle roaming, sleeping at night, and mooing in chorus; move calves between pastures; and collect a passive **Morning Reserve Harvest** (+1 Milk & +5 Coins per Reserve cow each morning)!
- **Zero-Dependency Audio & Graphics:** Procedural HTML5 Canvas 2D art and synthesized Web Audio API sound effects (formant-filtered cow/bull/calf moos, milking squirts, chimes) — works completely offline with no external assets.

## How to Run
1. **Desktop (PC / Mac / Linux):** Double-click `index.html` to open directly in any browser, **or** serve the folder locally:
   ```bash
   python -m http.server 8080
   ```
   Then open `http://localhost:8080` in your browser.
2. **Mobile (iPhone / iPad / Android):** Host the folder on any static web server (or your local network via `python -m http.server 8080` and visit `http://<your-computer-ip>:8080` from your phone). On iOS Safari, tap **Share → Add to Home Screen** for a full-screen app experience.

## Desktop Keyboard Shortcuts
| Key | Action |
| --- | --- |
| `M` | Make the cow moo |
| `Space` | Start milking / pump milk |
| `D` | Toggle Day / Night switch |
| `1` | Feed Hay |
| `2` | Refill Water |
| `3` | Brush Cow |
| `4` | Clean Pasture |
| `Esc` | Close active panel/modal |

## System Requirements & Device Compatibility
**Meadow Moo is fully compatible with older devices, including the iPhone X (2017).**

It was engineered specifically to avoid heavy WebGL shaders, external runtime bundles, and newer-only browser APIs:

| Platform | Minimum Requirement | Verified / Supported Details |
| --- | --- | --- |
| **iPhone / iPad (iOS / iPadOS)** | **iOS 15.0+ (Safari / WebKit)** — *iPhone X (iOS 16.7), iPhone 8, iPhone SE (2nd gen)+* | Uses `viewport-fit=cover` and `env(safe-area-inset-*)` for the iPhone X notch/home bar, caps Canvas pixel ratio at `2x` (preventing 3x Retina overdraw on A11 Bionic), uses `webkitAudioContext` fallback with first-tap audio unlock, and avoids ES2020+/CSS-nesting features unsupported on Safari 15–16. |
| **Android** | **Android 8.0+** (Chrome 80+, Firefox 80+, Samsung Internet 12+) | Touch-optimized buttons (`>= 44px`), portrait and landscape layouts. |
| **Windows PC** | **Windows 10 / 11** (Chrome, Edge, Firefox) | Full mouse + keyboard shortcut support; works offline via `file://` or HTTP. |
| **macOS** | **macOS 10.15 Catalina+** (Safari 14+, Chrome, Firefox) | Smooth 60 FPS Canvas 2D + Web Audio support. |
| **Hardware Specs** | **2 GB RAM**, Dual-Core CPU, any HTML5 Canvas 2D display | No dedicated GPU or WebGL required; minimal memory footprint (~25–45 MB browser tab). |

> **Note on iOS Silent Mode:** On iPhone/iPad, make sure the physical Ring/Silent switch on the side of the device is not set to Silent to hear Web Audio cow moos, and tap anywhere once to unlock audio.
