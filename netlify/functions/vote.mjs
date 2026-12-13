const key = `d/${nom}/${dev}`;
  const res = await store.set(key, String(cand), { onlyIfNew: true });

  if (res?.modified) {
    await store.set(`v/${nom}/${cand}/${dev}`, "1");
    return json({ ok: true, cand });
  }

  const prev = await store.get(key);
  if (prev !== null) {
    return json({ ok: true, already: true, cand: Number(prev) });
  }

  // Фоллбек на случай, если рантайм вернул undefined без записи
  await store.set(key, String(cand));
  await store.set(`v/${nom}/${cand}/${dev}`, "1");
  return json({ ok: true, cand });
