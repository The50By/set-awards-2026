const sampleKeys = [];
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

  return json({ preview: true, closed: Date.now() >= DEADLINE_UTC, deadlineUtc: DEADLINE_UTC, totalVotes, rawTotal, sampleKeys, counts });
