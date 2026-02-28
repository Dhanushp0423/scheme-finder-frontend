
const BASE = CONFIG.API_BASE_URL; 

// ── Core fetch wrapper ──────────
async function apiFetch(path, options = {}) {
  const token = localStorage.getItem(CONFIG.TOKEN_KEY);
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  try {
    const res = await fetch(`${BASE}${path}`, { ...options, headers });
    let data = null;
    try { data = await res.json(); } catch (_) { data = {}; }
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    console.error("Network error:", err);
    return { ok: false, status: 0, data: { message: "Network error — is backend running?" } };
  }
}

// ── AUTH ─────────────────────────────────────────────────────
async function apiRegister(name, email, password) {
  return apiFetch("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ fullName: name, email, password })
  });
}

async function apiLogin(email, password) {
  return apiFetch("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
}

async function apiLogout(refreshToken) {
  return apiFetch("/api/auth/logout", {
    method: "POST",
    body: JSON.stringify({ refreshToken })
  });
}

async function apiRefreshToken(refreshToken) {
  return apiFetch("/api/auth/refresh", {
    method: "POST",
    body: JSON.stringify({ refreshToken })
  });
}

// ── USER PROFILE ─────────────────────────────────────────────
async function apiGetProfile() {
  return apiFetch("/api/users/me");
}

async function apiUpdateProfile(profileData) {
  return apiFetch("/api/users/me", {
    method: "PUT",
    body: JSON.stringify(profileData)
  });
}

async function apiChangePassword(currentPassword, newPassword) {
  return apiFetch("/api/users/me/change-password", {
    method: "PUT",
    body: JSON.stringify({ currentPassword, newPassword })
  });
}

// ── SCHEMES ──────────────────────────────────────────────────
async function apiGetSchemes(params = {}) {
  const qs = new URLSearchParams();
  if (params.page !== undefined) qs.set("page", params.page);
  if (params.size || params.limit) qs.set("size", params.size || params.limit);
  if (params.category) qs.set("category", params.category);
  if (params.state) qs.set("state", params.state);
  if (params.sort) qs.set("sort", params.sort);
  return apiFetch(`/api/schemes?${qs.toString()}`);
}

async function apiGetSchemeById(id) {
  return apiFetch(`/api/schemes/${id}`);
}

async function apiSearchSchemes(keyword, params = {}) {
  const qs = new URLSearchParams({ keyword, ...params });
  return apiFetch(`/api/schemes/search?${qs.toString()}`);
}

async function apiCheckEligibility(profile) {
  return apiFetch("/api/schemes/eligible", {
    method: "POST",
    body: JSON.stringify(profile)
  });
}

// ── CATEGORIES ───────────────────────────────────────────────
async function apiGetCategories() {
  return apiFetch("/api/categories");
}

// ── SAVED SCHEMES ────────────────────────────────────────────
async function apiGetSavedSchemes(page = 0, size = 50) {
  return apiFetch(`/api/saved-schemes?page=${page}&size=${size}`);
}

async function apiSaveScheme(schemeId) {
  return apiFetch(`/api/saved-schemes/${schemeId}`, { method: "POST" });
}

async function apiUnsaveScheme(schemeId) {
  return apiFetch(`/api/saved-schemes/${schemeId}`, { method: "DELETE" });
}

async function apiIsSchemesSaved(schemeId) {
  return apiFetch(`/api/saved-schemes/${schemeId}/check`);
}

// ── APPLICATIONS ─────────────────────────────────────────────
async function apiApplyScheme(schemeId) {
  return apiFetch("/api/applications", {
    method: "POST",
    body: JSON.stringify({ schemeId: schemeId })
  });
}

async function apiGetMyApplications(page = 0, size = 50) {
  return apiFetch(`/api/applications/my?page=${page}&size=${size}`);
}

async function apiWithdrawApplication(applicationId) {
  return apiFetch(`/api/applications/${applicationId}/withdraw`, { method: "PUT" });
}

// ── ADMIN ─────────────────────────────────────────────────────
async function apiAdminGetAllSchemes(page = 0, size = 20) {
  return apiFetch(`/api/admin/schemes?page=${page}&size=${size}`);
}

async function apiAdminCreateScheme(schemeData) {
  return apiFetch("/api/admin/schemes", {
    method: "POST",
    body: JSON.stringify(schemeData)
  });
}

async function apiAdminUpdateScheme(id, schemeData) {
  return apiFetch(`/api/admin/schemes/${id}`, {
    method: "PUT",
    body: JSON.stringify(schemeData)
  });
}

async function apiAdminDeleteScheme(id) {
  return apiFetch(`/api/admin/schemes/${id}`, { method: "DELETE" });
}

async function apiAdminGetAllUsers(page = 0, size = 20) {
  return apiFetch(`/api/admin/users?page=${page}&size=${size}`);
}

async function apiAdminGetAllApplications(page = 0, size = 20) {
  return apiFetch(`/api/admin/applications?page=${page}&size=${size}`);
}

async function apiAdminUpdateApplicationStatus(appId, status, remarks) {
  return apiFetch(`/api/admin/applications/${appId}/status`, {
    method: "PUT",
    body: JSON.stringify({ status, remarks })
  });
}


