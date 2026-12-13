const body = b && typeof b === "object" ? b : {};
  const L = process.env.ADMIN_LOGIN, P = process.env.ADMIN_PASSWORD;
  if (!L || !P || body.login !== L || body.password !== P) return json({ error: "auth" }, 401);
  if (Date.now() < DEADLINE_UTC) return json({ error: "not_finished" }, 403);

  const store = getStore("votes");
  const counts = {};
  for await (const page of store.list({ prefix: "v/", paginate: true })) {
    for (const { key } of page.blobs) {
      const parts = key.split("/");
      if (parts.length !== 4) continue;
      const [, nom, cand] = parts;
      if (!/^[a-z0-9-]{1,40}$/.test(nom) || !/^\d{1,2}$/.test(cand)) continue;
      (counts[nom] = counts[nom] || {})[cand] = (counts[nom][cand] || 0) + 1;
    }
  }
