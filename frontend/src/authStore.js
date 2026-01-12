export function getToken() {
  return localStorage.getItem("token");
}

export function setToken(token) {
  if (token) {
    localStorage.setItem("token", token);
  }
  window.dispatchEvent(new Event("auth:changed"));
}

export function clearToken() {
  localStorage.removeItem("token");
  window.dispatchEvent(new Event("auth:changed"));
}

export function isAuthenticated() {
  return Boolean(getToken());
}
