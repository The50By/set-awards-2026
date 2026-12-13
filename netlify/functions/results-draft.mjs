import { getStore } from "@netlify/blobs";

const DEADLINE_UTC = Date.UTC(2026, 11, 25, 10, 0, 0);
const json = (o, status = 200) =>
  new Response(JSON.stringify(o), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

export default async (req) => {
  if (req.method !== "POST") return json({ error: "method" }, 405);

  let b;
  try {
    b = await req.json();
  } catch {
    return json({ error: "bad" }, 400);
  }

  const body = b && typeof b === "object" ? b : {};
  const L = process.env.ADMIN_LOGIN;
  const P = process.env.ADMIN_PASSWORD;
  if (!L || !P || body.login !== L || body.password !== P) {
    return json({ error: "auth" }, 401);
  }

  const store = getStore("votes");
  const counts = {};
  const sampleKeys = [];
  let totalVotes = 0;
  let rawTotal = 0;

  for await (const page of store.list({ paginate: true })) {
    for (const { key } of page.blobs) {
      rawTotal += 1;
      if (sampleKeys.length < 10) sampleKeys.push(key);
      const parts = key.split("/");
      if (parts.length !== 4 || parts[0] !== "v") continue;
      const [, nom, cand] = parts;
      if (!/^[a-z0-9-]{1,40}$/.test(nom) || !/^\d{1,2}$/.test(cand)) continue;
      (counts[nom] = counts[nom] || {})[cand] = (counts[nom][cand] || 0) + 1;
      totalVotes += 1;
    }
  }

  return json({
    preview: true,
    closed: Date.now() >= DEADLINE_UTC,
    deadlineUtc: DEADLINE_UTC,
    totalVotes,
    rawTotal,
    sampleKeys,
    counts,
  });
};
