import { glide, leave, reducedMotion, swapText } from "../skills/ui-motion/assets/motion.js";

const $ = (id) => document.getElementById(id);

// ---- The firing ----------------------------------------------------------
// Time is minutes after midnight. 07:00 to 19:00 takes 24 s at 1x: 30 minutes per second.
const START = 420, NOW = 920, END = 1140, RATE = 30;
const PEAK_AT = 1000, HOLD_END = 1045, PEAK_T = 1240;
const POINTS = [[420, 20], [660, 600], [920, 1084], [1000, 1240], [1045, 1240], [1140, 950]];
const PHASES = [
  { name: "Drying", start: 420 },
  { name: "Climb", start: 510 },
  { name: "Glaze melt", start: 950 },
  { name: "Hold", start: 1000 },
  { name: "Cooling", start: 1045 },
];
const CONES = [1160, 1220, 1240];
const CLAY = [184, 128, 84], CELADON = [112, 186, 160], CELADON_DEEP = [10, 52, 44];
// Chamber stop sets by temperature: c = centre, m = middle, k = corners (interpolated between temperatures)
const GLOW = [
  [500, { c: [43, 38, 35], m: [30, 26, 24], k: [18, 14, 12] }],
  [700, { c: [168, 48, 24], m: [196, 82, 42], k: [58, 18, 12] }],
  [1084, { c: [255, 179, 107], m: [240, 122, 53], k: [168, 58, 24] }],
  [1240, { c: [255, 251, 230], m: [255, 224, 138], k: [240, 160, 64] }],
];
const KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"]);
const PLAY_D = "M8 5v14l11-7z", PAUSE_D = "M7 5h4v14H7zM13 5h4v14h-4z";

// Monotone cubic (Fritsch-Carlson): passes through the points and never overshoots them
const XS = POINTS.map((p) => p[0]), YS = POINTS.map((p) => p[1]);
const SLOPES = (() => {
  const n = XS.length, d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) d.push((YS[i + 1] - YS[i]) / (XS[i + 1] - XS[i]));
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let k = 0; k < n - 1; k++) {
    if (d[k] === 0) { m[k] = 0; m[k + 1] = 0; continue; }
    const a = m[k] / d[k], b = m[k + 1] / d[k], s = a * a + b * b;
    if (s > 9) { const t = 3 / Math.sqrt(s); m[k] = t * a * d[k]; m[k + 1] = t * b * d[k]; }
  }
  return m;
})();

/** Temperature in degrees at a minute of the firing. Monotone cubic through the points. */
function tempAt(minute) {
  if (minute <= XS[0]) return YS[0];
  if (minute >= XS[XS.length - 1]) return YS[YS.length - 1];
  let i = 0;
  while (minute > XS[i + 1]) i++;
  const h = XS[i + 1] - XS[i], t = (minute - XS[i]) / h;
  const t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * YS[i] + (t3 - 2 * t2 + t) * h * SLOPES[i]
    + (-2 * t3 + 3 * t2) * YS[i + 1] + (t3 - t2) * h * SLOPES[i + 1];
}

const clock = (m) => {
  const s = Math.floor(m);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};
const degrees = (t) => `${Math.round(t).toLocaleString("en-US")}°`;
const smooth = (a, b, x) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const rgb = (c) => `rgb(${c.join(",")})`;
const X = (m) => m - START; // chart: one unit per minute
const Y = (t) => 316 - (t * 276) / 1300; // chart: 0 to 1,300 degrees over 276 units, base at 316
function glowAt(t) {
  if (t <= GLOW[0][0]) return GLOW[0][1];
  for (let i = 1; i < GLOW.length; i++) {
    const [t1, s1] = GLOW[i];
    if (t <= t1) {
      const [t0, s0] = GLOW[i - 1];
      const k = (t - t0) / (t1 - t0);
      return { c: mix(s0.c, s1.c, k), m: mix(s0.m, s1.m, k), k: mix(s0.k, s1.k, k) };
    }
  }
  return GLOW[GLOW.length - 1][1];
}
function phaseIndex(minute) {
  let index = 0;
  PHASES.forEach((p, i) => { if (minute >= p.start) index = i; });
  return index;
}
function untilText(minutes) {
  const total = Math.ceil(minutes), h = Math.floor(total / 60), mm = total % 60;
  return h ? `${h} h ${mm} min` : `${mm} min`;
}
function statusText(minute, t) {
  const name = PHASES[phaseIndex(minute)].name;
  if (minute >= END) return `Cooled to ${degrees(t)}. Firing complete.`;
  if (minute < PEAK_AT) return `${name}. Peak of ${degrees(PEAK_T)} in ${untilText(PEAK_AT - minute)}.`;
  if (minute < HOLD_END) return `Holding at ${degrees(PEAK_T)} until ${clock(HOLD_END)}.`;
  return "Cooling, about 950° by 19:00.";
}
function headingText(minute) {
  if (minute >= END) return "Kiln 2 has finished firing";
  if (minute >= HOLD_END) return "Kiln 2 is cooling";
  return "Kiln 2 is firing now";
}
/** Path through samples of a curve, one point every `step` minutes. */
function samplePath(toXY, step = 4) {
  let d = "";
  for (let m = START; m <= END; m += step) {
    const [x, y] = toXY(m);
    d += `${d ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}
/** The same shape scaled to another peak, for the small curves in the panel and the dialog. */
const scaled = (m, peak) => 20 + ((tempAt(m) - 20) * (peak - 20)) / (PEAK_T - 20);
const miniCurve = (peak) =>
  samplePath((m) => [6 + ((m - START) / 720) * 308, 112 - (scaled(m, peak) / 1300) * 104], 6);

// ---- The kiln drawing ------------------------------------------------------
// Pots: the shape is drawn in units around its base point and scaled. Heights are in units.
const POTS = [
  { x: 170, base: 184, s: 0.75, shadow: 24, foot: 16, gloss: "M-28-20C-32-36-28-50-20-60",
    parts: ["M-18 0C-40-8-38-44-20-62C-12-72-14-88-6-112H6C14-88 12-72 20-62C38-44 40-8 18 0Z"] },
  { x: 320, base: 184, s: 0.8, shadow: 54, foot: 22, gloss: "M-40-22C-42-14-38-8-30-4",
    parts: ["M-52-44C-50-10-28 0 0 0C28 0 50-10 52-44Z", "M-52-44A52 9 0 1 0 52-44A52 9 0 1 0-52-44Z"] },
  { x: 165, base: 274, s: 0.7, shadow: 48, foot: 30, gloss: "M-38-16C-44-34-42-50-32-64",
    parts: ["M-40 0C-50-26-46-58-30-74H30C46-58 50-26 40 0Z", "M-36-72H36V-86H-36Z", "M-7-86A7 7 0 1 0 7-86A7 7 0 1 0-7-86Z"] },
  { x: 300, base: 274, s: 0.7, shadow: 20, foot: 12, gloss: "M-19-30V-56",
    parts: ["M-14 0C-18-10-14-18-14-30V-50C-14-58-24-62-24-74V-88H24V-74C24-62 14-58 14-50V-30C14-18 18-10 14 0Z"] },
  { x: 130, base: 346, s: 0.8, shadow: 56, foot: 0, ring: "M-34-7A34 6 0 1 0 34-7A34 6 0 1 0-34-7Z",
    parts: ["M-54-7A54 12 0 1 0 54-7A54 12 0 1 0-54-7Z"] },
  { x: 195, base: 346, s: 0.5, shadow: 52, foot: 22, parts: ["M-52-44C-50-10-28 0 0 0C28 0 50-10 52-44Z", "M-52-44A52 9 0 1 0 52-44A52 9 0 1 0-52-44Z"] },
  { x: 245, base: 346, s: 0.8, shadow: 24, foot: 14, handle: "M22-24C36-24 36-8 20-8",
    parts: ["M-22-30H22C22-12 14 0 0 0C-14 0-22-12-22-30Z"] },
  { x: 300, base: 346, s: 0.5, shadow: 52, foot: 22, parts: ["M-52-44C-50-10-28 0 0 0C28 0 50-10 52-44Z", "M-52-44A52 9 0 1 0 52-44A52 9 0 1 0-52-44Z"] },
];
const CONE_BASE = { x: [360, 418, 476], y: 346 };

function potMarkup(p) {
  const shade = p.parts.map((d) => `<path class="shade" d="${d}"/>`).join("");
  const pool = p.parts.map((d) => `<path class="pool" d="${d}"/>`).join("");
  const gloss = p.gloss ? `<path class="gloss" d="${p.gloss}"/>` : "";
  const handle = p.handle ? `<path class="handle" d="${p.handle}"/>` : "";
  const ring = p.ring ? `<path class="fine" d="${p.ring}"/>` : "";
  const foot = p.foot ? `<ellipse class="foot" cx="0" cy="0" rx="${p.foot}" ry="3"/>` : "";
  return `<g transform="translate(${p.x} ${p.base}) scale(${p.s})"><ellipse class="contact" cx="0" cy="0" rx="${p.shadow}" ry="4"/>${handle}${shade}${pool}${gloss}${ring}${foot}</g>`;
}
/** Cone centreline bends from upright to about 110 degrees, with the tip falling toward the shelf. */
function conePath(p) {
  const L = 64, N = 12, w0 = 11, total = 1.9 * p, ds = L / N;
  const centre = [], angle = [];
  let x = 0, y = 0;
  for (let i = 0; i <= N; i++) {
    const s = i / N, a = total * s * s;
    centre.push([x, y]);
    angle.push(a);
    if (i < N) { x += ds * Math.sin(a); y -= ds * Math.cos(a); }
  }
  const left = [], right = [];
  centre.forEach(([cx, cy], i) => {
    const w = (w0 * (1 - (i / N) * 0.92)) / 2, a = angle[i];
    left.push([cx + Math.cos(a) * w, cy + Math.sin(a) * w]);
    right.push([cx - Math.cos(a) * w, cy - Math.sin(a) * w]);
  });
  return `M${[...left, ...right.reverse()].map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join("L")}Z`;
}
/** Three coils on each side wall, zigzagging between the front and back edges. */
function coilPath(side, r) {
  const fx = side === "left" ? 80 : 520, bx = side === "left" ? 110 : 490;
  const yf = 90 + 300 * r, yb = 110 + 260 * r;
  let d = "";
  for (let k = 0; k <= 8; k++) {
    const t = k / 8;
    const x = fx + (bx - fx) * t, y = yf + (yb - yf) * t + (k % 2 ? -5 : 5);
    d += `${k ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}

const el = {
  temp: $("temp"), status: $("status"), heading: $("now-title"), scrub: $("scrub"), label: $("label"),
  guide: $("guide"), dot: $("dot"), past: $("past"), clip: $("clip"), halo: $("halo"), back: $("back"),
  glowCore: $("glowCore"), glowMid: $("glowMid"), glowEdge: $("glowEdge"), poolB: $("poolB"),
  shadeA: $("shadeA"), shadeB: $("shadeB"), shadeC: $("shadeC"),
  glowOver: document.querySelectorAll(".glow-over"), coils: [], pots: null, shades: null, pools: null,
  glosses: null, handles: null, cones: [], chips: [],
  marker: $("marker"), phaseBtns: [...document.querySelectorAll(".phase-btn")],
  play: $("play"), playLabel: $("play-label"), playIcon: $("play-icon"), live: $("live"),
  announce: $("announce"),
};

function buildKiln() {
  $("pots").innerHTML = POTS.map(potMarkup).join("");
  $("cones").innerHTML = CONE_BASE.x
    .map((x) => `<g transform="translate(${x} ${CONE_BASE.y})"><path class="cone-plaque" d="M-10 0H10V4H-10Z"/><path class="cone-body" d=""/></g>`)
    .join("");
  const coils = [];
  for (const side of ["left", "right"]) {
    for (const r of [0.22, 0.5, 0.78]) {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("class", "coil");
      path.setAttribute("d", coilPath(side, r));
      $("coils").append(path);
      coils.push(path);
    }
  }
  el.coils = coils;
  el.shades = document.querySelectorAll(".shade");
  el.pools = document.querySelectorAll(".pool");
  el.glosses = document.querySelectorAll(".gloss");
  el.handles = document.querySelectorAll(".handle");
  el.cones = [...document.querySelectorAll(".cone-body")];
  el.chips = [...document.querySelectorAll(".cone-chip")];
  el.cones.forEach((c, i) => c.setAttribute("d", conePath(0)));
}

const chartPath = samplePath((m) => [X(m), Y(tempAt(m))]);
$("plan").setAttribute("d", chartPath);
$("past").setAttribute("d", chartPath);
$("area").setAttribute("d", `${chartPath}L720 316L0 316Z`);
buildKiln();

let m = NOW, speed = 1, playing = false, phaseIdx = -1;
let raf = 0, timer = 0, lastTs = 0, tween = 0;

function announce(text) { el.announce.textContent = text; }

function updatePhaseUI() {
  el.marker.style.translate = `${phaseIdx * 100}% 0`;
  el.phaseBtns.forEach((b, i) => {
    if (i === phaseIdx) b.setAttribute("aria-current", "step");
    else b.removeAttribute("aria-current");
  });
}

function drawKiln(t, tMax) {
  // Chamber: brighter in the middle, darker toward the corners, driven by the temperature
  const glow = glowAt(t);
  const heat = smooth(480, 1000, t);
  el.glowCore.setAttribute("stop-color", rgb(glow.c));
  el.glowMid.setAttribute("stop-color", rgb(glow.m));
  el.glowEdge.setAttribute("stop-color", rgb(glow.k));
  el.back.setAttribute("fill", "url(#backGlow)");
  // Side walls take the corner colour, ceiling and floor the middle colour
  el.glowOver.forEach((p, i) => { p.setAttribute("fill", rgb(i < 2 ? glow.k : glow.m)); p.style.opacity = (smooth(420, 1100, t) * 0.6).toFixed(2); });
  el.halo.setAttribute("fill", rgb(glow.m));
  el.halo.setAttribute("opacity", (heat * 0.8).toFixed(2));

  // Coils: set through style, because the CSS stroke would otherwise win over an attribute
  const coilColor = rgb(mix(mix([74, 60, 50], [240, 110, 40], smooth(300, 800, t)), [255, 236, 170], smooth(800, 1240, t)));
  const coilHot = smooth(400, 900, t);
  el.coils.forEach((c) => {
    c.style.stroke = coilColor;
    c.style.strokeWidth = "3.5";
    c.style.filter = coilHot > 0.05 ? `drop-shadow(0 0 ${(4 + 6 * coilHot).toFixed(1)}px rgba(255,160,70,${(0.9 * coilHot).toFixed(2)}))` : "none";
  });

  // Pots: raw clay turns celadon as the glaze melts, and warms with the heat
  const g = smooth(1150, 1240, tMax);
  // Heat tints unglazed clay only, so glazed pots stay celadon against the bright wall
  const hot = smooth(400, 1100, t) * 0.35 * (1 - g);
  const base = mix(mix(CLAY, CELADON, g), [255, 150, 70], hot);
  // Warm rim on the light side, which faces the centre of the chamber
  const rim = smooth(900, 1240, t) * 0.3;
  const light = mix(mix(base, [255, 255, 255], 0.28), [255, 226, 160], rim), dark = mix(base, [20, 10, 5], 0.45);
  el.shadeA.setAttribute("stop-color", rgb(light));
  el.shadeB.setAttribute("stop-color", rgb(base));
  el.shadeC.setAttribute("stop-color", rgb(dark));
  el.poolB.setAttribute("stop-color", rgb(mix(base, CELADON_DEEP, 0.6)));
  el.shades.forEach((p) => p.setAttribute("stroke", rgb(mix(base, [20, 10, 5], 0.6))));
  el.handles.forEach((p) => p.setAttribute("stroke", rgb(mix(base, [20, 10, 5], 0.45))));
  el.pools.forEach((p) => p.style.opacity = (g * 0.9).toFixed(2));
  el.glosses.forEach((p) => p.style.opacity = (g * 0.85).toFixed(2));

  // Cones: bend over in the 25 degrees before their temperature, and stay bent
  CONES.forEach((temp, i) => {
    const p = smooth(temp - 25, temp, tMax);
    el.cones[i].setAttribute("d", conePath(p));
    el.chips[i].toggleAttribute("data-bent", tMax >= temp);
    el.chips[i].querySelector(".chip-state").textContent = tMax >= temp ? "Bent" : "Standing";
  });
}

function render() {
  const t = tempAt(m), tMax = tempAt(Math.min(m, PEAK_AT)), x = X(m), y = Y(t);
  el.temp.textContent = degrees(t);
  el.status.textContent = statusText(m, t);
  el.heading.textContent = headingText(m);
  el.scrub.value = Math.round(m);
  el.scrub.setAttribute("aria-valuetext", `${clock(m)}, ${Math.round(t).toLocaleString("en-US")} degrees`);
  el.label.textContent = `${clock(m)} · ${degrees(t)}`;
  el.label.style.setProperty("--x", `${((x / 720) * 100).toFixed(2)}%`);
  el.label.classList.toggle("is-end", x > 560);
  el.label.classList.toggle("is-start", x < 90);
  el.guide.setAttribute("x1", x);
  el.guide.setAttribute("x2", x);
  el.dot.setAttribute("cx", x);
  el.dot.setAttribute("cy", y);
  el.clip.setAttribute("width", x);
  el.past.setAttribute("stroke-dasharray", `${(x / 720).toFixed(4)} 1`);
  drawKiln(t, tMax);

  const idx = phaseIndex(m);
  if (idx !== phaseIdx) {
    phaseIdx = idx;
    updatePhaseUI();
    if (playing) announce(`${PHASES[idx].name} at ${clock(PHASES[idx].start)}.`);
  }
}

function setTime(value) {
  m = Math.min(END, Math.max(START, value));
  render();
}

function cancelTween() {
  cancelAnimationFrame(tween);
  tween = 0;
}
/** Glide to a minute in about 600 ms, ease-out. Dragging the handle cancels it. */
function tweenTo(target) {
  cancelTween();
  if (reducedMotion()) return setTime(target);
  const from = m, start = performance.now(), duration = 600;
  const step = (now) => {
    const k = Math.min(1, (now - start) / duration);
    setTime(from + (target - from) * (1 - (1 - k) ** 3));
    tween = k < 1 ? requestAnimationFrame(step) : 0;
  };
  tween = requestAnimationFrame(step);
}

function updatePlay() {
  swapText(el.playLabel, playing ? "Pause" : "Play");
  el.playIcon.setAttribute("d", playing ? PAUSE_D : PLAY_D);
}
function stopLoop() {
  cancelAnimationFrame(raf);
  clearTimeout(timer);
  raf = 0;
  timer = 0;
}
function schedule() {
  // Reduced motion: step a few times per second instead of every frame
  if (reducedMotion()) timer = setTimeout(() => tick(performance.now()), 250);
  else raf = requestAnimationFrame(tick);
}
function tick(now) {
  raf = 0;
  timer = 0;
  const dt = Math.min(0.5, (now - lastTs) / 1000);
  lastTs = now;
  setTime(m + dt * RATE * speed);
  if (m >= END) {
    pause();
    announce("Firing complete at 19:00.");
    return;
  }
  if (playing) schedule();
}
function play() {
  cancelTween();
  if (m >= END) setTime(START);
  playing = true;
  updatePlay();
  lastTs = performance.now();
  schedule();
}
function pause() {
  playing = false;
  stopLoop();
  updatePlay();
}

el.play.addEventListener("click", () => (playing ? pause() : play()));
el.live.addEventListener("click", () => { pause(); tweenTo(NOW); });
el.phaseBtns.forEach((btn, i) => btn.addEventListener("click", () => { pause(); tweenTo(PHASES[i].start); }));
el.scrub.addEventListener("pointerdown", () => { cancelTween(); pause(); });
el.scrub.addEventListener("keydown", (e) => { if (KEYS.has(e.key)) { cancelTween(); pause(); } });
el.scrub.addEventListener("input", () => setTime(Number(el.scrub.value)));
document.querySelectorAll('input[name="speed"]').forEach((r) =>
  r.addEventListener("change", () => (speed = Number(r.value))),
);
document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });

// ---- Firings table ---------------------------------------------------------
const tone = { Firing: "accent", Planned: "", Done: "success", Cracked: "danger" };
const rows = $("rows");
const menu = $("menu");
const seed = [
  { load: "Celadon tea bowls", kiln: "Kiln 2", start: "Today, 07:00", peak: 1240, status: "Firing", notes: "Celadon glaze on the outside. Hold the peak for the full 45 minutes." },
  { load: "Bisque, evening class", kiln: "Kiln 1", start: "Today, 18:00", peak: 1000, status: "Planned", notes: "Bisque only, no glaze. Check the cones before unloading." },
  { load: "Ash glaze test tiles", kiln: "Kiln 1", start: "Tomorrow, 08:30", peak: 1280, status: "Planned", notes: "Ten test tiles, each with a different ash mix. Peak is set higher to test the melt." },
  { load: "Stoneware dinner plates", kiln: "Kiln 2", start: "Mon, 07:15", peak: 1260, status: "Done", notes: "Finished. Four plates cracked on the rim and are kept for the glaze record." },
  { load: "Large moon jar", kiln: "Kiln 2", start: "Sat, 06:00", peak: 1220, status: "Cracked", notes: "Cracked during cooling. Try a slower cool after the peak next time." },
];
let nextId = 1;
let current = null; // row whose menu is open
let opener = null; // name button that opened the panel
let detailRow = null;
let lastPeak = 1240;
const sort = { key: null, dir: 1 };

function makeRow(f) {
  const tr = document.createElement("tr");
  const id = nextId++;
  tr.dataset.id = String(id);
  tr.dataset.status = f.status;
  tr.firing = { ...f, id };
  tr.innerHTML = `<td><button class="name-btn" type="button"></button></td><td class="opt"></td><td class="opt"></td><td class="num"></td><td><span class="ui-badge"></span></td><td class="actions-cell"><button class="ui-btn m-press more" data-icon-only data-size="sm" type="button" popovertarget="menu"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.75"/><circle cx="12" cy="12" r="1.75"/><circle cx="19" cy="12" r="1.75"/></svg></button></td>`;
  const name = tr.querySelector(".name-btn");
  name.textContent = f.load;
  name.addEventListener("click", () => openDetail(tr, name));
  tr.children[1].textContent = f.kiln;
  tr.children[2].textContent = f.start;
  tr.children[3].textContent = degrees(f.peak);
  const badge = tr.querySelector(".ui-badge");
  badge.textContent = f.status;
  badge.dataset.tone = tone[f.status];
  const more = tr.querySelector(".more");
  more.setAttribute("aria-label", `Actions for ${f.load}`);
  more.addEventListener("click", () => { current = tr; prepareMenu(tr); });
  return tr;
}

function flash(tr) {
  tr.classList.remove("flash");
  void tr.offsetWidth;
  tr.classList.add("flash");
}
function visibleRows() { return [...rows.children].filter((tr) => !tr.hidden); }
function visibleSibling(tr, dir) {
  let s = dir < 0 ? tr.previousElementSibling : tr.nextElementSibling;
  while (s && s.hidden) s = dir < 0 ? s.previousElementSibling : s.nextElementSibling;
  return s;
}
function applyFilter() {
  const value = document.querySelector("#filter input:checked").value;
  for (const tr of rows.children) tr.hidden = value !== "all" && tr.dataset.status !== value;
  $("empty").hidden = visibleRows().length > 0;
}
function updateCounts() {
  const all = [...rows.children];
  const counts = {
    all: all.length,
    Planned: all.filter((tr) => tr.dataset.status === "Planned").length,
    Done: all.filter((tr) => tr.dataset.status === "Done").length,
  };
  for (const [key, n] of Object.entries(counts)) swapText(document.querySelector(`[data-count="${key}"]`), String(n));
}
function sortRows() {
  if (!sort.key) return;
  const value = (tr) => (sort.key === "peak" ? tr.firing.peak : tr.firing.load);
  const list = [...rows.children].sort((a, b) => {
    const x = value(a), y = value(b);
    return (typeof x === "number" ? x - y : x.localeCompare(y)) * sort.dir;
  });
  rows.append(...list);
}
function showSort() {
  document.querySelectorAll(".sort").forEach((btn) => {
    const on = btn.dataset.key === sort.key;
    btn.closest("th").setAttribute("aria-sort", on ? (sort.dir === 1 ? "ascending" : "descending") : "none");
  });
}
document.querySelectorAll(".sort").forEach((btn) =>
  btn.addEventListener("click", () => {
    const key = btn.dataset.key;
    sort.dir = sort.key === key ? -sort.dir : 1;
    sort.key = key;
    showSort();
    glide(rows, sortRows);
  }),
);
$("filter").addEventListener("change", () => glide(rows, applyFilter));
$("show-all").addEventListener("click", () => {
  document.querySelector('#filter input[value="all"]').checked = true;
  glide(rows, applyFilter);
});

function prepareMenu(tr) {
  const planned = tr.firing.status === "Planned";
  menu.querySelector('[data-act="up"]').hidden = !planned;
  menu.querySelector('[data-act="down"]').hidden = !planned;
  menu.querySelector('[data-act="up"]').disabled = !visibleSibling(tr, -1);
  menu.querySelector('[data-act="down"]').disabled = !visibleSibling(tr, 1);
}
function move(tr, dir) {
  const sibling = visibleSibling(tr, dir);
  if (!sibling) return;
  sort.key = null;
  showSort();
  glide(rows, () => (dir < 0 ? rows.insertBefore(tr, sibling) : rows.insertBefore(sibling, tr)));
  flash(tr);
  tr.querySelector(".more").focus({ preventScroll: true });
}
function removeRow(tr) {
  const index = [...rows.children].indexOf(tr);
  glide(rows, () => { tr.remove(); applyFilter(); });
  updateCounts();
  toast(`Removed ${tr.firing.load}`, () => {
    glide(rows, () => { rows.insertBefore(tr, rows.children[index] ?? null); applyFilter(); });
    updateCounts();
  });
}
function duplicate(tr) {
  const f = { ...tr.firing, load: `${tr.firing.load} (copy)`, kiln: "Kiln 1", start: "Not set", status: "Planned" };
  let copy;
  glide(rows, () => { copy = makeRow(f); rows.prepend(copy); applyFilter(); });
  updateCounts();
  flash(copy);
  toast(`Duplicated ${tr.firing.load}`);
}

menu.addEventListener("click", (e) => {
  const act = e.target.closest("[data-act]")?.dataset.act;
  const row = current;
  if (!act || !row) return;
  menu.hidePopover();
  if (act === "up") move(row, -1);
  else if (act === "down") move(row, 1);
  else if (act === "duplicate") duplicate(row);
  else if (act === "remove") removeRow(row);
});

// ---- Toasts ----------------------------------------------------------------
function toast(text, undo) {
  const box = document.createElement("div");
  box.className = "ui-toast m-item";
  const span = document.createElement("span");
  span.textContent = text;
  const btn = document.createElement("button");
  btn.className = "ui-btn m-press";
  btn.dataset.size = "sm";
  btn.type = "button";
  const label = document.createElement("span");
  label.textContent = undo ? "Undo" : "Dismiss";
  btn.append(label);
  const line = document.createElement("i");
  line.className = "toast-line";
  box.append(span, btn, line);
  $("toasts").append(box);

  // The close is a setTimeout, so it still happens while the browser is not drawing.
  // The line is only the picture of that timer: it pauses with it, and it does not decide when the toast closes.
  const picture = line.animate([{ scale: "1 1" }, { scale: "0 1" }], { duration: 6000, fill: "forwards" });
  let done = false, running = false, left = 6000, started = 0, tid = 0;
  const finish = () => {
    if (done) return;
    done = true;
    clearTimeout(tid);
    leave(box);
  };
  const run = () => {
    if (running || done) return;
    running = true;
    started = performance.now();
    tid = setTimeout(finish, Math.max(0, left));
    picture.play();
  };
  const hold = () => {
    if (!running) return;
    running = false;
    clearTimeout(tid);
    left -= performance.now() - started;
    picture.pause();
  };
  const release = () => setTimeout(() => {
    if (!box.matches(":hover") && !box.contains(document.activeElement)) run();
  });
  btn.onclick = () => { undo?.(); finish(); };
  box.addEventListener("pointerenter", hold);
  box.addEventListener("pointerleave", release);
  box.addEventListener("focusin", hold);
  box.addEventListener("focusout", release);
  run();
}

// ---- Detail panel ----------------------------------------------------------
const detail = $("detail");
function fillDetail(tr) {
  const f = tr.firing;
  $("detail-title").textContent = f.load;
  const badge = $("detail-badge");
  badge.dataset.tone = tone[f.status];
  badge.textContent = f.status;
  $("detail-kiln").textContent = f.kiln;
  $("detail-start").textContent = f.start;
  $("detail-peak").textContent = degrees(f.peak);
  $("detail-notes").textContent = f.notes;
  // Draw the curve again each time the firing changes
  const curve = $("detail-curve");
  curve.setAttribute("d", miniCurve(f.peak));
  curve.classList.remove("m-draw");
  void curve.getBoundingClientRect();
  curve.classList.add("m-draw");
  const list = visibleRows();
  $("pos").textContent = `${list.indexOf(tr) + 1} of ${list.length}`;
}
function openDetail(tr, btn) {
  opener = btn;
  detailRow = tr;
  fillDetail(tr);
  detail.showModal();
}
function step(dir) {
  const list = visibleRows();
  if (list.length < 2) return;
  const next = list[(list.indexOf(detailRow) + dir + list.length) % list.length];
  detailRow = next;
  fillDetail(next);
  if (!reducedMotion()) {
    $("detail-body").animate(
      [{ opacity: 0, translate: `${dir * 16}px 0` }, { opacity: 1, translate: "0 0" }],
      { duration: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }
}
$("prev").addEventListener("click", () => step(-1));
$("next").addEventListener("click", () => step(1));
$("detail-close").addEventListener("click", () => detail.close());
detail.addEventListener("close", () => opener?.focus());

// ---- Schedule dialog -------------------------------------------------------
const dialog = $("dialog");
const loadInput = $("load"), peakInput = $("peak"), loadNote = $("load-note"), peakNote = $("peak-note");
function setNote(input, note, error) {
  note.className = error ? "ui-error" : "ui-hint";
  note.textContent = error || note.dataset.default;
  if (error) input.setAttribute("aria-invalid", "true");
  else input.removeAttribute("aria-invalid");
}
function parsePeak() {
  const raw = peakInput.value.replace(/[\s,°]/g, "");
  const n = Number(raw);
  return raw !== "" && Number.isInteger(n) && n >= 600 && n <= 1300 ? n : null;
}
function updatePreview() {
  const parsed = parsePeak();
  if (parsed !== null) lastPeak = parsed;
  $("preview-curve").setAttribute("d", miniCurve(lastPeak));
  $("preview-caption").textContent = `Peak ${degrees(lastPeak)}`;
}
loadInput.addEventListener("input", () => setNote(loadInput, loadNote, ""));
peakInput.addEventListener("input", () => {
  setNote(peakInput, peakNote, parsePeak() === null ? "Peak must be a whole number from 600 to 1,300." : "");
  updatePreview();
});
$("new").addEventListener("click", () => { updatePreview(); dialog.showModal(); });
$("cancel").addEventListener("click", () => dialog.close());
$("form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const save = $("save");
  if (save.getAttribute("aria-busy") === "true") return;
  const load = loadInput.value.trim();
  const peak = parsePeak();
  setNote(loadInput, loadNote, load ? "" : "Enter what goes into the kiln.");
  setNote(peakInput, peakNote, peak === null ? "Peak must be a whole number from 600 to 1,300." : "");
  if (!load) return loadInput.focus();
  if (peak === null) return peakInput.focus();

  save.setAttribute("aria-busy", "true");
  await new Promise((r) => setTimeout(r, 700)); // stands in for the request
  save.setAttribute("aria-busy", "false");
  dialog.close();
  const f = { load, kiln: $("kiln").value, start: "Not set", peak, status: "Planned", notes: "Scheduled from the dialog. Set the start when the kiln is booked." };
  let tr;
  glide(rows, () => { tr = makeRow(f); rows.prepend(tr); sortRows(); applyFilter(); });
  updateCounts();
  flash(tr);
  tr.scrollIntoView({ block: "nearest", behavior: reducedMotion() ? "auto" : "smooth" });
  e.target.reset();
  updatePreview();
  toast(`Scheduled ${load}`);
});

// ---- Theme -----------------------------------------------------------------
const root = document.documentElement;
const themeBtn = $("theme");
const systemDark = matchMedia("(prefers-color-scheme: dark)");
const isDark = () => (root.dataset.theme ? root.dataset.theme === "dark" : systemDark.matches);
function showTheme() {
  const dark = isDark();
  themeBtn.setAttribute("aria-pressed", String(dark));
  $("icon-moon").toggleAttribute("hidden", dark);
  $("icon-sun").toggleAttribute("hidden", !dark);
}
themeBtn.addEventListener("click", () => {
  root.dataset.theme = isDark() ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch { /* storage blocked */ }
  showTheme();
});
systemDark.addEventListener("change", () => { if (!root.dataset.theme) showTheme(); });

// ---- Start -----------------------------------------------------------------
seed.forEach((f) => rows.append(makeRow(f)));
applyFilter();
updateCounts();
showTheme();
updatePlay();
updatePreview();
setTime(NOW);
