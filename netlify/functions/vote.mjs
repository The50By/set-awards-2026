import { getStore } from "@netlify/blobs";
const DEADLINE_UTC = Date.UTC(2026, 11, 25, 10, 0, 0); // 25.12.2026 13:00 МСК
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });

export default async (req) => {
  if (req.method !== "POST") return json({ error: "method" }, 405);
  if (Date.now() >= DEADLINE_UTC) return json({ error: "closed" }, 403);
  let b; try { b = await req.json(); } catch { return json({ error: "bad" }, 400); }
  const { dev, nom, cand } = b || {};
  if (!/^[A-Za-z0-9]{8,64}$/.test(dev || "") || !/^[a-z0-9-]{1,40}$/.test(nom || "") || !Number.isInteger(cand) || cand < 0 || cand > 99)
    return json({ error: "bad" }, 400);
  const store = getStore("votes");
  // один голос на устройство в номинации: запись создаётся только если её ещё нет
  const res = await store.set(`d/${nom}/${dev}`, String(cand), { onlyIfNew: true });
  if (res.modified) {
    await store.set(`v/${nom}/${cand}/${dev}`, "1");
    return json({ ok: true, cand });
  }
  const prev = await store.get(`d/${nom}/${dev}`);
  return json({ ok: true, already: true, cand: Number(prev) });
};
