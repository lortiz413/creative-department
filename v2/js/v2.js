// Creative Department, preview build 2. One scroll loop drives every pinned section.
import { FEATURED, FILMS, FAN, MORE, BUILT, EXTRA } from "../../js/works.js?v=8";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const A = "../assets/";
const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;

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
  { id: "gxsplit", en: "Previz first, <span>picture second.</span>", es: "Primero el previz, <span>después la imagen.</span>" },
  { id: "precio", en: "Half 3D, <span>half real.</span>", es: "Mitad 3D, <span>mitad real.</span>" },
  { id: "cupid", en: "Cupid shoots first <span>and misses.</span>", es: "Cupido dispara primero <span>y falla.</span>" }
];
const esc = s => s.replace(/"/g, "&quot;");
$("#scenes").innerHTML = LEAD.map((l, i) => {
  const f = byId[l.id];
  return `<section class="scene" data-id="${f.id}">
    <div class="scene__stage">
      <div class="scene__media"><video muted loop playsinline preload="none" poster="${A}posters/${f.id}.jpg" data-src="${A}video/${f.id}.mp4"></video></div>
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

/* ---------- lazy video: load and play only while on screen ---------- */
const vio = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target;
  if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else if (v.src) v.pause();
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
let vw = 0, vh = 0, cap = { x: 0, y: 0 }, lyEnd = 0, hzDist = 0, phone = false;

function measure() {
  vw = innerWidth; vh = innerHeight; phone = vw <= 820;
  const w = photo.offsetWidth, h = photo.offsetHeight;
  cap = { x: vw / 2 - w / 2 + 0.68 * w, y: vh - h + 0.075 * h };
  const lh = lis[0].offsetHeight;
  lyEnd = vh * (phone ? 0.62 : 0.5) - (list.offsetHeight - lh / 2);
  endWord.style.fontSize = "200px";
  endWord.style.fontSize = (200 * (vw * 0.94) / endWord.scrollWidth).toFixed(1) + "px";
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
  if (p < 1 || open.getBoundingClientRect().bottom > 0) {
    const z = ease(clamp((p - 0.03) / 0.3));
    const s = stage.style;
    s.setProperty("--foot", (1 - clamp(p / 0.07)).toFixed(3));
    s.setProperty("--z", (1 + z * (phone ? 2.3 : 1.9)).toFixed(4));
    s.setProperty("--px", (z * (vw * (phone ? 0.5 : 0.63) - cap.x)).toFixed(1) + "px");
    s.setProperty("--py", (z * (vh * (phone ? 0.36 : 0.42) - cap.y)).toFixed(1) + "px");
    s.setProperty("--shade", (0.3 * z + 0.45 * clamp((p - 0.86) / 0.14)).toFixed(3));
    s.setProperty("--lead", ease(clamp((p - 0.33) / 0.07)).toFixed(3));
    const ly = lerp(vh, lyEnd, clamp((p - 0.38) / 0.4));
    s.setProperty("--ly", ly.toFixed(1) + "px");
    const out = 1 - clamp((p - 0.8) / 0.08);
    lis.forEach((li, i) => {
      const c = ly + li.offsetTop + li.offsetHeight / 2;
      let o = clamp((c - vh * (phone ? 0.36 : 0.06)) / (vh * 0.12));
      if (i < lis.length - 1) o *= out;
      li.style.opacity = o.toFixed(2);
    });
  }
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
  about.style.setProperty("--fan", ease(clamp(through(about) * 2.6 - 0.25)).toFixed(3));
  // tapes
  {
    const q = through(tapes), k = vw / 1400, t = $$(".tape__in", tapes);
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
    const hp = pin(hz);
    track.style.setProperty("--hx", (-hp * hzDist).toFixed(1) + "px");
    stamp.style.setProperty("--rot", (hp * 300).toFixed(1) + "deg");
  }
  }
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
addEventListener("resize", measure);

/* ---------- intro ---------- */
function intro() {
  const c = $(".curtain__static");
  if (calm) { document.body.classList.remove("is-intro"); return; }
  const g = c.getContext("2d"); c.width = 160; c.height = 90;
  const img = g.createImageData(160, 90);
  let live = true;
  (function noise() {
    if (!live) return;
    for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
    g.putImageData(img, 0, 0); requestAnimationFrame(noise);
  })();
  setTimeout(() => { document.body.classList.remove("is-intro"); setTimeout(() => { live = false; }, 1000); }, 1500);
}

applyLang();
measure();
(document.fonts ? document.fonts.ready : Promise.resolve()).then(measure);
addEventListener("load", measure);
intro();
