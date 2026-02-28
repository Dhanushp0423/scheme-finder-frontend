

// ── NAV ──────────────────────────────────────────────────────
function updateNavForLoginState() {
  const token = localStorage.getItem(CONFIG.TOKEN_KEY);
  const user  = JSON.parse(localStorage.getItem(CONFIG.USER_KEY) || "null");
  const actions = document.getElementById("navActions");
  if (!actions) return;

  const inPages   = window.location.pathname.includes("/pages/");
  const profilePath = inPages ? "profile.html" : "pages/profile.html";

  if (token && user) {
    const initial   = (user.fullName || user.email || "U")[0].toUpperCase();
    const firstName = user.fullName?.split(" ")[0] || "Profile";
    actions.innerHTML = `
      <a href="${profilePath}"
         style="display:flex;align-items:center;gap:.5rem;font-size:.88rem;font-weight:600;
                color:var(--blue-700);text-decoration:none;padding:.45rem .9rem;
                background:var(--blue-50);border-radius:8px;border:1.5px solid var(--blue-200)">
        <span style="width:26px;height:26px;border-radius:50%;background:var(--blue-600);color:white;
                     display:flex;align-items:center;justify-content:center;font-size:.75rem;font-weight:700">
          ${initial}
        </span>
        ${firstName}
      </a>
      <button class="btn-login" onclick="handleSignOut()">Sign Out</button>`;
  } else {
    actions.innerHTML = `
      <button class="btn-login"    onclick="openModal('loginModal')">Sign In</button>
      <button class="btn-register" onclick="openModal('registerModal')">Register</button>`;
  }
}

function toggleMenu() {
  const m = document.getElementById("mobileMenu");
  if (m) m.style.display = m.style.display === "flex" ? "none" : "flex";
}

// ── MODALS ────────────────────────────────────────────────────
function openModal(id) {
  const el = document.getElementById(id);
  if (el) { el.style.display = "flex"; document.body.style.overflow = "hidden"; }
}
function closeModal(id) {
  const el = document.getElementById(id);
  if (el) { el.style.display = "none"; document.body.style.overflow = ""; }
}
function switchModal(from, to) { closeModal(from); openModal(to); }

document.addEventListener("click", e => {
  if (e.target.classList.contains("modal-overlay")) closeModal(e.target.id);
});

// ── TOAST ─────────────────────────────────────────────────────
function showToast(msg, duration = 3000) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), duration);
}

// ── AUTH ──────────────────────────────────────────────────────
async function handleLogin(e) {
  e.preventDefault();
  const email    = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;
  const errEl    = document.getElementById("loginError");
  if (errEl) errEl.textContent = "";

  const res = await apiLogin(email, password);
  if (res.ok) {
    const d     = res.data.data || res.data;
    const token = d.accessToken || d.access_token;
    const user  = d.user || { email, fullName: d.fullName };
    localStorage.setItem(CONFIG.TOKEN_KEY, token);
    if (d.refreshToken) localStorage.setItem(CONFIG.REFRESH_TOKEN_KEY, d.refreshToken);
    localStorage.setItem(CONFIG.USER_KEY, JSON.stringify(user));
    closeModal("loginModal");
    showToast("✅ Welcome back, " + (user.fullName?.split(" ")[0] || "there") + "!");
    updateNavForLoginState();
    if (typeof loadStats === "function") loadStats();
  } else {
    if (errEl) errEl.textContent = res.data?.message || "Invalid email or password.";
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const name     = document.getElementById("regName").value;
  const email    = document.getElementById("regEmail").value;
  const password = document.getElementById("regPassword").value;
  const errEl    = document.getElementById("registerError");
  const okEl     = document.getElementById("registerSuccess");
  if (errEl) errEl.textContent = "";
  if (okEl)  okEl.textContent  = "";

  const res = await apiRegister(name, email, password);
  if (res.ok) {
    if (okEl) okEl.textContent = "✅ Account created! Please sign in.";
    setTimeout(() => switchModal("registerModal", "loginModal"), 1500);
  } else {
    if (errEl) errEl.textContent = res.data?.message || "Registration failed. Try again.";
  }
}

function handleSignOut() {
  localStorage.removeItem(CONFIG.TOKEN_KEY);
  localStorage.removeItem(CONFIG.REFRESH_TOKEN_KEY);
  localStorage.removeItem(CONFIG.USER_KEY);
  showToast("👋 Signed out successfully");
  setTimeout(() => { window.location.href = CONFIG.HOME_URL || "../index.html"; }, 800);
}

// ── API STATUS ────────────────────────────────────────────────
async function checkApiStatus() {
  const el = document.getElementById("apiStatus");
  if (!el) return;
  const res = await apiFetch("/actuator/health");
  el.textContent = res.ok ? "🟢 Online" : "🔴 Offline";
  el.style.color  = res.ok ? "#16a34a"  : "#dc2626";
}

// ── HOMEPAGE CATEGORIES GRID ──────────────────────────────────
async function loadCategories() {
  const grid = document.getElementById("categoriesGrid");
  if (!grid) return;

  const res = await apiGetCategories();
  if (!res.ok) { grid.innerHTML = `<p style="color:var(--gray-500)">Could not load categories.</p>`; return; }

  const cats = Array.isArray(res.data) ? res.data
             : Array.isArray(res.data.data) ? res.data.data : [];

  const COLORS = ["#dbeafe","#dcfce7","#fef9c3","#fce7f3","#e0e7ff","#ffedd5",
                  "#d1fae5","#fef3c7","#ede9fe","#fee2e2","#cffafe","#ecfdf5",
                  "#fef9c3","#f0fdf4","#ffe4e6","#e0f2fe"];

  grid.innerHTML = cats.map((cat, i) => {
    const icon  = CATEGORY_ICONS[cat.name] || CATEGORY_ICONS["Default"];
    const bg    = COLORS[i % COLORS.length];
    const count = cat.schemeCount ?? cat.scheme_count ?? 0;
    return `
      <a href="pages/schemes.html?category=${encodeURIComponent(cat.name)}"
         class="cat-card" style="text-decoration:none">
        <div class="cat-icon-wrap" style="background:${bg}">${icon}</div>
        <div class="cat-name">${cat.name}</div>
        <div class="cat-count">${count} schemes</div>
      </a>`;
  }).join("");

  updateFloatCounts(cats);
}

// FIX: partial match because DB uses "Education & Learning" not "Education"
function updateFloatCounts(cats) {
  const eduEl    = document.getElementById("eduCount");
  const healthEl = document.getElementById("healthCount");
  const agriEl   = document.getElementById("agriCount");
  cats.forEach(c => {
    const name  = (c.name || "").toLowerCase();
    const count = (c.schemeCount ?? c.scheme_count ?? 0) + " schemes";
    if (eduEl    && name.includes("education")) eduEl.textContent    = count;
    if (healthEl && name.includes("health"))    healthEl.textContent = count;
    if (agriEl   && name.includes("agricult")) agriEl.textContent   = count;
  });
}

// ── HOMEPAGE FEATURED SCHEMES ─────────────────────────────────
async function loadFeaturedSchemes() {
  const grid = document.getElementById("schemesGrid");
  if (!grid) return;

  const res = await apiGetSchemes({ page: 0, size: 6 });
  if (!res.ok) { grid.innerHTML = `<p style="color:var(--gray-500);grid-column:1/-1">Could not load schemes.</p>`; return; }

  const schemes = res.data.content || res.data.data?.content || (Array.isArray(res.data) ? res.data : []);
  if (!schemes.length) { grid.innerHTML = `<p style="color:var(--gray-500);grid-column:1/-1">No schemes found.</p>`; return; }

  grid.innerHTML = schemes.map(s => {
    const cat  = typeof s.category === "string" ? s.category : (s.category?.name || "General");
    const icon = CATEGORY_ICONS[cat] || CATEGORY_ICONS["Default"];
    const desc = (s.shortDescription || s.description || "").slice(0, 80);
    return `
      <a href="pages/scheme-detail.html?id=${s.id}" class="scheme-card" style="text-decoration:none">
        <div class="scheme-card-header">
          <div class="scheme-icon">${icon}</div>
          <div class="scheme-category-badge">${cat}</div>
        </div>
        <div class="scheme-card-body">
          <h3 class="scheme-title">${s.title || s.name}</h3>
          <p class="scheme-desc">${desc}${desc.length >= 80 ? "..." : ""}</p>
        </div>
        <div class="scheme-card-footer">
          <span class="scheme-level">${s.schemeLevel || "Central"}</span>
          <span class="scheme-views">👁 ${s.viewCount || 0}</span>
        </div>
      </a>`;
  }).join("");
}

// ── STATS ─────────────────────────────────────────────────────
async function loadStats() {
  const res = await apiGetSchemes({ page: 0, size: 1 });
  if (res.ok) {
    const total = res.data.totalElements ?? res.data.data?.totalElements;
    if (total) animateCount("totalSchemes", total);
  }
  const catRes = await apiGetCategories();
  if (catRes.ok) {
    const cats = Array.isArray(catRes.data) ? catRes.data
               : Array.isArray(catRes.data.data) ? catRes.data.data : [];
    animateCount("totalCategories", cats.length);
    updateFloatCounts(cats);
  }
}

function animateCount(id, target) {
  const el = document.getElementById(id);
  if (!el) return;
  let current = 0;
  const step = Math.max(1, Math.floor(target / 40));
  const timer = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = current + (target > 100 ? "+" : "");
    if (current >= target) clearInterval(timer);
  }, 30);
}

function searchSchemes() {
  const q = document.getElementById("searchInput")?.value?.trim();
  if (q) window.location.href = `pages/schemes.html?q=${encodeURIComponent(q)}`;
}

// ── INIT ──────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  const si = document.getElementById("searchInput");
  if (si) si.addEventListener("keydown", e => { if (e.key === "Enter") searchSchemes(); });
  updateNavForLoginState();
  checkApiStatus();
  loadCategories();
  loadFeaturedSchemes();
  loadStats();
});


