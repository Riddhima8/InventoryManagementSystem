import jwtDecode from 'jwt-decode';

const TOKEN_KEY = 'auth_token';

export function setAuthToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getUser() {
  const token = getAuthToken();
  if (!token) return null;
  try {
    const payload = jwtDecode(token);
    return { email: payload.email, role: payload.role };
  } catch {
    return null;
  }
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
}


