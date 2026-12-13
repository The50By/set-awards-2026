import { getStore } from "@netlify/blobs";
const DEADLINE_UTC = Date.UTC(2026, 11, 25, 10, 0, 0);
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });

export default async (req) => {
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let b; try { b = await req.json(); } catch { return json({ error: "bad" }, 400); }
  const L = process.env.ADMIN_LOGIN, P = process.env.ADMIN_PASSWORD;
  if (!L || !P || b.login !== L || b.password !== P) return json({ error: "auth" }, 401);
  if (Date.now() < DEADLINE_UTC) return json({ error: "not_finished" }, 403);
  const store = getStore("votes");
  const counts = {};
  for await (const page of store.list({ prefix: "v/", paginate: true })) {
    for (const { key } of page.blobs) {
      const [, nom, cand] = key.split("/");
      (counts[nom] = counts[nom] || {})[cand] = (counts[nom][cand] || 0) + 1;
    }
  }
  return json({ counts });
};
