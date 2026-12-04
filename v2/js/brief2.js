// "Start a project": the brief form for the preview build.
// With ENDPOINT set, the brief is sent straight to Luis. With it empty, it falls back to copy and Instagram.
const ENDPOINT = "https://formsubmit.co/ajax/octodesign413@gmail.com";
const IG = "https://ig.me/m/elcreativedepartment";
const T = {
  en: {
    title: "Tell me what you need", close: "Close",
    q1: "What do you need?", a1: ["A commercial", "Reels for social", "3D or previz", "Branding or design", "Something else"],
    q2: "When do you need it?", a2: ["As soon as possible", "This month", "In a few months", "Just exploring"],
    q3: "What budget are you working with?", a3: ["Under $1,000", "$1,000 to $5,000", "Over $5,000", "Not sure yet"],
    name: "Your name", brand: "Company or brand (optional)", email: "Email", phone: "Phone",
    call: "When can we talk?", day: "Day", time: "Time", tz: "Puerto Rico time, from 9:00 AM on.",
    more: "Anything else I should know? (optional)",
    send: "Send my brief", sending: "Sending...", copy: "Copy my brief",
    thanks: "Thank you", thanksBody: "Your brief is in and I appreciate you reaching out. I will get back to you as soon as possible to confirm our call for", sign: "Luis E. Ortiz, Creative Department", back: "Back to the site",
    fail: "It did not send, so I copied your brief. Open Instagram and paste it in the message.",
    done: "Brief copied. Now open Instagram and paste it in the message.", openig: "Open Instagram messages",
    needPick: "Pick one answer for each of the three questions.",
    needName: "Write your name.", needEmail: "Write an email like name@example.com.", needPhone: "Write a phone number with area code.",
    needDay: "Pick a day for the call, from tomorrow on.", needTime: "Pick a time for the call.",
    hi: "New brief from the site", manual: "Copy this text and send it on Instagram."
  },
  es: {
    title: "Cuéntame qué necesitas", close: "Cerrar",
    q1: "¿Qué necesitas?", a1: ["Un comercial", "Reels para redes", "3D o previz", "Branding o diseño", "Otra cosa"],
    q2: "¿Para cuándo?", a2: ["Lo antes posible", "Este mes", "En unos meses", "Solo estoy explorando"],
    q3: "¿Con qué presupuesto cuentas?", a3: ["Menos de $1,000", "$1,000 a $5,000", "Más de $5,000", "Todavía no sé"],
    name: "Tu nombre", brand: "Compañía o marca (opcional)", email: "Email", phone: "Teléfono",
    call: "¿Cuándo podemos hablar?", day: "Día", time: "Hora", tz: "Hora de Puerto Rico, de 9:00 AM en adelante.",
    more: "¿Algo más que deba saber? (opcional)",
    send: "Enviar mi brief", sending: "Enviando...", copy: "Copiar mi brief",
    thanks: "Gracias", thanksBody: "Recibí tu brief y te agradezco que te hayas comunicado. Te escribo lo más pronto posible para confirmar nuestra llamada del", sign: "Luis E. Ortiz, Creative Department", back: "Volver a la página",
    fail: "No se envió, así que copié tu brief. Abre Instagram y pégalo en el mensaje.",
    done: "Brief copiado. Ahora abre Instagram y pégalo en el mensaje.", openig: "Abrir mensajes de Instagram",
    needPick: "Escoge una respuesta en cada una de las tres preguntas.",
    needName: "Escribe tu nombre.", needEmail: "Escribe un email como nombre@ejemplo.com.", needPhone: "Escribe un teléfono con código de área.",
    needDay: "Escoge un día para la llamada, de mañana en adelante.", needTime: "Escoge una hora para la llamada.",
    hi: "Brief nuevo desde la página", manual: "Copia este texto y envíalo por Instagram."
  }
};
const lang = () => (document.documentElement.lang === "es" ? "es" : "en");
const TIMES = [];
for (let h = 9; h <= 18; h++) for (const m of [0, 30]) { if (h === 18 && m) break; TIMES.push(`${h > 12 ? h - 12 : h}:${m ? "30" : "00"} ${h < 12 ? "AM" : "PM"}`); }
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const dlg = document.createElement("div");
dlg.className = "brief"; dlg.hidden = true;
dlg.setAttribute("role", "dialog"); dlg.setAttribute("aria-modal", "true");
document.body.append(dlg);
let picks = {}, lastFocus = null, busy = false;

function render() {
  const t = T[lang()];
  const tomorrow = new Date(Date.now() + 864e5), limit = new Date(Date.now() + 90 * 864e5);
  const group = (k, q, as) => `<fieldset><legend>${q}</legend><div class="brief__chips">${as.map((a, i) =>
    `<button type="button" class="chip" data-k="${k}" data-i="${i}" aria-pressed="${picks[k] === i}">${a}</button>`).join("")}</div></fieldset>`;
  dlg.setAttribute("aria-label", t.title);
  dlg.innerHTML = `<form class="brief__box" novalidate>
    <button type="button" class="brief__close">${t.close}</button>
    <h2>${t.title}</h2>
    ${group("q1", t.q1, t.a1)}${group("q2", t.q2, t.a2)}${group("q3", t.q3, t.a3)}
    <div class="brief__row">
      <label>${t.name}<input type="text" name="name" autocomplete="name" maxlength="80" required></label>
      <label>${t.brand}<input type="text" name="brand" autocomplete="organization" maxlength="80"></label>
    </div>
    <div class="brief__row">
      <label>${t.email}<input type="email" name="email" autocomplete="email" inputmode="email" maxlength="120" required></label>
      <label>${t.phone}<input type="tel" name="phone" autocomplete="tel" inputmode="tel" maxlength="30" required></label>
    </div>
    <fieldset><legend>${t.call}</legend>
      <div class="brief__row">
        <label>${t.day}<input type="date" name="day" min="${iso(tomorrow)}" max="${iso(limit)}" required></label>
        <label>${t.time}<select name="time" required><option value=""></option>${TIMES.map(x => `<option>${x}</option>`).join("")}</select></label>
      </div>
      <p class="brief__hint">${t.tz}</p>
    </fieldset>
    <label>${t.more}<textarea name="more" rows="2" maxlength="600"></textarea></label>
    <input type="text" name="website" class="brief__trap" tabindex="-1" autocomplete="off" aria-hidden="true">
    <button type="submit" class="btn brief__send">${ENDPOINT ? t.send : t.copy}</button>
    <p class="brief__msg" role="status"></p>
  </form>`;
}

function open() {
  lastFocus = document.activeElement; render();
  dlg.hidden = false; document.body.classList.add("is-locked");
  dlg.querySelector(".brief__close").focus();
}
function close() {
  if (dlg.hidden) return;
  dlg.hidden = true; document.body.classList.remove("is-locked");
  if (lastFocus) lastFocus.focus();
}
document.addEventListener("click", e => { if (e.target.closest("[data-brief]")) { e.preventDefault(); open(); } });
addEventListener("keydown", e => { if (e.key === "Escape") close(); });

dlg.addEventListener("click", e => {
  if (e.target === dlg || e.target.closest(".brief__close")) return close();
  const chip = e.target.closest(".chip");
  if (chip) {
    picks[chip.dataset.k] = Number(chip.dataset.i);
    dlg.querySelectorAll(`.chip[data-k="${chip.dataset.k}"]`).forEach(c => c.setAttribute("aria-pressed", String(c === chip)));
  }
});

dlg.addEventListener("submit", e => {
  e.preventDefault();
  if (busy) return;
  const t = T[lang()], f = e.target, msg = f.querySelector(".brief__msg"), v = n => f.elements[n].value.trim();
  const bad = (text, n) => { msg.textContent = text; if (n) f.elements[n].focus(); };
  if (picks.q1 == null || picks.q2 == null || picks.q3 == null) return bad(t.needPick);
  if (!v("name")) return bad(t.needName, "name");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v("email"))) return bad(t.needEmail, "email");
  if (v("phone").replace(/\D/g, "").length < 10) return bad(t.needPhone, "phone");
  if (!v("day") || v("day") < f.elements.day.min) return bad(t.needDay, "day");
  if (!v("time")) return bad(t.needTime, "time");
  if (v("website")) return close();                       // a bot filled the hidden field
  const en = T.en;                                        // the copy Luis receives is always in one language
  const data = {
    Name: v("name"), Brand: v("brand") || "(none)", Email: v("email"), Phone: v("phone"),
    Needs: en.a1[picks.q1], Timing: en.a2[picks.q2], Budget: en.a3[picks.q3],
    Call: `${v("day")} at ${v("time")} (Puerto Rico time)`, Notes: v("more") || "(none)", Language: lang()
  };
  const text = [t.hi, ...Object.entries(data).map(([k, x]) => `${k}: ${x}`)].join("\n");
  const send = f.querySelector(".brief__send");

  const fallback = note => {                               // copy the brief and hand over a real link to Instagram
    const go = copied => {
      const a = document.createElement("a");
      a.className = "btn brief__open"; a.href = IG; a.target = "_blank"; a.rel = "noopener"; a.textContent = t.openig;
      send.replaceWith(a);
      if (copied) { msg.textContent = note || t.done; a.focus(); return; }
      const ta = f.elements.more; ta.value = text; ta.rows = 8; ta.focus(); ta.select(); msg.textContent = t.manual;
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => go(true), () => go(false)); else go(false);
  };
  if (!ENDPOINT) return fallback();

  busy = true; send.disabled = true; send.textContent = t.sending; msg.textContent = "";
  fetch(ENDPOINT, {
    method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ ...data, _subject: `New brief: ${data.Name} (${data.Needs})`, _replyto: data.Email, _template: "table", _captcha: "false" })
  }).then(r => { if (!r.ok) throw new Error(r.status); return r.json().catch(() => ({})); })
    .then(() => {
      picks = {};
      const first = data.Name.split(/\s+/)[0].replace(/[<>&"]/g, "");
      const when = new Date(v("day") + "T12:00").toLocaleDateString(lang() === "es" ? "es-PR" : "en-US", { weekday: "long", month: "long", day: "numeric" });
      f.innerHTML = `<div class="brief__thanks" role="status">
        <img src="../assets/img/logo.png" alt="Creative Department" width="180">
        <h2>${t.thanks}, ${first}.</h2>
        <p>${t.thanksBody} ${when}, ${v("time")}.</p>
        <p class="brief__sign">${t.sign}</p>
        <button type="button" class="btn brief__close brief__back">${t.back}</button>
      </div>`;
      f.querySelector(".brief__back").focus();
    })
    .catch(() => { send.disabled = false; fallback(t.fail); })
    .finally(() => { busy = false; });
});
