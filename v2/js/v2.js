// Creative Department, preview build 2. One scroll loop drives every pinned section.
import { FEATURED, FILMS, FAN, MORE, BUILT, EXTRA } from "../../js/works.js?v=9";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const A = "../assets/";
const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const lite = matchMedia("(hover:none)").matches || innerWidth <= 820;   // phones and tablets get the light build
if (lite) document.documentElement.classList.add("is-touch");

const ALL = [...BUILT, ...FEATURED, ...EXTRA, ...MORE, ...FAN, ...FILMS];
const byId = Object.fromEntries(ALL.map(f => [f.id, f]));
const name = f => f.title.replace("Mesón", "Meson");

/* ---------- language ---------- */
let lang = "en";
try { lang = localStorage.getItem("cd_lang") || "en"; } catch (e) {}
function applyLang() {
  document.documentElement.lang = lang;
  $$("[data-es]").forEach(el => {
    if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
    el.innerHTML = lang === "es" ? el.dataset.es : el.dataset.en;
  });
  const b = $(".nav__lang");
  b.textContent = lang === "es" ? "EN" : "ES";
  b.setAttribute("aria-label", lang === "es" ? "Switch to English" : "Cambiar a español");
  fillTapes();
  requestAnimationFrame(measure);
}
$(".nav__lang").addEventListener("click", () => {
  lang = lang === "es" ? "en" : "es";
  try { localStorage.setItem("cd_lang", lang); } catch (e) {}
  applyLang();
});

/* ---------- lead scenes ---------- */
const LEAD = [
  { id: "meson", en: "Christmas, <span>built in Blender.</span>", es: "Navidad, <span>hecha en Blender.</span>" },
  { id: "precio", en: "Half 3D, <span>half real.</span>", es: "Mitad 3D, <span>mitad real.</span>" },
  { id: "gxsplit", en: "Previz first, <span>picture second.</span>", es: "Primero el previz, <span>después la imagen.</span>" },
  { id: "copur", en: "A dunk, <span>then the sandwich.</span>", es: "Un donqueo, <span>y después el sándwich.</span>" },
  { id: "redcarpet", en: "Every flash <span>on the lineup.</span>", es: "Todos los flashes <span>sobre la línea.</span>" },
  { id: "coop", en: "Same restaurant, <span>a new generation.</span>", es: "El mismo restaurante, <span>otra generación.</span>" },
  { id: "cupid", en: "Cupid shoots first <span>and misses.</span>", es: "Cupido dispara primero <span>y falla.</span>" }
];
const esc = s => s.replace(/"/g, "&quot;");
$("#scenes").innerHTML = LEAD.map((l, i) => {
  const f = byId[l.id];
  return `<section class="scene" data-id="${f.id}">
    <div class="scene__stage">
      <div class="scene__media"><video muted loop playsinline preload="none" poster="${A}posters/${f.id}.jpg" data-src="${A}video/${f.id}.mp4" data-src-m="${A}video/m/${f.id}.mp4"></video></div>
      <div class="scene__text">
        <p class="scene__kind" data-es="${esc(name(f) + ". " + f.kind.es)}">${name(f)}. ${f.kind.en}</p>
        <h2 class="head" data-es="${esc(l.es)}">${l.en}</h2>
        <p class="body" data-es="${esc(f.desc.es)}">${f.desc.en}</p>
      </div>
      <p class="scene__count">${i + 1} / ${LEAD.length}</p>
      <button class="scene__cta" type="button" data-play="${f.id}"><span data-es="Verlo con sonido">Watch with sound</span><small>${name(f)}</small></button>
    </div>
  </section>`;
}).join("");

/* ---------- archive wall ---------- */
const PATTERN = [
  { n: 1, w: 62, dy: -5 }, { n: 2, w: 34, dy: 4 }, { n: 1, w: 46, dy: 9 },
  { n: 2, w: 40, dy: -3 }, { n: 1, w: 70, dy: 0 }, { n: 2, w: 30, dy: 7 }
];
const rest = ALL.filter(f => !LEAD.some(l => l.id === f.id));
{
  let html = "", i = 0, g = 0;
  while (i < rest.length) {
    const p = PATTERN[g++ % PATTERN.length];
    const items = rest.slice(i, i + p.n); i += p.n;
    html += `<div class="wall__grp" style="--dy:${p.dy}vh">` + items.map(f =>
      `<button class="tile" type="button" data-play="${f.id}" style="--w:${p.w}vh;--dy:${p.dy}vh" aria-label="${esc(name(f))}">
        <img src="${A}posters/${f.id}.jpg" alt="" loading="lazy">
        <span class="tile__meta"><b>${name(f)}</b><span data-es="${esc(f.kind.es)}">${f.kind.en}</span></span>
      </button>`).join("") + `</div>`;
  }
  $("#wall").innerHTML = html;
}
if (fine) $$(".tile").forEach(t => {
  let v;
  t.addEventListener("pointerenter", () => {
    if (!v) { v = document.createElement("video"); v.muted = true; v.loop = true; v.playsInline = true; v.src = `${A}video/${t.dataset.play}.mp4`; t.insertBefore(v, t.lastElementChild); }
    v.play().then(() => t.classList.add("is-live")).catch(() => {});
  });
  t.addEventListener("pointerleave", () => { if (v) { v.pause(); t.classList.remove("is-live"); } });
});

/* ---------- tapes ---------- */
const TAPES = {
  en: ["AI FILM + 3D + MOTION + PRINT + ", "CREATIVE DEPARTMENT <i>✦</i> PUERTO RICO <i>✦</i> ", "ONE PERSON + A WHOLE DEPARTMENT + "],
  es: ["CINE CON IA + 3D + MOTION + IMPRESOS + ", "CREATIVE DEPARTMENT <i>✦</i> PUERTO RICO <i>✦</i> ", "UNA PERSONA + UN DEPARTAMENTO COMPLETO + "]
};
function fillTapes() { $$(".tape__in").forEach((el, i) => { el.innerHTML = TAPES[lang][i].repeat(8); }); }

/* ---------- player ---------- */
const player = $(".player"), pv = $("video", player);
document.addEventListener("click", e => {
  const b = e.target.closest("[data-play]");
  if (!b) return;
  const f = byId[b.dataset.play];
  pv.src = `${A}video/${f.id}.mp4`; pv.poster = `${A}posters/${f.id}.jpg`;
  $("b", player).textContent = name(f);
  $(".player__meta span", player).textContent = f.kind[lang];
  player.showModal(); pv.play().catch(() => {});
});
$(".player__close").addEventListener("click", () => player.close());
player.addEventListener("close", () => { pv.pause(); pv.removeAttribute("src"); pv.load(); });

/* ---------- hero wall of screens ---------- */
const WALL = ["harry","vans","skullrider","hekate","titan","isla","meson","dragons","witch","quick","cupid","werewolf","precio","kill","flow","pigeon","gxsplit","coven","yuja","zombies","rav4","slowmagic","iseethem","jurassic","ath","bee","constantine","thriller","you","pulse","rooftop","bedwell"];
const wallEl = $(".open__wall"), wallRows = [];
{
  const R = lite ? 4 : 5, per = lite ? 5 : Math.ceil(WALL.length / R);
  for (let r = 0; r < R; r++) {
    const ids = []; for (let k = 0; k < per; k++) ids.push(WALL[(r * per + k) % WALL.length]);
    const row = document.createElement("div"); row.className = "wall__row";
    row.innerHTML = [...ids, ...ids].map(id => `<i style="background-image:url(wall/${id}.jpg)"></i>`).join("");
    wallEl.append(row); wallRows.push(row);
  }
}
let wallT = 0, wallX = 0, wallLoop = 1, wallOn = true;
function wallTick(t) {
  requestAnimationFrame(wallTick);
  if (!wallOn || document.hidden) { wallT = t; return; }
  const dt = Math.min(50, t - (wallT || t)); wallT = t;
  wallX += dt * 0.018;
  wallRows.forEach((r, i) => {
    const x = (wallX * (0.7 + i * 0.22)) % wallLoop;
    r.style.transform = `translate3d(${(i % 2 ? -wallLoop + x : -x).toFixed(1)}px,0,0)`;
  });
}
if (!calm) {
  requestAnimationFrame(wallTick);
  setInterval(() => {
    if (!wallOn || document.hidden) return;
    const all = wallEl.children[Math.random() * wallRows.length | 0].children, el = all[Math.random() * all.length | 0];
    el.classList.add("zap"); setTimeout(() => el.classList.remove("zap"), 140);
  }, 700);
}

/* ---------- lazy video: load and play only while on screen ---------- */
const vio = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target;
  if (e.isIntersecting) { if (!v.src) v.src = lite ? (v.dataset.srcM || v.dataset.src) : v.dataset.src.replace("sizzle_m", "sizzle"); v.play().catch(() => {}); } else if (v.src) v.pause();
}), { rootMargin: "20% 0px" });
$$("video[data-src]").forEach(v => vio.observe(v));

/* ---------- scroll sequence ---------- */
const N = 72, frames = new Array(N);
const cv = $(".seq__canvas"), cx = cv.getContext("2d");
let seqAsked = false, lastFrame = -1;
function loadSeq() {
  if (seqAsked) return; seqAsked = true;
  for (let i = 0; i < N; i++) {
    const im = new Image();
    im.onload = () => { frames[i] = im; lastFrame = -1; if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
    im.src = `seq/gx_${String(i + 1).padStart(3, "0")}.jpg`;
  }
}
function drawSeq(i) {
  if (i === lastFrame) return;
  let k = i; while (k >= 0 && !frames[k]) k--;
  if (k < 0) return;
  cx.drawImage(frames[k], 0, 0, cv.width, cv.height);
  if (k === i) lastFrame = i;
}

/* ---------- measure + frame ---------- */
const open = $(".open"), photo = $(".open__photo"), stage = $(".open__stage");
const list = $(".roll__list"), lis = $$("li", list);
const scenes = $$(".scene"), about = $(".about"), tapes = $(".tapes"), seq = $(".seq");
const print = $(".print"), cols = $$(".print__col"), hz = $(".hz"), track = $(".hz__track"), stamp = $(".stamp");
const tabs = $$(".seq__tabs span"), endWord = $(".end__word");
let vw = 0, vh = 0, cap = { x: 0, y: 0 }, lyEnd = 0, hzDist = 0, phone = false, liMid = [], lastW = 0;
const tapeIn = $$(".tape__in", tapes), logo = $(".nav__logo"), lightTop = new Set();
let hzLight = false;
const paintLogo = () => logo.classList.toggle("is-dark", lightTop.size > 0 || hzLight);
if (lite) {   // the logo flips to dark over light sections; cheaper than blending the whole page under it
  const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? lightTop.add(e.target) : lightTop.delete(e.target)); paintLogo(); }, { rootMargin: "0px 0px -93% 0px" });
  [about, tapes, print, $(".how"), $(".end")].forEach(el => io.observe(el));
}

function measure() {
  vw = innerWidth; vh = innerHeight; phone = vw <= 820;
  const w = photo.offsetWidth, h = photo.offsetHeight;
  cap = { x: vw / 2 - w / 2 + 0.68 * w, y: vh - h + 0.075 * h };
  lastW = vw;
  const lh = lis[0].offsetHeight;
  liMid = lis.map(li => li.offsetTop + li.offsetHeight / 2);
  lyEnd = vh * (phone ? 0.62 : 0.5) - (list.offsetHeight - lh / 2);
  endWord.style.fontSize = "200px";
  endWord.style.fontSize = (200 * (vw * 0.94) / endWord.scrollWidth).toFixed(1) + "px";
  { const first = wallRows[0].children; wallLoop = (first[0].offsetWidth + vh * 0.011) * (first.length / 2); }
  hzDist = Math.max(0, track.scrollWidth - vw);
  hz.style.height = vh + hzDist + "px";
  frame();
}
const pin = (el, tail = 0) => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - vh * (1 + tail))); };
const through = el => { const r = el.getBoundingClientRect(); return clamp((vh - r.top) / (vh + r.height)); };

let ticking = false;
function frame() {
  ticking = false;
  // opening
  const p = pin(open, 1);
  if (open.getBoundingClientRect().bottom > 0) {
    const z = ease(clamp((p - 0.03) / 0.3));
    const s = stage.style;
    s.setProperty("--foot", (1 - clamp(p / 0.07)).toFixed(3));
    s.setProperty("--z", (1 + z * (phone ? 1.9 : 1.5)).toFixed(4));
    s.setProperty("--ws", (1 + z * 0.35).toFixed(4));
    s.setProperty("--wo", (1 - 0.55 * z).toFixed(3));
    wallOn = p < (lite ? 0.4 : 0.97);
    s.setProperty("--px", (z * (vw * (phone ? 0.5 : 0.63) - cap.x)).toFixed(1) + "px");
    s.setProperty("--py", (z * (vh * (phone ? 0.36 : 0.42) - cap.y)).toFixed(1) + "px");
    s.setProperty("--shade", (0.3 * z + 0.45 * clamp((p - 0.86) / 0.14)).toFixed(3));
    s.setProperty("--lead", ease(clamp((p - 0.33) / 0.07)).toFixed(3));
    const ly = lerp(vh, lyEnd, clamp((p - 0.38) / 0.4));
    s.setProperty("--ly", ly.toFixed(1) + "px");
    const out = 1 - clamp((p - 0.8) / 0.08);
    lis.forEach((li, i) => {
      const c = ly + liMid[i];
      let o = clamp((c - vh * (phone ? 0.36 : 0.06)) / (vh * 0.12));
      if (i < lis.length - 1) o *= out;
      li.style.opacity = o.toFixed(2);
    });
  } else if (wallOn) wallOn = false;
  // scenes
  scenes.forEach(sc => {
    const r = sc.getBoundingClientRect();
    if (r.top > vh || r.bottom < 0) return;
    const top = Math.max(0, r.top);
    const st = sc.firstElementChild.style;
    st.setProperty("--my", (-top * 0.5).toFixed(1) + "px");
    st.setProperty("--ms", (1.12 - 0.12 * clamp(-r.top / (r.height - vh) + 0.4)).toFixed(4));
    st.setProperty("--to", ease(clamp((1 - r.top / vh - 0.55) / 0.4)).toFixed(3));
  });
  // about cards
  { const r = about.getBoundingClientRect(); if (r.top < vh && r.bottom > 0) about.style.setProperty("--fan", ease(clamp(through(about) * 2.6 - 0.25)).toFixed(3)); }
  // tapes
  {
    const q = through(tapes), k = vw / 1400, t = tapeIn;
    if (q > 0 && q < 1) {
      t[0].style.setProperty("--tx", (-200 - q * 1900) * k + "px");
      t[1].style.setProperty("--tx", (-2400 + q * 1500) * k + "px");
      t[2].style.setProperty("--tx", (-100 - q * 2600) * k + "px");
    }
  }
  // sequence
  {
    const r = seq.getBoundingClientRect();
    if (r.top < vh * 3) loadSeq();
    if (r.top < vh && r.bottom > 0) {
      const sp = pin(seq), i = Math.round(clamp((sp - 0.04) / 0.86) * (N - 1));
      drawSeq(i);
      const T = i / 4.8, on = T < 3 ? 0 : T < 10 ? 1 : 2;
      tabs.forEach((el, n) => el.classList.toggle("is-on", n === on));
    }
  }
  // print columns
  if (!phone) { const q = through(print); cols.forEach(c => c.style.setProperty("--cy", (parseFloat(c.dataset.speed) * (q - 0.5) * vh * 2.2).toFixed(1) + "px")); }
  // sideways archive
  {
    const r = hz.getBoundingClientRect();
    if (r.top < vh && r.bottom > 0) {
      const hp = pin(hz);
      track.style.setProperty("--hx", (-hp * hzDist).toFixed(1) + "px");
      stamp.style.setProperty("--rot", (hp * 300).toFixed(1) + "deg");
      if (lite) { const now = r.top < 60 && r.bottom > 60 && hp * hzDist > vw - 70; if (now !== hzLight) { hzLight = now; paintLogo(); } }
    } else if (hzLight) { hzLight = false; paintLogo(); }
  }
  }
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
// On phones the address bar sliding in and out fires resize all the time; only a real width change needs a new layout.
addEventListener("resize", () => { if (lite && innerWidth === lastW) return; measure(); });
addEventListener("orientationchange", () => setTimeout(measure, 300));

/* ---------- intro: TV static with its hiss ---------- */
function staticSound(ctx, secs) {
  const t = ctx.currentTime + 0.02, len = Math.floor(ctx.sampleRate * (secs + 0.3));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const n = ctx.createBufferSource(); n.buffer = buf;
  const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 700;
  const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 7500;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + 0.04);
  [[0.3, 0.07], [0.36, 0.2], [0.62, 0.11], [0.7, 0.17]].forEach(([s, v]) => g.gain.setValueAtTime(v, t + s));   // little dips, like a loose antenna
  g.gain.setValueAtTime(0.16, t + secs - 0.05); g.gain.linearRampToValueAtTime(0, t + secs);
  n.connect(hp); hp.connect(lp); lp.connect(g); g.connect(ctx.destination);
  n.start(t); n.stop(t + secs + 0.2);
  const o = ctx.createOscillator(), og = ctx.createGain();     // the soft thump of a tube switching off
  o.type = "sine"; o.frequency.setValueAtTime(140, t + secs); o.frequency.exponentialRampToValueAtTime(40, t + secs + 0.18);
  og.gain.setValueAtTime(0.0001, t); og.gain.setValueAtTime(0.25, t + secs); og.gain.exponentialRampToValueAtTime(0.0001, t + secs + 0.2);
  o.connect(og); og.connect(ctx.destination); o.start(t + secs - 0.01); o.stop(t + secs + 0.25);
}
function intro() {
  const c = $(".curtain__static");
  if (calm) { document.body.classList.remove("is-intro"); return; }
  const LEN = 2100, t0 = performance.now();
  const dpr = Math.min(lite ? 2 : 3, devicePixelRatio || 1), W = Math.min(960, Math.ceil(innerWidth * dpr / 2)), H = Math.min(lite ? 640 : 900, Math.ceil(innerHeight * dpr / 2));
  const g = c.getContext("2d"); c.width = W; c.height = H;
  const img = g.createImageData(W, H), px = new Uint32Array(img.data.buffer);
  let live = true, seed = (Math.random() * 1e9) | 0, bar = 0;
  (function noise() {
    if (!live) return;
    bar = (bar + H * 0.011) % (H * 1.6);                     // slow bright band rolling down, like a set with no signal
    const tear = Math.random() < 0.08 ? (Math.random() * H) | 0 : -1;
    for (let y = 0; y < H; y++) {
      const d = Math.abs(y - bar), lift = d < H * 0.09 ? 42 * (1 - d / (H * 0.09)) : 0;
      const dark = tear >= 0 && y >= tear && y < tear + 5 ? 0.35 : 1;
      let x = 0, row = y * W;
      while (x < W) {
        seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
        const r = seed >>> 0, run = 1 + (r & 3);               // grains are wider than tall, as on a real tube
        let v = (r >>> 8) & 255; v = v < 96 ? v * 0.35 : v;     // crush the lows so it reads as snow, not grey fog
        v = Math.min(255, (v + lift) * dark) | 0;
        const col = 0xff000000 | (v << 16) | (v << 8) | v;
        for (let k = 0; k < run && x < W; k++) px[row + x++] = col;
      }
    }
    g.putImageData(img, 0, 0); requestAnimationFrame(noise);
  })();
  // Sound: browsers only allow it once the visitor has interacted with the site. Play if allowed, or as soon as they touch the page during the intro.
  const AC = window.AudioContext || window.webkitAudioContext; let ctx, played = false;
  const play = () => { if (played || !ctx || ctx.state !== "running") return; const left = (LEN - (performance.now() - t0)) / 1000; if (left > 0.25) { played = true; try { staticSound(ctx, left); } catch (e) {} } };
  if (AC) { try { ctx = new AC(); } catch (e) {} }
  if (ctx) {
    setTimeout(play, 80);
    const wake = () => { ctx.resume().then(play).catch(() => {}); };
    ["pointerdown", "keydown", "touchstart"].forEach(ev => addEventListener(ev, wake, { once: true, passive: true }));
  }
  setTimeout(() => { document.body.classList.remove("is-intro"); setTimeout(() => { live = false; }, 600); }, LEN);
}

applyLang();
measure();
(document.fonts ? document.fonts.ready : Promise.resolve()).then(measure);
addEventListener("load", measure);
intro();
