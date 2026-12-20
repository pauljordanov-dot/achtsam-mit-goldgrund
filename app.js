// Achtsam mit Goldgrund
// Alle Daten bleiben im localStorage dieses Geräts. Die App sendet nichts ins Internet.
import { EXERCISES, TRIGGERS, CATEGORIES, byId } from "./exercises.js";

// ---------- Persönliche Begrüßung beim ersten Öffnen ----------
const GIFT = {
  title: "Frohe Weihnachten, Schatz!",
  caption: "Das ist alles, was wirklich wichtig ist...",
  text: "Dieses kleine Geschenk soll dich durch stressige Arbeitstage begleiten und Dir helfen, besser damit umzugehen.\n\nEs erinnert dich daran, kurz innezuhalten, zu bemerken, was in dir los ist, und dir ein paar Minuten für dich zu nehmen.\n\nIn Liebe, Isa",
};

// ---------- Erinnerungs-Server (Cloudflare Worker) ----------
// Er kennt nur Check-in-Uhrzeiten und die Push-Adresse, keine Einträge. Leer = aus.
const PUSH_URL = "https://achtsam-push.pauljordanov.workers.dev";

// Foto für die Begrüßung: entweder als Datei in der App (GIFT_PHOTO, öffentlich im Repository)
// oder nur lokal auf dem Handy gespeichert (db.giftPhoto, über „Mehr“ auswählbar).
const GIFT_PHOTO = "";

// ---------- Speicher ----------
const KEY = "goldgrund-v1";
const DEFAULTS = {
  settings: { every: 120, from: "09:00", to: "17:00", days: [1, 2, 3, 4, 5], notify: false },
  entries: [],
  welcomed: false,
  notified: 0,
};
let db = load();
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || "null");
    if (d) return { ...structuredClone(DEFAULTS), ...d, settings: { ...DEFAULTS.settings, ...d.settings } };
  } catch {}
  return structuredClone(DEFAULTS);
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch {}
  syncSW();
}
// Fragt den Browser, den Speicher nicht automatisch zu löschen.
navigator.storage?.persist?.().catch(() => {});

// ---------- Hilfen ----------
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = (n) => String(n).padStart(2, "0");
const hm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const fmtNum = (n, d = 1) => (n == null || isNaN(n) ? "–" : n.toLocaleString("de-DE", { minimumFractionDigits: d, maximumFractionDigits: d }));
const dayStart = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseYmd = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const WD = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const trigLabel = (id) => TRIGGERS.find((t) => t.id === id)?.label || id;
const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
const lvlColor = (l) => l >= 8 ? "#a4472f" : l >= 5 ? "#a8884a" : "#28667a";

// ---------- Check-in-Zeitplan ----------
// Pause (z. B. Urlaub): von/bis als Datum, beide Tage eingeschlossen
function pausedOn(day) { const p = db.settings.pause; if (!p || !p.from || !p.to) return false; const d = ymd(day); return d >= p.from && d <= p.to; }
function pauseActive() { const p = db.settings.pause; return !!(p && p.to && p.to >= ymd(new Date())); }
function slotsFor(day) {
  const s = db.settings;
  if (!s.days.includes(day.getDay()) || pausedOn(day)) return [];
  const [fh, fm] = s.from.split(":").map(Number), [th, tm] = s.to.split(":").map(Number);
  const start = fh * 60 + fm, end = th * 60 + tm, out = [];
  for (let m = start; m <= end; m += Math.max(30, s.every)) out.push(new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, m));
  return out;
}
function lastSlot(now = new Date()) {
  return slotsFor(dayStart(now)).filter((t) => t <= now).pop() || null;
}
function nextSlot(now = new Date()) {
  for (let i = 0; i < 400; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const n = slotsFor(d).find((t) => t > now);
    if (n) return n;
  }
  return null;
}
function lastCheckin() { return db.entries.filter((e) => e.level != null).at(-1) || null; }
function isDue(now = new Date()) {
  const s = lastSlot(now), l = lastCheckin();
  return !!s && (!l || l.ts < s.getTime());
}

// Zustand für den Service Worker (lokal, im Cache des Geräts), damit er erinnern kann.
async function syncSW() {
  try {
    const c = await caches.open("gg-state");
    const l = lastCheckin();
    await c.put("./__state", new Response(JSON.stringify({ settings: db.settings, last: l ? l.ts : 0, notified: db.notified })));
  } catch {}
}

// ---------- Navigation ----------
const app = $("#app");
let flow = null; // laufender Check-in oder Übung
let timer = null;
let wakeLock = null;

function route() {
  stopTimer();
  const h = location.hash.slice(1) || "heute";
  document.querySelectorAll("nav.tabs a").forEach((a) => { if (a.getAttribute("href") === "#" + h) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  if (!db.welcomed) return renderGift();
  if (h === "uebungen") return renderLibrary();
  if (h === "report") return renderReport();
  if (h === "einstellungen") return renderSettings();
  return flow ? renderFlow() : renderHome();
}
addEventListener("hashchange", route);

function page(title, sub, body) {
  app.innerHTML = `<header class="top"><div class="brand"><img src="icons/mark.png" alt="">ACHTSAM MIT GOLDGRUND</div><h1>${title}</h1>${sub ? `<div>${sub}</div>` : ""}</header><main>${body}</main>`;
  $("nav.tabs").hidden = false;
  scrollTo(0, 0);
}

// ---------- Begrüßung ----------
function renderGift() {
  $("nav.tabs").hidden = true;
  app.innerHTML = `<div class="gift"><div class="inner">
    <img class="logo" src="icons/logo.png" alt="Goldgrund – Neuropsychologie &amp; Innere Stärke">
    <h1>${esc(GIFT.title)}</h1><p>${esc(GIFT.text)}</p>
    ${GIFT_PHOTO || db.giftPhoto ? `<figure class="giftpic"><img src="${GIFT_PHOTO || db.giftPhoto}" alt=""><figcaption>${esc(GIFT.caption)}</figcaption></figure>` : ""}
    <p class="small">Alles, was du hier einträgst, bleibt nur auf diesem Handy.</p>
    <button class="btn" id="go">Los geht's</button></div></div>`;
  $("#go").onclick = () => { db.welcomed = true; save(); route(); };
}

// ---------- Startseite: direkt der Check-in ----------
function greeting() {
  const h = new Date().getHours();
  return h < 11 ? "Guten Morgen" : h < 17 ? "Hallo" : "Guten Abend";
}
function renderHome() {
  const n = nextSlot(), due = isDue(), l = lastCheckin();
  const today = db.entries.filter((e) => e.level != null && e.ts >= dayStart(new Date()).getTime());
  page(`${greeting()}.`, "Wie gestresst bist du gerade?", `
    ${pauseActive() && pausedOn(new Date()) ? `<div class="banner">Pause bis ${parseYmd(db.settings.pause.to).toLocaleDateString("de-DE")}. Du bekommst keine Erinnerungen. Einchecken kannst du trotzdem.</div>` : due ? `<div class="banner">Zeit für einen kurzen Check-in.</div>` : ""}
    <div class="card">
      <h2>Dein Stresslevel</h2>
      <div class="scale" id="scale">${[...Array(10)].map((_, i) => `<button data-l="${i + 1}" style="color:${lvlColor(i + 1)}">${i + 1}</button>`).join("")}</div>
      <div class="scale-legend"><span>1 = ganz entspannt</span><span>10 = extrem gestresst</span></div>
    </div>
    <div class="card">
      <div class="row between"><div><b>Heute</b><div class="mute small">${today.length ? `${today.length} Check-in${today.length > 1 ? "s" : ""}, Ø ${fmtNum(avg(today.map((e) => e.level)))}` : "Noch kein Check-in"}</div></div>
      <div style="text-align:right"><b>Nächster Check-in</b><div class="mute small">${n ? (dayStart(n).getTime() === dayStart(new Date()).getTime() ? "heute " : (n - Date.now() > 6 * 864e5 ? n.toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "numeric" }) : WD[n.getDay()]) + " ") + hm(n) + " Uhr" : "–"}</div></div></div>
      ${l ? `<p class="mute small" style="margin-top:10px">Zuletzt: ${new Date(l.ts).toLocaleString("de-DE", { weekday: "short", hour: "2-digit", minute: "2-digit" })} Uhr, Level ${l.level}${l.after != null ? ` → ${l.after}` : ""}</p>` : ""}
    </div>`);
  $("#scale").onclick = (ev) => {
    const b = ev.target.closest("button"); if (!b) return;
    startCheckin(+b.dataset.l);
  };
}

// ---------- Ablauf ----------
function startCheckin(level) {
  const e = { id: uid(), ts: Date.now(), level, trig: [], note: "", ex: null, fields: {}, after: null };
  db.entries.push(e); save();
  flow = { entry: e, step: level >= 5 ? "trigger" : "suggest" };
  renderFlow();
}
function startFree(exId) {
  const e = { id: uid(), ts: Date.now(), level: null, trig: [], note: "", ex: exId, fields: {}, after: null, free: true };
  flow = { entry: e, step: "exercise", ex: byId[exId], i: 0, free: true };
  if (location.hash === "#heute") renderFlow(); else location.hash = "heute";
}
function endFlow() { flow = null; releaseWake(); route(); }

function renderFlow() {
  const f = flow, e = f.entry;
  if (f.step === "trigger") {
    page(`Stresslevel ${e.level}`, "Was stresst dich gerade?", `
      <div class="card">
        <p>Wähle einen oder mehrere Auslöser.</p>
        <div class="chips" id="chips">${TRIGGERS.map((t) => `<button class="chip" data-id="${t.id}" aria-pressed="${e.trig.includes(t.id)}">${t.label}</button>`).join("")}</div>
        <label for="note">In ein paar Worten (optional)</label>
        <input type="text" id="note" placeholder="z. B. Deadline Angebot bis 15 Uhr" value="${esc(e.note)}">
        <div class="row end" style="margin-top:16px"><button class="btn quiet" id="cancel">Abbrechen</button><button class="btn" id="next" ${e.trig.length || e.note.trim() ? "" : "disabled"}>Weiter</button></div>
      </div>`);
    $("#chips").onclick = (ev) => {
      const b = ev.target.closest(".chip"); if (!b) return;
      const id = b.dataset.id;
      e.trig = e.trig.includes(id) ? e.trig.filter((x) => x !== id) : [...e.trig, id];
      b.setAttribute("aria-pressed", e.trig.includes(id));
      $("#next").disabled = !e.trig.length;
    };
    $("#note").oninput = (ev) => {
      e.note = ev.target.value;
      const has = !!e.note.trim();
      // Freitext wählt automatisch „Etwas anderes“, wenn noch kein Auslöser gewählt ist
      if (has && !e.trig.length) { e.trig = ["sonst"]; f.autoSonst = true; }
      if (!has && f.autoSonst && e.trig.length === 1 && e.trig[0] === "sonst") { e.trig = []; }
      if (!has) f.autoSonst = false;
      const chip = $('.chip[data-id="sonst"]'); if (chip) chip.setAttribute("aria-pressed", e.trig.includes("sonst"));
      $("#next").disabled = !e.trig.length;
    };
    $("#next").onclick = () => { if (!e.trig.length) e.trig = ["sonst"]; save(); f.step = "suggest"; renderFlow(); };
    $("#cancel").onclick = () => { save(); endFlow(); };
    return;
  }
  if (f.step === "suggest") {
    const high = e.level >= 5;
    f.options ||= suggest(e);
    const { rec, alts } = f.options;
    page(high ? "Ein paar Minuten für dich" : "Schön, dass es gerade ruhig ist", high ? "Wähle eine Übung, höchstens 10 Minuten." : "Nutze den Moment für Werte, Commitment oder Dankbarkeit.", `
      <div class="rec">
        <div class="rec-head"><img src="icons/isa.jpg" alt="Isa" width="56" height="56"><div><b>Ich empfehle dir jetzt …</b><div class="small">${esc(rec.why || (high ? "Passt gut zu Deinem Stressthema." : "Das passt gerade gut."))}</div></div></div>
        ${exCard(rec.ex)}
      </div>
      <h3 style="margin:22px 0 10px">Oder probier etwas anderes</h3>
      ${alts.map(({ ex, why }) => exCard(ex, why)).join("")}
      <div class="row between">
        <button class="btn quiet" id="more">Alle Übungen</button>
        <button class="btn quiet" id="skip">${high ? "Jetzt keine Übung" : "Heute nicht"}</button>
      </div>`);
    app.querySelectorAll(".ex").forEach((b) => b.onclick = () => beginExercise(b.dataset.id));
    $("#more").onclick = () => { f.step = "pick"; renderFlow(); };
    $("#skip").onclick = () => { save(); endFlow(); };
    return;
  }
  if (f.step === "pick") {
    const pool = EXERCISES.filter((x) => x.mode === (e.level >= 5 ? "hoch" : "niedrig"));
    const rest = EXERCISES.filter((x) => !pool.includes(x));
    page("Alle Übungen", "", `${pool.map((x) => exCard(x)).join("")}<h3 style="margin-top:20px">Weitere</h3>${rest.map((x) => exCard(x)).join("")}
      <button class="btn quiet" id="back">Zurück</button>`);
    app.querySelectorAll(".ex").forEach((b) => b.onclick = () => beginExercise(b.dataset.id));
    $("#back").onclick = () => { f.step = "suggest"; renderFlow(); };
    return;
  }
  if (f.step === "exercise") return renderExercise();
  if (f.step === "after") {
    page("Und jetzt?", "Wie gestresst bist du nach der Übung?", `
      <div class="card"><div class="scale" id="scale">${[...Array(10)].map((_, i) => `<button data-l="${i + 1}" style="color:${lvlColor(i + 1)}">${i + 1}</button>`).join("")}</div>
      <div class="scale-legend"><span>1 = ganz entspannt</span><span>10 = extrem gestresst</span></div>
      <p class="mute small" style="margin-top:12px">Vorher: ${e.level}</p></div>`);
    $("#scale").onclick = (ev) => {
      const b = ev.target.closest("button"); if (!b) return;
      e.after = +b.dataset.l; e.afterTs = Date.now(); save();
      f.step = "done"; renderFlow();
    };
    return;
  }
  if (f.step === "done") {
    const d = e.after != null ? e.level - e.after : null;
    const msg = d == null ? "Gut gemacht. Du hast dir Zeit für dich genommen." :
      d > 0 ? `Dein Stress ist um ${d} Punkt${d > 1 ? "e" : ""} gesunken.` :
      d === 0 ? "Der Stress ist gleich geblieben, und das ist okay. Du hast ihm trotzdem Raum gegeben." :
      "Der Stress ist gerade gestiegen. Das kommt vor. Vielleicht hilft später eine andere Übung, oder ein Gespräch.";
    page("Danke dir", "", `<div class="card"><div class="hero-done" aria-hidden="true">◎</div><h2 style="margin-top:12px">${msg}</h2>
      <p class="mute">Deine Einträge bleiben nur auf diesem Handy.</p>
      <button class="btn" id="fin">Fertig</button></div>`);
    $("#fin").onclick = endFlow;
  }
}

function exCard(ex, why = "") {
  return `<button class="ex" data-id="${ex.id}"><div class="meta"><span class="cat">${CATEGORIES[ex.cat]}</span><span>${ex.min} Min.</span>${ex.steps.some((s) => s.f) ? "<span>mit Notizen</span>" : ""}${ex.gg ? '<span class="gg">Goldgrund</span>' : ""}</div>
    <h3>${esc(ex.title)}</h3><div class="mute small">${esc(ex.intro)}</div>${why ? `<div class="why">${esc(why)}</div>` : ""}</button>`;
}

// Wirkung bisheriger Übungen: durchschnittliche Senkung des Stresslevels
function effect(exId, trig) {
  const rel = db.entries.filter((e) => e.ex === exId && e.after != null && e.level != null && (!trig || e.trig.some((t) => trig.includes(t))));
  return rel.length ? { n: rel.length, drop: avg(rel.map((e) => e.level - e.after)) } : null;
}

// Empfehlung: nutzt, was bisher geholfen hat, probiert aber immer wieder Neues aus.
function suggest(e) {
  const high = e.level >= 5;
  const pool = EXERCISES.filter((x) => x.mode === (high ? "hoch" : "niedrig"));
  const done = db.entries.filter((x) => x.ex && x.exTs && x !== e);
  const recent = done.slice(-3).map((x) => x.ex);
  const uses = (id) => done.filter((x) => x.ex === id).length;
  const lastUse = (id) => done.filter((x) => x.ex === id).at(-1)?.ts || 0;
  const N = done.length + 1;
  const named = e.trig.filter((t) => t !== "sonst").map(trigLabel);
  // Bei „Etwas anderes“ oder nur Freitext: allgemeiner Satz statt Auslöser-Name
  const trigText = named.length ? named.join(" und ") : "Deinem Stressthema";

  const scored = pool.map((ex) => {
    const n = uses(ex.id);
    let s = Math.random() * 0.8, why = "";
    if (high) {
      const hits = ex.tags.filter((t) => e.trig.includes(t)).length;
      s += Math.min(hits, 2) * 1.5;
      const effT = effect(ex.id, e.trig), eff = effT || effect(ex.id);
      if (eff) {
        s += Math.max(-2, Math.min(3, eff.drop)) * 1.2;
        if (eff.drop >= 1) why = `Hat dir ${effT ? "bei " + trigText + " " : ""}bisher im Schnitt um ${fmtNum(eff.drop)} Punkte geholfen.`;
      }
      if (!why && hits) why = `Passt gut zu ${trigText}.`;
    } else {
      // seltene Kategorien bevorzugen
      const catUses = done.filter((x) => byId[x.ex]?.cat === ex.cat).length;
      s -= catUses * 0.05;
      if (!why && n && Date.now() - lastUse(ex.id) > 14 * 864e5) why = "Hast du schon länger nicht mehr gemacht.";
    }
    // Neugier-Bonus: wenig ausprobierte Übungen bekommen eine Chance
    s += 1.2 * Math.sqrt(Math.log(N + 1) / (n + 1));
    if (recent.includes(ex.id)) s -= 2.5;
    if (!n && !why) why = "Neu für dich, probier sie mal aus.";
    return { ex, s, why, n };
  }).sort((a, b) => b.s - a.s);

  // Alle paar Male bewusst etwas Neues empfehlen, damit das Repertoire wächst
  const fresh = scored.filter((p) => p.n === 0 && (!high || p.ex.tags.some((t) => e.trig.includes(t))));
  let rec = scored[0];
  if (fresh.length && rec.n > 0 && done.length % 3 === 2) { rec = fresh[0]; rec.why = high ? `Neu für dich und passt gut zu ${trigText}.` : "Neu für dich. So wächst dein Repertoire."; }

  const rest = scored.filter((p) => p !== rec);
  const alts = [];
  // eine Alternative, die er noch nie oder selten gemacht hat
  const newOne = rest.find((p) => p.n === 0) || rest.slice().sort((a, b) => a.n - b.n)[0];
  if (high) {
    // mindestens eine Übung mit Notizen (Gedanken und Gefühle bewusst machen) und eine kurze
    const hasF = (p) => p.ex.steps.some((s) => s.f);
    if (!hasF(rec)) { const w = rest.find(hasF); if (w) alts.push(w); }
    if (rec.ex.min > 3 && !alts.some((p) => p.ex.min <= 3)) { const k = rest.find((p) => p.ex.min <= 3 && !alts.includes(p)); if (k) alts.push(k); }
  } else {
    const other = rest.find((p) => p.ex.cat !== rec.ex.cat); if (other) alts.push(other);
  }
  if (newOne && !alts.includes(newOne) && alts.length < 3) alts.push(newOne);
  for (const p of rest) { if (alts.length >= 3) break; if (!alts.includes(p) && !alts.some((q) => q.ex.cat === p.ex.cat)) alts.push(p); }
  return { rec: { ex: rec.ex, why: rec.why }, alts: alts.slice(0, 3).map((p) => ({ ex: p.ex, why: p.n === 0 ? "Neu für dich" : p.why })) };
}

// ---------- Übung durchführen ----------
function beginExercise(id) {
  flow.ex = byId[id]; flow.i = 0; flow.step = "exercise";
  flow.entry.ex = id; flow.entry.fields = {};
  grabWake();
  renderFlow();
}
function renderExercise() {
  const f = flow, ex = f.ex, st = ex.steps[f.i], e = f.entry, last = f.i === ex.steps.length - 1;
  page(esc(ex.title), `${CATEGORIES[ex.cat]} · ${ex.min} Min.`, `
    <div class="card">
      <div class="progress"><i style="width:${((f.i + 1) / ex.steps.length) * 100}%"></i></div>
      ${f.i === 0 ? `<p class="mute">${esc(ex.intro)}</p>` : ""}
      <div class="step">${esc(st.t)}</div>
      ${st.s ? `<div class="timer"><span class="t" id="tt">${fmtT(st.s)}</span><button class="btn ghost" id="tgo">Timer starten</button></div>` : ""}
      ${(st.f || []).map((fl) => `<label for="f_${fl.id}">${esc(fl.l)}</label><textarea id="f_${fl.id}" placeholder="${esc(fl.ph)}">${esc(e.fields[fl.id] || "")}</textarea>`).join("")}
      <div class="row between" style="margin-top:18px">
        <button class="btn quiet" id="prev">${f.i ? "Zurück" : "Abbrechen"}</button>
        <button class="btn" id="nx">${last ? "Übung abschließen" : "Weiter"}</button>
      </div>
    </div>
    <p class="mute small">Schritt ${f.i + 1} von ${ex.steps.length}</p>`);
  (st.f || []).forEach((fl) => { $("#f_" + fl.id).oninput = (ev) => { e.fields[fl.id] = ev.target.value; }; });
  if (st.s) {
    let left = st.s, running = false;
    $("#tgo").onclick = () => {
      if (running) { stopTimer(); running = false; $("#tgo").textContent = "Weiter laufen lassen"; return; }
      running = true; $("#tgo").textContent = "Pause";
      timer = setInterval(() => {
        left--; const tt = $("#tt"); if (!tt) return stopTimer();
        tt.textContent = fmtT(left);
        if (left <= 0) { stopTimer(); chime(); $("#tgo").remove(); tt.textContent = "Fertig"; }
      }, 1000);
    };
  }
  $("#prev").onclick = () => {
    if (f.i) { f.i--; return renderFlow(); }
    flow.entry.ex = null; flow.entry.fields = {};
    if (f.free) return endFlow();
    f.step = "suggest"; renderFlow();
  };
  $("#nx").onclick = () => {
    if (!last) { f.i++; return renderFlow(); }
    e.exTs = Date.now();
    releaseWake();
    if (f.free) { db.entries.push(e); save(); f.step = "done"; return renderFlow(); }
    save();
    f.step = e.level >= 5 ? "after" : "done";
    renderFlow();
  };
}
const fmtT = (s) => `${Math.floor(s / 60)}:${pad(s % 60)}`;
function stopTimer() { if (timer) clearInterval(timer); timer = null; }
function chime() {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    [528, 792].forEach((hz, i) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = hz; o.type = "sine";
      g.gain.setValueAtTime(0.0001, ac.currentTime + i * 0.25);
      g.gain.exponentialRampToValueAtTime(0.25, ac.currentTime + i * 0.25 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + i * 0.25 + 2.2);
      o.connect(g).connect(ac.destination); o.start(ac.currentTime + i * 0.25); o.stop(ac.currentTime + i * 0.25 + 2.3);
    });
    navigator.vibrate?.(200);
  } catch {}
}
async function grabWake() { try { wakeLock = await navigator.wakeLock?.request("screen"); } catch {} }
function releaseWake() { try { wakeLock?.release(); } catch {} wakeLock = null; }

// ---------- Übungsbibliothek ----------
function renderLibrary() {
  const groups = Object.keys(CATEGORIES).map((c) => [c, EXERCISES.filter((x) => x.cat === c)]).filter(([, l]) => l.length);
  page("Übungen", "Alle Übungen, jederzeit. Jede dauert höchstens 10 Minuten.", groups.map(([c, l]) => `<h2 style="margin-top:22px">${CATEGORIES[c]}</h2>${l.map((x) => exCard(x)).join("")}`).join(""));
  app.querySelectorAll(".ex").forEach((b) => b.onclick = () => { flow = null; startFree(b.dataset.id); });
}

// ---------- Report ----------
let rep = { range: "30", from: "", to: "" };
function rangeBounds() {
  const now = new Date();
  if (rep.range === "frei" && rep.from && rep.to) return [parseYmd(rep.from), new Date(parseYmd(rep.to).getTime() + 864e5)];
  if (rep.range === "alle") return [new Date(db.entries[0]?.ts || now), new Date(now.getTime() + 1)];
  const days = +rep.range || 30;
  return [new Date(dayStart(now).getTime() - (days - 1) * 864e5), new Date(now.getTime() + 1)];
}
function stats(list) {
  const lv = list.filter((e) => e.level != null);
  const after = lv.filter((e) => e.after != null);
  return {
    n: lv.length,
    avg: avg(lv.map((e) => e.level)),
    high: lv.length ? lv.filter((e) => e.level >= 5).length / lv.length : null,
    ex: list.filter((e) => e.ex && e.exTs).length,
    drop: avg(after.map((e) => e.level - e.after)),
  };
}
function renderReport() {
  const [a, b] = rangeBounds();
  const list = db.entries.filter((e) => e.ts >= a.getTime() && e.ts < b.getTime());
  const prevList = db.entries.filter((e) => e.ts >= a.getTime() - (b - a) && e.ts < a.getTime());
  const S = stats(list), P = stats(prevList);
  const lv = list.filter((e) => e.level != null);

  // Auslöser
  const tmap = {};
  lv.filter((e) => e.level >= 5).forEach((e) => e.trig.forEach((t) => { (tmap[t] ||= []).push(e); }));
  const trig = Object.entries(tmap).map(([t, es]) => ({ t, n: es.length, avg: avg(es.map((e) => e.level)) })).sort((x, y) => y.n - x.n);

  // Übungen
  const emap = {};
  lv.filter((e) => e.ex && e.after != null).forEach((e) => (emap[e.ex] ||= []).push(e));
  const exs = Object.entries(emap).map(([id, es]) => ({ id, n: es.length, before: avg(es.map((e) => e.level)), after: avg(es.map((e) => e.after)), drop: avg(es.map((e) => e.level - e.after)) })).sort((x, y) => y.drop - x.drop || y.n - x.n);
  const cmap = {};
  exs.forEach((x) => (cmap[byId[x.id]?.cat] ||= []).push(...emap[x.id]));
  const cats = Object.entries(cmap).map(([c, es]) => ({ c, n: es.length, drop: avg(es.map((e) => e.level - e.after)) })).sort((x, y) => y.drop - x.drop);

  // Bester Treffer je Auslöser
  const bestFor = trig.map(({ t }) => {
    const m = {};
    lv.filter((e) => e.ex && e.after != null && e.trig.includes(t)).forEach((e) => (m[e.ex] ||= []).push(e.level - e.after));
    const best = Object.entries(m).map(([id, d]) => ({ id, d: avg(d), n: d.length })).sort((x, y) => y.d - x.d)[0];
    return best ? { t, ...best } : null;
  }).filter(Boolean);

  // Tageszeit
  const buckets = [["vor 9", 0, 9], ["9–11", 9, 11], ["11–13", 11, 13], ["13–15", 13, 15], ["15–17", 15, 17], ["ab 17", 17, 24]];
  const tod = buckets.map(([l, s, e]) => { const es = lv.filter((x) => { const h = new Date(x.ts).getHours(); return h >= s && h < e; }); return { l, n: es.length, avg: avg(es.map((x) => x.level)) }; });
  const wd = [1, 2, 3, 4, 5, 6, 0].map((d) => { const es = lv.filter((x) => new Date(x.ts).getDay() === d); return { l: WD[d], n: es.length, avg: avg(es.map((x) => x.level)) }; });

  // Verlauf
  const days = Math.round((dayStart(new Date(b - 1)) - dayStart(a)) / 864e5) + 1;
  const weekly = days > 62;
  const series = [];
  if (lv.length) {
    let d = dayStart(a);
    while (d < b) {
      const end = new Date(d.getTime() + (weekly ? 7 : 1) * 864e5);
      const es = lv.filter((x) => x.ts >= d.getTime() && x.ts < end.getTime());
      series.push({ d, v: avg(es.map((x) => x.level)) });
      d = end;
    }
  }

  // Erkenntnisse
  const ins = [];
  if (S.n) {
    ins.push(`Durchschnittliches Stresslevel: ${fmtNum(S.avg)}${P.avg != null ? `, ${S.avg < P.avg ? "weniger" : S.avg > P.avg ? "mehr" : "genauso viel"} als im Zeitraum davor (${fmtNum(P.avg)})` : ""}.`);
    if (trig[0]) ins.push(`Häufigster Stressauslöser: ${trigLabel(trig[0].t)} (${trig[0].n}×, Ø Level ${fmtNum(trig[0].avg)}).`);
    if (exs[0] && exs[0].drop > 0) ins.push(`Am besten geholfen hat ${byId[exs[0].id]?.title}: im Schnitt ${fmtNum(exs[0].drop)} Punkte weniger Stress (${exs[0].n}× gemacht).`);
    const tt = tod.filter((x) => x.n >= 2).sort((x, y) => y.avg - x.avg)[0];
    if (tt) ins.push(`Am höchsten ist der Stress ${tt.l === "vor 9" || tt.l === "ab 17" ? tt.l + " Uhr" : "zwischen " + tt.l + " Uhr"} (Ø ${fmtNum(tt.avg)}).`);
    const tw = wd.filter((x) => x.n >= 2).sort((x, y) => y.avg - x.avg)[0];
    if (tw) ins.push(`Stressigster Wochentag: ${tw.l} (Ø ${fmtNum(tw.avg)}).`);
  }

  const notes = list.filter((e) => e.ex && Object.values(e.fields || {}).some((v) => v && v.trim())).reverse();
  const maxT = Math.max(1, ...trig.map((x) => x.n));
  const maxDrop = Math.max(1, ...exs.map((x) => Math.abs(x.drop)));

  page("Report", `${a.toLocaleDateString("de-DE")} bis ${new Date(b - 1).toLocaleDateString("de-DE")}`, `
    <div class="seg" id="seg">${[["7", "7 Tage"], ["30", "30 Tage"], ["90", "3 Monate"], ["alle", "Alles"], ["frei", "Zeitraum wählen"]].map(([v, l]) => `<button class="chip" data-v="${v}" aria-pressed="${rep.range === v}">${l}</button>`).join("")}</div>
    ${rep.range === "frei" ? `<div class="card row"><div style="flex:1"><label for="rf">Von</label><input type="date" id="rf" value="${rep.from}"></div><div style="flex:1"><label for="rt">Bis</label><input type="date" id="rt" value="${rep.to}"></div></div>` : ""}
    ${!S.n ? `<div class="card"><h2>Noch keine Daten</h2><p class="mute">Für diesen Zeitraum gibt es noch keine Check-ins. Nach ein paar Tagen wird es hier spannend.</p></div>` : `
    <div class="kpis">
      <div class="kpi"><b>${fmtNum(S.avg)}</b><span>Ø Stresslevel</span></div>
      <div class="kpi"><b>${S.n}</b><span>Check-ins</span></div>
      <div class="kpi"><b>${S.high == null ? "–" : Math.round(S.high * 100) + " %"}</b><span>davon ab Level 5</span></div>
      <div class="kpi"><b>${S.drop == null ? "–" : "−" + fmtNum(S.drop)}</b><span>Ø Senkung nach Übung</span></div>
    </div>
    <div class="card"><h2>Kurz gesagt</h2><ul class="insights">${ins.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
    <div class="card"><h2>Verlauf</h2><p class="mute small">${weekly ? "Wochendurchschnitt" : "Tagesdurchschnitt"} des Stresslevels</p><svg class="chart" id="chart" role="img" aria-label="Verlauf des Stresslevels"></svg></div>
    <div class="card"><h2>Stressauslöser</h2>${trig.length ? `<div class="bars">${trig.map((x) => `<div class="bar"><span>${esc(trigLabel(x.t))}</span><div class="track"><i style="width:${(x.n / maxT) * 100}%"></i></div><span class="v">${x.n}× · Ø ${fmtNum(x.avg)}</span></div>`).join("")}</div>` : `<p class="mute">Keine Check-ins ab Level 5 in diesem Zeitraum.</p>`}</div>
    <div class="card"><h2>Was am besten hilft</h2>${exs.length ? `<p class="mute small">Durchschnittliche Senkung des Stresslevels nach der Übung</p><div class="bars">${exs.map((x) => `<div class="bar"><span>${esc(byId[x.id]?.title || x.id)}</span><div class="track"><i class="good" style="width:${(Math.max(0, x.drop) / maxDrop) * 100}%"></i></div><span class="v">${x.drop >= 0 ? "−" : "+"}${fmtNum(Math.abs(x.drop))} · ${x.n}×</span></div>`).join("")}</div>
      ${cats.length > 1 ? `<h3 style="margin-top:18px">Nach Art der Übung</h3><div class="bars">${cats.map((x) => `<div class="bar"><span>${CATEGORIES[x.c]}</span><div class="track"><i class="good" style="width:${(Math.max(0, x.drop) / maxDrop) * 100}%"></i></div><span class="v">${x.drop >= 0 ? "−" : "+"}${fmtNum(Math.abs(x.drop))} · ${x.n}×</span></div>`).join("")}</div>` : ""}
      ${bestFor.length ? `<h3 style="margin-top:18px">Beste Übung je Auslöser</h3><ul>${bestFor.map((x) => `<li>${esc(trigLabel(x.t))}: <b>${esc(byId[x.id]?.title)}</b> (${x.d >= 0 ? "−" : "+"}${fmtNum(Math.abs(x.d))})</li>`).join("")}</ul>` : ""}` : `<p class="mute">Noch keine Übung mit Nach-Check in diesem Zeitraum.</p>`}</div>
    <div class="card"><h2>Tageszeit</h2><p class="mute small">Ø Stresslevel nach Uhrzeit</p><div class="bars">${tod.map((x) => `<div class="bar"><span>${x.l} Uhr</span><div class="track"><i style="width:${(x.avg || 0) * 10}%;background:${x.avg ? lvlColor(x.avg) : "transparent"}"></i></div><span class="v">${x.n ? `Ø ${fmtNum(x.avg)} · ${x.n}×` : "–"}</span></div>`).join("")}</div>
      <h3 style="margin-top:18px">Wochentag</h3><div class="bars">${wd.map((x) => `<div class="bar"><span>${x.l}</span><div class="track"><i style="width:${(x.avg || 0) * 10}%;background:${x.avg ? lvlColor(x.avg) : "transparent"}"></i></div><span class="v">${x.n ? `Ø ${fmtNum(x.avg)} · ${x.n}×` : "–"}</span></div>`).join("")}</div></div>
    ${notes.length ? `<div class="card notes"><h2>Deine Gedanken und Gefühle</h2><p class="mute small">Was du in den Übungen aufgeschrieben hast</p>${notes.slice(0, 60).map((e) => {
      const ex = byId[e.ex]; const labels = Object.fromEntries(ex.steps.flatMap((s) => s.f || []).map((f) => [f.id, f.l]));
      return `<details><summary>${new Date(e.ts).toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "short" })} · ${esc(ex.title)}</summary><dl>${Object.entries(e.fields).filter(([, v]) => v && v.trim()).map(([k, v]) => `<dt>${esc(labels[k] || k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl></details>`;
    }).join("")}</div>` : ""}
    <details class="card"><summary><b>Alle Einträge (${list.filter((e) => e.level != null).length})</b> <span class="mute small">zum Ansehen oder Löschen</span></summary><ul class="hist" style="margin-top:10px">${list.filter((e) => e.level != null).slice().reverse().slice(0, 200).map((e) => `<li><span class="lvl" style="background:${lvlColor(e.level)}">${e.level}</span><span style="flex:1">${new Date(e.ts).toLocaleString("de-DE", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}<br><span class="mute small">${esc(e.trig.map(trigLabel).join(", ") || "")}${e.note ? ` („${esc(e.note)}“)` : ""}${e.ex ? ` · ${esc(byId[e.ex]?.title)}` : ""}${e.after != null ? ` → ${e.after}` : ""}</span></span><button class="btn quiet" data-del="${e.id}" aria-label="Eintrag löschen">✕</button></li>`).join("")}</ul></details>
    <div class="row"><button class="btn ghost" id="copy">Report als Text kopieren</button></div>`}`);

  $("#seg").onclick = (ev) => { const b = ev.target.closest(".chip"); if (!b) return; rep.range = b.dataset.v; if (rep.range === "frei" && !rep.from) { const t = new Date(); rep.to = ymd(t); rep.from = ymd(new Date(t.getTime() - 13 * 864e5)); } renderReport(); };
  $("#rf") && ($("#rf").onchange = (ev) => { rep.from = ev.target.value; renderReport(); });
  $("#rt") && ($("#rt").onchange = (ev) => { rep.to = ev.target.value; renderReport(); });
  app.querySelectorAll("[data-del]").forEach((x) => x.onclick = () => confirmBox("Diesen Eintrag löschen?", "Löschen", () => { db.entries = db.entries.filter((e) => e.id !== x.dataset.del); save(); renderReport(); }));
  if ($("#copy")) $("#copy").onclick = async () => {
    const txt = [`Achtsam mit Goldgrund – Report ${a.toLocaleDateString("de-DE")} bis ${new Date(b - 1).toLocaleDateString("de-DE")}`, "", ...ins.map((x) => "• " + x), "",
      "Auslöser:", ...trig.map((x) => `  ${trigLabel(x.t)}: ${x.n}× (Ø ${fmtNum(x.avg)})`), "",
      "Übungen (Ø Senkung):", ...exs.map((x) => `  ${byId[x.id]?.title}: ${fmtNum(x.drop)} (${x.n}×)`)].join("\n");
    try { await navigator.clipboard.writeText(txt); $("#copy").textContent = "Kopiert"; } catch { $("#copy").textContent = "Kopieren nicht möglich"; }
  };
  const svg = $("#chart");
  if (svg) { const draw = () => drawChart(svg, series); new ResizeObserver(draw).observe(svg); }
}
function drawChart(svg, series) {
  const W = svg.clientWidth || 320, H = 200, L = 26, R = 8, T = 10, B = 24;
  const n = series.length, x = (i) => L + (n <= 1 ? (W - L - R) / 2 : (i * (W - L - R)) / (n - 1)), y = (v) => T + (1 - (v - 1) / 9) * (H - T - B);
  let grid = "";
  [1, 5, 10].forEach((v) => { grid += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" opacity="${v === 5 ? .35 : .15}" ${v === 5 ? 'stroke-dasharray="4 4"' : ""}/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" font-size="12" fill="currentColor" opacity=".6">${v}</text>`; });
  let path = "", dots = "", seg = false;
  series.forEach((p, i) => { if (p.v == null) { seg = false; return; } path += `${seg ? "L" : "M"}${x(i)},${y(p.v)}`; seg = true; dots += `<circle cx="${x(i)}" cy="${y(p.v)}" r="3.5" fill="${lvlColor(p.v)}"><title>${p.d.toLocaleDateString("de-DE")}: ${fmtNum(p.v)}</title></circle>`; });
  const lbl = [0, Math.floor((n - 1) / 2), n - 1].filter((v, i, a) => n && a.indexOf(v) === i).map((i) => `<text x="${x(i)}" y="${H - 6}" text-anchor="${i === 0 && n > 1 ? "start" : i === n - 1 && n > 1 ? "end" : "middle"}" font-size="12" fill="currentColor" opacity=".6">${series[i].d.toLocaleDateString("de-DE", { day: "numeric", month: "short" })}</text>`).join("");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.innerHTML = grid + `<path d="${path}" fill="none" stroke="var(--teal)" stroke-width="2.5" stroke-linejoin="round"/>` + dots + lbl;
}

// ---------- Einstellungen ----------
function renderSettings() {
  const s = db.settings, slots = slotsFor(nextWorkday());
  const notifState = !("Notification" in window) ? "nicht verfügbar" : Notification.permission === "granted" ? "erlaubt" : Notification.permission === "denied" ? "blockiert" : "noch nicht erlaubt";
  page("Einstellungen", "", `
    <div class="card"><h2>Check-in-Zeiten</h2>
      <label for="every">Alle wie viele Stunden?</label>
      <select id="every">${[[60, "jede Stunde"], [90, "alle 1,5 Stunden"], [120, "alle 2 Stunden"], [150, "alle 2,5 Stunden"], [180, "alle 3 Stunden"], [240, "alle 4 Stunden"]].map(([v, l]) => `<option value="${v}" ${s.every == v ? "selected" : ""}>${l}</option>`).join("")}</select>
      <div class="row"><div style="flex:1"><label for="from">Von</label><input type="time" id="from" value="${s.from}"></div><div style="flex:1"><label for="to">Bis</label><input type="time" id="to" value="${s.to}"></div></div>
      <label>An diesen Tagen</label>
      <div class="chips" id="days">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<button class="chip" data-d="${d}" aria-pressed="${s.days.includes(d)}">${WD[d]}</button>`).join("")}</div>
      <p class="mute small">Check-ins: ${slots.map(hm).join(", ") || "keine"} Uhr</p>
    </div>
    <div class="card"><h2>Pausieren</h2>
      ${pauseActive() ? `<p><b>Pausiert vom ${parseYmd(s.pause.from).toLocaleDateString("de-DE")} bis ${parseYmd(s.pause.to).toLocaleDateString("de-DE")}.</b> In dieser Zeit kommen keine Erinnerungen.</p>
      <button class="btn ghost" id="pend">Pause beenden</button>` : `<p>Zum Beispiel im Urlaub: In dieser Zeit kommen keine Erinnerungen.</p>
      <div class="chips" id="pquick">${[[3, "3 Tage"], [7, "1 Woche"], [14, "2 Wochen"]].map(([d, l]) => `<button class="chip" data-d="${d}">${l}</button>`).join("")}</div>
      <div class="row"><div style="flex:1"><label for="pdays">Anzahl Tage ab heute</label><input type="number" id="pdays" min="1" max="365" inputmode="numeric" placeholder="z. B. 10"></div></div>
      <p class="mute small" style="margin:10px 0 0">oder als Zeitraum:</p>
      <div class="row"><div style="flex:1"><label for="pfrom">Von</label><input type="date" id="pfrom" value="${ymd(new Date())}"></div><div style="flex:1"><label for="pto">Bis</label><input type="date" id="pto"></div></div>
      <div class="row" style="margin-top:12px"><button class="btn" id="pset">Pause starten</button></div>`}
    </div>
    <div class="card"><h2>Erinnerungen</h2>
      ${PUSH_URL ? `<p>Zu jeder Check-in-Zeit kommt eine Benachrichtigung aufs Handy, auch wenn die App geschlossen ist.</p>
      <div class="row"><button class="btn${s.notify ? " ghost" : ""}" id="notif">Erinnerungen ${s.notify ? "ausschalten" : "einschalten"}</button>${s.notify ? `<button class="btn quiet" id="ptest">Test senden</button>` : ""}</div>
      <p class="mute small" id="pstate">Status: ${s.notify ? "eingeschaltet" : notifState === "blockiert" ? "Benachrichtigungen sind in Android für diese App blockiert" : "aus"}</p>
      <p class="mute small">Dafür kennt ein kleiner Erinnerungs-Server nur deine Check-in-Uhrzeiten. Stresswerte, Auslöser und Notizen bleiben auf dem Handy.</p>` : `<div class="row"><button class="btn ghost" id="notif">Benachrichtigungen ${s.notify ? "ausschalten" : "einschalten"}</button><span class="mute small">Status: ${notifState}</span></div>`}
      <details style="margin-top:14px"><summary class="mute">Alternativ: Erinnerungen über den Kalender</summary>
        <p>Lege für jede Check-in-Zeit einen wiederkehrenden Termin in Google Kalender an:</p>
        <div class="row">${slots.map((t) => `<a class="btn ghost" href="${calLink(t)}" target="_blank" rel="noopener">${hm(t)} Uhr</a>`).join("")}</div>
        <p class="mute small">Beim Speichern die Benachrichtigung auf „Zum Zeitpunkt des Termins“ stellen.</p>
      </details>
    </div>
    <div class="card"><h2>Deine Daten</h2>
      <p>Alle Einträge sind nur auf diesem Handy gespeichert und werden nie ins Internet geschickt. Eine Sicherung landet als Datei in deinen Downloads.</p>
      <div class="row"><button class="btn ghost" id="exp">Sicherung speichern</button><label class="btn ghost" style="margin:0">Sicherung laden<input type="file" id="imp" accept="application/json,.json" hidden></label></div>
      <p class="mute small">${db.entries.length} Einträge gespeichert.</p>
      <div class="row" style="margin-top:8px"><label class="btn quiet" style="margin:0">${db.giftPhoto ? "Begrüßungsfoto ändern" : "Foto zur Begrüßung hinzufügen"}<input type="file" id="gphoto" accept="image/*" hidden></label>${db.giftPhoto ? `<button class="btn quiet" id="gphotodel">Foto entfernen</button>` : ""}</div>
      <div class="row"><button class="btn quiet" id="gift">Begrüßung noch einmal zeigen</button><button class="btn quiet" id="wipe" style="color:var(--hot)">Alle Daten löschen</button></div>
    </div>
    <p class="mute small">Achtsam mit Goldgrund · Übungen nach dem ACT-Ansatz. Die App ersetzt keine ärztliche oder psychotherapeutische Hilfe.</p>`);
  const upd = () => { save(); renderSettings(); pushSync(); };
  $("#every").onchange = (e) => { s.every = +e.target.value; upd(); };
  $("#from").onchange = (e) => { if (e.target.value) { s.from = e.target.value; upd(); } };
  $("#to").onchange = (e) => { if (e.target.value) { s.to = e.target.value; upd(); } };
  $("#days").onclick = (e) => { const b = e.target.closest(".chip"); if (!b) return; const d = +b.dataset.d; s.days = s.days.includes(d) ? s.days.filter((x) => x !== d) : [...s.days, d]; upd(); };
  $("#notif").onclick = async () => {
    const b = $("#notif"); b.disabled = true;
    if (s.notify) { s.notify = false; await pushOff(); save(); return renderSettings(); }
    if (!("Notification" in window)) return renderSettings();
    const p = await Notification.requestPermission();
    if (p !== "granted") { s.notify = false; save(); return renderSettings(); }
    s.notify = true;
    if (PUSH_URL) {
      const ok = await pushOn();
      if (!ok) { s.notify = false; save(); renderSettings(); return confirmBox("Die Erinnerungen konnten gerade nicht eingeschaltet werden. Bitte prüfe die Internetverbindung und versuch es noch einmal.", null); }
    } else await registerPeriodic();
    save(); renderSettings();
  };
  $("#ptest") && ($("#ptest").onclick = async () => {
    const ok = await pushCall("/test", {});
    $("#pstate").textContent = ok ? "Test gesendet. Die Benachrichtigung sollte gleich erscheinen." : "Test fehlgeschlagen. Bitte Erinnerungen aus- und wieder einschalten.";
  });
  const setPause = (from, to) => { s.pause = { from, to }; upd(); };
  $("#pend") && ($("#pend").onclick = () => { s.pause = null; upd(); });
  $("#pquick") && ($("#pquick").onclick = (e) => { const b = e.target.closest(".chip"); if (!b) return; const t = new Date(); setPause(ymd(t), ymd(new Date(t.getFullYear(), t.getMonth(), t.getDate() + +b.dataset.d - 1))); });
  $("#pset") && ($("#pset").onclick = () => {
    const n = +$("#pdays").value, t = new Date();
    if (n >= 1) return setPause(ymd(t), ymd(new Date(t.getFullYear(), t.getMonth(), t.getDate() + Math.min(n, 365) - 1)));
    const f = $("#pfrom").value, to = $("#pto").value;
    if (f && to && to >= f) return setPause(f, to);
    confirmBox("Bitte gib eine Anzahl Tage ein oder wähle ein Bis-Datum, das nach dem Von-Datum liegt.", null);
  });
  $("#exp").onclick = () => {
    const blob = new Blob([JSON.stringify(db, null, 1)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `goldgrund-sicherung-${ymd(new Date())}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };
  $("#imp").onchange = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    try {
      const d = JSON.parse(await file.text());
      if (!Array.isArray(d.entries)) throw 0;
      const ids = new Set(db.entries.map((x) => x.id));
      db.entries = [...db.entries, ...d.entries.filter((x) => !ids.has(x.id))].sort((a, b) => a.ts - b.ts);
      if (d.settings) db.settings = { ...db.settings, ...d.settings };
      save(); renderSettings();
    } catch { confirmBox("Diese Datei ist keine gültige Sicherung.", null); }
  };
  $("#gphoto").onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const bmp = await createImageBitmap(f);
      const sc = Math.min(1, 900 / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas"); c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      db.giftPhoto = c.toDataURL("image/jpeg", 0.82); save(); db.welcomed = false; save(); route();
    } catch { confirmBox("Das Foto konnte nicht geladen werden.", null); }
  };
  $("#gphotodel") && ($("#gphotodel").onclick = () => { db.giftPhoto = null; save(); renderSettings(); });
  $("#gift").onclick = () => { db.welcomed = false; save(); route(); };
  $("#wipe").onclick = () => confirmBox("Wirklich alle Einträge löschen? Das kann nicht rückgängig gemacht werden.", "Alles löschen", () => { db.entries = []; save(); renderSettings(); });
}
function nextWorkday() {
  for (let i = 0; i < 8; i++) { const d = new Date(Date.now() + i * 864e5); if (db.settings.days.includes(d.getDay())) return dayStart(d); }
  return dayStart(new Date());
}
function calLink(t) {
  const now = new Date();
  let d = new Date(t);
  while (d < now || !db.settings.days.includes(d.getDay())) d = new Date(d.getTime() + 864e5);
  const f = (x) => `${x.getFullYear()}${pad(x.getMonth() + 1)}${pad(x.getDate())}T${pad(x.getHours())}${pad(x.getMinutes())}00`;
  const end = new Date(d.getTime() + 5 * 60000);
  const map = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
  const days = db.settings.days.map((x) => map[x]).join(",");
  const url = location.origin + location.pathname;
  const q = new URLSearchParams({
    action: "TEMPLATE", text: "Achtsam: kurzer Check-in", dates: `${f(d)}/${f(end)}`,
    details: `Wie gestresst bist du gerade? ${url}`, recur: `RRULE:FREQ=WEEKLY;BYDAY=${days}`,
    ctz: Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Berlin",
  });
  return "https://calendar.google.com/calendar/render?" + q.toString();
}

function confirmBox(text, okLabel, onOk) {
  const m = document.createElement("div"); m.className = "modal";
  m.innerHTML = `<div class="card" role="dialog" aria-modal="true"><p>${esc(text)}</p><div class="row end"><button class="btn quiet" id="mc">${okLabel ? "Abbrechen" : "OK"}</button>${okLabel ? `<button class="btn danger" id="mo">${esc(okLabel)}</button>` : ""}</div></div>`;
  document.body.append(m);
  m.querySelector("#mc").onclick = () => m.remove();
  m.querySelector("#mo")?.addEventListener("click", () => { m.remove(); onOk(); });
}

// ---------- Push-Erinnerungen ----------
function deviceId() {
  if (!db.deviceId) { db.deviceId = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 20); save(); }
  return db.deviceId;
}
async function pushCall(path, extra) {
  try {
    const r = await fetch(PUSH_URL + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: deviceId(), ...extra }) });
    return r.ok && (path !== "/test" || (await r.json()).status < 300);
  } catch { return false; }
}
const b64ToBytes = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
async function pushOn() {
  try {
    const r = reg || (await navigator.serviceWorker.ready);
    const { key } = await (await fetch(PUSH_URL + "/vapid")).json();
    let sub = await r.pushManager.getSubscription();
    if (!sub) sub = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(key) });
    return await pushCall("/subscribe", { sub: { endpoint: sub.endpoint }, settings: db.settings, tz: Intl.DateTimeFormat().resolvedOptions().timeZone });
  } catch { return false; }
}
async function pushOff() {
  if (!PUSH_URL) return;
  await pushCall("/unsubscribe", {});
  try { const r = reg || (await navigator.serviceWorker.ready); (await r.pushManager.getSubscription())?.unsubscribe(); } catch {}
}
// Zeitplan beim Server aktuell halten (z. B. nach Änderung der Uhrzeiten)
async function pushSync() {
  if (!PUSH_URL || !db.settings.notify || Notification.permission !== "granted") return;
  await pushOn();
}

// ---------- Service Worker, Benachrichtigungen ----------
let reg = null;
async function registerSW() {
  if (!("serviceWorker" in navigator)) return;
  try { reg = await navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }); reg.update().catch(() => {}); syncSW(); if (db.settings.notify) { if (PUSH_URL) pushSync(); else registerPeriodic(); } } catch {}
}
async function registerPeriodic() {
  try {
    const r = reg || (await navigator.serviceWorker.ready);
    if (!("periodicSync" in r)) return;
    const st = await navigator.permissions.query({ name: "periodic-background-sync" });
    if (st.state === "granted") await r.periodicSync.register("checkin", { minInterval: 30 * 60 * 1000 });
  } catch {}
}
// Solange die App offen oder im Hintergrund ist: jede Minute prüfen
setInterval(async () => {
  if (PUSH_URL || !db.settings.notify || !("Notification" in window) || Notification.permission !== "granted") return;
  const s = lastSlot();
  if (!s || !isDue() || db.notified >= s.getTime()) return;
  db.notified = s.getTime(); save();
  try {
    const r = reg || (await navigator.serviceWorker.ready);
    r.showNotification("Achtsam mit Goldgrund", { body: "Wie gestresst bist du gerade?", icon: "icons/app-192.png", badge: "icons/badge-ring-96.png", tag: "checkin" });
  } catch {}
  if (!document.hidden && !flow && (location.hash.slice(1) || "heute") === "heute") renderHome();
}, 60000);
document.addEventListener("visibilitychange", () => { if (!document.hidden && !flow && (location.hash.slice(1) || "heute") === "heute" && db.welcomed) renderHome(); });

let reloaded = false;
navigator.serviceWorker?.addEventListener("controllerchange", () => { if (reloaded || flow) return; reloaded = true; location.reload(); });
registerSW();
route();
