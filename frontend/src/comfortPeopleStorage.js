const COMFORT_KEY = "maturity_comfort_people";

export function loadComfortPeople() {
  try {
    const raw = localStorage.getItem(COMFORT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addComfortPerson({ name, phone, insta, email }) {
  const cleanInsta = insta.trim().replace(/^@+/, "");
  const entry = {
    id: crypto.randomUUID(),
    name: name.trim(),
    phone: phone.trim(),
    insta: cleanInsta,
    email: email.trim(),
  };
  const next = [entry, ...loadComfortPeople()];
  localStorage.setItem(COMFORT_KEY, JSON.stringify(next));
  return next;
}

export function deleteComfortPerson(id) {
  const next = loadComfortPeople().filter((p) => p.id !== id);
  localStorage.setItem(COMFORT_KEY, JSON.stringify(next));
  return next;
}
