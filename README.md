# 🏎️ Clutch Time

**Beat the clock. Earn the stars.**

Clutch Time is a top-down arcade time-trial racer that runs in your browser. Drift through 12 handmade tracks, dodge hazards, and finish fast enough to earn all three stars on every level. It's one HTML file with no downloads or installs, and it works on desktop and mobile.

<!-- PLAY_LINK_START -->
**▶️ [Play Clutch Time](https://aura67man.github.io/Clutch-Time/)** _(live once GitHub Pages is turned on, see "Publish on GitHub Pages" below)_
<!-- PLAY_LINK_END -->

---

## 🎮 How to play

Get from the start line through every checkpoint to the finish as fast as you can. The faster you finish, the more stars you earn. Take too long and you'll get **TIME'S UP** and have to try again.

### Controls

| Action | Keyboard | Touch |
|---|---|---|
| Gas | `W` / `↑` | Gas button (bottom right) |
| Brake / reverse | `S` / `↓` | Brake button (bottom right) |
| Steer | `A` `D` / `←` `→` | Left / right buttons (bottom left) |
| Handbrake (drift) | `Space` | Drift button (above gas) |
| Respawn at checkpoint | `Q` | Respawn button (top corner) |
| Restart level | `R` | Pause menu → Restart |
| Pause | `Esc` / `P` | Pause button (top corner) |

On touch screens you can steer, accelerate and drift at the same time.

---

## ⭐ Star system

Every level has three target times:

| Result | What you need |
|---|---|
| ⭐⭐⭐ | Finish at or under the 3-star time |
| ⭐⭐ | Finish at or under the 2-star time |
| ⭐ | Finish before the time limit |
| ❌ TIME'S UP | The timer passes the limit |

The star bar under the timer shows the next target and how far ahead or behind you are. After each checkpoint you'll see your split against your best run.

### Ways to save time

- **Drift bonus:** every full second of clean on-road drifting takes **0.2 s** off your time.
- **Boost pads** give you a big burst of speed for a moment.
- **Shortcuts** through gravel are only faster if you drive them cleanly.

### Ways to lose time

- Hitting a cone: **+0.5 s**
- Falling into a gap or respawning: **+2.0 s**, and you restart from your last checkpoint
- Going off-road or hitting walls slows you down a lot

### Star times for every level

<!-- STAR_TIMES_START -->
| # | Level | World | ⭐⭐⭐ | ⭐⭐ | Time limit |
|---|---|---|---|---|---|
| 1 | First Gear | Sunny Suburbs | 22.9s | 27.3s | 34.9s |
| 2 | Cone Zone | Sunny Suburbs | 23.0s | 27.4s | 35.1s |
| 3 | Hairpin Hill | Sunny Suburbs | 23.7s | 28.2s | 36.1s |
| 4 | Turbo Lane | Sunny Suburbs | 23.2s | 27.6s | 35.3s |
| 5 | Ramp It | Dusty Canyon | 23.1s | 27.5s | 35.2s |
| 6 | Slick Slide | Dusty Canyon | 24.5s | 29.2s | 37.4s |
| 7 | Mesa Sprint | Dusty Canyon | 25.4s | 30.2s | 38.6s |
| 8 | Canyon Run | Dusty Canyon | 40.0s | 47.6s | 60.9s |
| 9 | Rush Hour | Neon Night City | 38.1s | 45.4s | 58.0s |
| 10 | Drift District | Neon Night City | 29.0s | 34.5s | 44.2s |
| 11 | Gridlock | Neon Night City | 36.0s | 42.8s | 54.8s |
| 12 | Clutch Time | Neon Night City | 46.8s | 55.7s | 71.2s |
<!-- STAR_TIMES_END -->

---

## 🗺️ Worlds

**World 1: Sunny Suburbs.** Wide roads and gentle corners to learn the basics.
1. First Gear
2. Cone Zone
3. Hairpin Hill
4. Turbo Lane

**World 2: Dusty Canyon** _(needs 8 ⭐)._ Ramps, gaps and oil slicks.

5. Ramp It
6. Slick Slide
7. Mesa Sprint
8. Canyon Run

**World 3: Neon Night City** _(needs 20 ⭐)._ Tight streets, moving barriers and a final gauntlet.

9. Rush Hour
10. Drift District
11. Gridlock
12. Clutch Time

Get at least 1 star on a level to unlock the next one.

---

## 🚗 Garage

Unlock new cars by collecting stars, and pick from 6 paint colours. All cars handle exactly the same, so star times are fair no matter what you drive.

| Car | Unlocks at |
|---|---|
| Hatch | Start |
| Muscle | 10 ⭐ |
| Rally | 20 ⭐ |
| Hyper | 32 ⭐ |

---

## 👻 Ghost racing

When you set a new best time, the game saves a ghost of that run. On later attempts you'll race against a see-through copy of your best run. You can turn the ghost on or off in the pause menu.

Your progress, best times, ghosts and settings are saved in your browser.

---

## 💻 Running it yourself

### Play locally

Download `index.html` and double-click it. That's it.

### Publish on GitHub Pages

1. Go to the repo's **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Choose the `main` branch and the `/ (root)` folder, then click **Save**.
4. After a minute or two, the game will be live at the link GitHub shows you.

### Dev mode

Add `?dev=1` to the end of the URL to show an FPS counter and a **Watch autopilot** button on each level.

### Verify the levels

The star times come from a built-in autopilot that drives every level. To re-check every level and print the star times, run this with [Node.js](https://nodejs.org) (no packages needed):

```bash
node tools/verify.mjs
```

---

## 📁 Project structure

```
index.html         The whole game: physics, levels, graphics, sound and UI
tools/verify.mjs   Drives the autopilot through every level and checks the star times
README.md          This file
```

Built with plain JavaScript and the Canvas 2D API. Every graphic is drawn in code and every sound is generated in code, with no libraries and no asset files.

---

## 🙌 Credits

Built with [Claude Code](https://claude.com/claude-code).
The star-rated time trials were inspired by classic browser racing games like Moto X3M and Drift Boss. All tracks, art and code are original.
