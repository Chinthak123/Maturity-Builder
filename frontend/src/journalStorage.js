const JOURNAL_KEY = "maturity_journal_notes";

export function loadNotes() {
  try {
    const raw = localStorage.getItem(JOURNAL_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveNote(text) {
  const trimmed = text.trim();
  if (!trimmed) return loadNotes();
  const notes = loadNotes();
  const next = [
    {
      id: crypto.randomUUID(),
      text: trimmed,
      createdAt: new Date().toISOString(),
    },
    ...notes,
  ];
  localStorage.setItem(JOURNAL_KEY, JSON.stringify(next));
  return next;
}

export function deleteNote(id) {
  const next = loadNotes().filter((n) => n.id !== id);
  localStorage.setItem(JOURNAL_KEY, JSON.stringify(next));
  return next;
}

export function clearAllNotes() {
  localStorage.removeItem(JOURNAL_KEY);
  return [];
}
