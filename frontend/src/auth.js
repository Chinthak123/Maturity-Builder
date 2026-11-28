const TOKEN_KEY = "maturity_token";
const USER_KEY = "maturity_user";
const GUEST_KEY = "maturity_guest";
const AUTH_EVENT = "maturity-auth-change";

function emitAuthChange() {
  window.dispatchEvent(new Event(AUTH_EVENT));
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || "";
}

export function getUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function isGuest() {
  return localStorage.getItem(GUEST_KEY) === "1";
}

export function hasEnteredApp() {
  return Boolean(getToken() || isGuest());
}

export function saveAuth(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  localStorage.removeItem(GUEST_KEY);
  emitAuthChange();
}

export function continueAsGuest() {
  localStorage.setItem(GUEST_KEY, "1");
  emitAuthChange();
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(GUEST_KEY);
  emitAuthChange();
}

export function subscribeAuth(cb) {
  window.addEventListener(AUTH_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(AUTH_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}
