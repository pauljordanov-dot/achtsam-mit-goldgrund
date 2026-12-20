// Erinnerungs-Server für „Achtsam mit Goldgrund“.
// Speichert pro Gerät nur: Push-Adresse, Check-in-Zeitplan (Uhrzeiten, Tage) und Zeitzone.
// Er bekommt keine Stresswerte, Auslöser oder Notizen. Push-Nachrichten haben keinen Inhalt;
// den Text „Wie gestresst bist du gerade?“ zeigt die App selbst an.
import { DurableObject } from "cloudflare:workers";

const ALLOWED_ORIGINS = ["https://pauljordanov-dot.github.io", "http://localhost:8765"];

const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64urlStr = (s) => b64url(new TextEncoder().encode(s));
const fromB64url = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));

function cors(req) {
  const o = req.headers.get("Origin") || "";
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGINS.includes(o) ? o : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin",
  };
}
const json = (req, data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", ...cors(req) } });

// Uhrzeit, Wochentag und Datum in der Zeitzone des Geräts
function localNow(tz, now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", weekday: "short", hour: "2-digit", minute: "2-digit", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now).map((x) => [x.type, x.value]));
  const wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[p.weekday];
  return { wd, min: +p.hour * 60 + +p.minute, day: `${p.year}-${p.month}-${p.day}` };
}
function isSlot(s, t) {
  if (!s || !Array.isArray(s.days) || !s.days.includes(t.wd)) return false;
  if (s.pause && s.pause.from <= t.day && t.day <= s.pause.to) return false; // Pause, z. B. Urlaub
  const [fh, fm] = String(s.from).split(":").map(Number), [th, tm] = String(s.to).split(":").map(Number);
  const start = fh * 60 + fm, end = th * 60 + tm, step = Math.max(30, +s.every || 120);
  return t.min >= start && t.min <= end && (t.min - start) % step === 0;
}

export class Store extends DurableObject {
  async vapid() {
    let k = await this.ctx.storage.get("vapid");
    if (!k) {
      const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
      const priv = await crypto.subtle.exportKey("jwk", pair.privateKey);
      const pub = b64url(await crypto.subtle.exportKey("raw", pair.publicKey));
      k = { priv, pub };
      await this.ctx.storage.put("vapid", k);
    }
    return k;
  }
  async publicKey() { return (await this.vapid()).pub; }
  async put(id, rec) { await this.ctx.storage.put("sub:" + id, rec); }
  async remove(id) { await this.ctx.storage.delete("sub:" + id); }
  async count() { return (await this.ctx.storage.list({ prefix: "sub:" })).size; }

  async tick(now = new Date()) {
    const subs = await this.ctx.storage.list({ prefix: "sub:" });
    const sent = [];
    for (const [key, rec] of subs) {
      const t = localNow(rec.tz || "Europe/Berlin", now);
      if (!isSlot(rec.settings, t)) continue;
      const mark = t.day + "-" + t.min;
      if (rec.last === mark) continue;
      rec.last = mark;
      const status = await this.send(rec.sub);
      if (status === 404 || status === 410) { await this.ctx.storage.delete(key); continue; } // Abo abgelaufen
      await this.ctx.storage.put(key, rec);
      sent.push(status);
    }
    return sent;
  }
  async test(id) {
    const rec = await this.ctx.storage.get("sub:" + id);
    return rec ? this.send(rec.sub) : 404;
  }

  // Web Push ohne Inhalt, mit VAPID-Signatur (RFC 8292)
  async send(sub) {
    const { priv, pub } = await this.vapid();
    const aud = new URL(sub.endpoint).origin;
    const header = b64urlStr(JSON.stringify({ typ: "JWT", alg: "ES256" }));
    const claims = b64urlStr(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: "mailto:noreply@example.com" }));
    const key = await crypto.subtle.importKey("jwk", priv, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
    const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(header + "." + claims));
    const jwt = header + "." + claims + "." + b64url(sig);
    try {
      const r = await fetch(sub.endpoint, { method: "POST", headers: { TTL: "1800", Urgency: "high", Authorization: `vapid t=${jwt}, k=${pub}`, "Content-Length": "0" } });
      return r.status;
    } catch { return 0; }
  }
}

const store = (env) => env.STORE.get(env.STORE.idFromName("main"));

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === "OPTIONS") return new Response(null, { headers: cors(req) });
    const s = store(env);
    if (url.pathname === "/vapid") return json(req, { key: await s.publicKey() });
    if (req.method === "POST") {
      let body; try { body = await req.json(); } catch { return json(req, { error: "bad json" }, 400); }
      const id = String(body.id || "");
      if (!/^[a-z0-9]{8,40}$/.test(id)) return json(req, { error: "bad id" }, 400);
      if (url.pathname === "/subscribe") {
        const sub = body.sub;
        if (!sub || typeof sub.endpoint !== "string" || !/^https:\/\//.test(sub.endpoint)) return json(req, { error: "bad sub" }, 400);
        const st = body.settings || {};
        const settings = { every: +st.every || 120, from: String(st.from || "09:00").slice(0, 5), to: String(st.to || "17:00").slice(0, 5), days: (st.days || []).map(Number).filter((d) => d >= 0 && d <= 6) };
        const ds = /^\d{4}-\d{2}-\d{2}$/;
        if (st.pause && ds.test(st.pause.from) && ds.test(st.pause.to)) settings.pause = { from: st.pause.from, to: st.pause.to };
        await s.put(id, { sub: { endpoint: sub.endpoint }, settings, tz: String(body.tz || "Europe/Berlin").slice(0, 60) });
        return json(req, { ok: true });
      }
      if (url.pathname === "/unsubscribe") { await s.remove(id); return json(req, { ok: true }); }
      if (url.pathname === "/test") return json(req, { status: await s.test(id) });
    }
    if (url.pathname === "/") return json(req, { ok: true, name: "Achtsam mit Goldgrund – Erinnerungen", devices: await s.count() });
    return json(req, { error: "not found" }, 404);
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(store(env).tick(new Date(event.scheduledTime)));
  },
};
