

const LIMIT = 12;
let currentPage = 1;
let totalPages  = 1;
let totalCount  = 0;

document.addEventListener("DOMContentLoaded", async () => {
  updateNavForLoginState();

  const params = new URLSearchParams(window.location.search);
  const preQ   = params.get("q")        || "";
  const preCat = params.get("category") || "";

  if (preQ) {
    const box = document.getElementById("filterSearch");
    if (box) box.value = preQ;
  }

  await populateCategoryFilter(preCat);
  await loadSchemes(1);
});

// ── POPULATE CATEGORY CHECKBOXES FROM API ─────────────────────
// FIX: was reading res.data.categories (always undefined)
//      API returns plain array at res.data or res.data.data
async function populateCategoryFilter(preselect) {
  const container = document.getElementById("categoryFilters");
  if (!container) return;

  const res = await apiGetCategories();
  if (!res.ok) {
    container.innerHTML = "<p style='font-size:.8rem;color:#dc2626'>Failed to load</p>";
    return;
  }

  const cats = Array.isArray(res.data)      ? res.data
             : Array.isArray(res.data.data) ? res.data.data
             : [];

  if (!cats.length) {
    container.innerHTML = "<p style='font-size:.8rem;color:var(--gray-400)'>No categories found</p>";
    return;
  }

  container.innerHTML = cats.map(c => {
    const name    = typeof c === "string" ? c : (c.name || "");
    const count   = c.schemeCount ?? c.scheme_count ?? "";
    const checked = name === preselect ? "checked" : "";
    return `
      <label class="filter-option">
        <input type="checkbox" value="${name}" ${checked} onchange="applyFilters()" />
        <span>${name}${count ? ` (${count})` : ""}</span>
      </label>`;
  }).join("");
}

// ── LOAD SCHEMES ──────────────────────────────────────────────
async function loadSchemes(page = 1) {
  const listEl   = document.getElementById("schemesList");
  const resultEl = document.getElementById("resultInfo");
  const countEl  = document.getElementById("schemeCount");

  if (page === 1) listEl.innerHTML = '<div class="scheme-skeleton"></div>'.repeat(4);

  const q    = document.getElementById("filterSearch")?.value?.trim() || "";
  const state = document.getElementById("stateFilter")?.value || "";
  const sort  = document.getElementById("sortBy")?.value || "";
  const selectedCats = [...document.querySelectorAll("#categoryFilters input:checked")]
                         .map(i => i.value);

  let res;
  if (q) {
    res = await apiFetch(`/api/schemes/search?keyword=${encodeURIComponent(q)}&page=${page-1}&size=${LIMIT}`);
  } else if (selectedCats.length >= 1) {
    const catParam = encodeURIComponent(selectedCats[0]);
    res = await apiFetch(`/api/schemes?category=${catParam}&page=${page-1}&size=${LIMIT}${state ? "&state="+encodeURIComponent(state) : ""}`);
  } else {
    res = await apiGetSchemes({ page: page-1, size: LIMIT, ...(state && { state }) });
  }

  if (!res.ok) {
    listEl.innerHTML = `<p class="error-msg">⚠️ Cannot reach backend at ${CONFIG.API_BASE_URL}. Is it running?</p>`;
    return;
  }

  // Unwrap Spring Boot PagedResponse
  const pageData = res.data.data || res.data;
  const schemes  = pageData.content
                || pageData.schemes
                || pageData.items
                || (Array.isArray(pageData) ? pageData : []);

  totalCount  = pageData.totalElements ?? pageData.total ?? schemes.length;
  totalPages  = pageData.totalPages    ?? Math.ceil(totalCount / LIMIT);
  currentPage = page;

  if (resultEl) resultEl.textContent = `Showing ${Math.min(page * LIMIT, totalCount)} of ${totalCount} schemes`;
  if (countEl)  countEl.textContent  = totalCount;

  if (!schemes.length && page === 1) {
    listEl.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:3rem;color:var(--gray-500)">
        <div style="font-size:3rem;margin-bottom:1rem">🔍</div>
        <h3 style="font-size:1.1rem;margin-bottom:.5rem">No schemes found</h3>
        <p style="font-size:.88rem">Try adjusting your filters or search terms</p>
        <button onclick="clearFilters()"
          style="margin-top:1rem;padding:.6rem 1.2rem;background:var(--blue-600);color:white;
                 border:none;border-radius:8px;cursor:pointer;font-size:.9rem;font-weight:600">
          Clear Filters
        </button>
      </div>`;
    renderPagination();
    return;
  }

  if (page === 1) listEl.innerHTML = "";

  schemes.forEach(s => {
    // FIX: s.category can be an object {id,name} — causes [object Object] badge
    const cat  = typeof s.category === "string" ? s.category : (s.category?.name || "General");
    const icon = CATEGORY_ICONS[cat] || CATEGORY_ICONS["Default"];
    const desc = (s.shortDescription || s.description || "").slice(0, 110);

    const card = document.createElement("a");
    card.href      = `scheme-detail.html?id=${s.id}`;
    card.className = "scheme-card";
    card.innerHTML = `
      <div class="scheme-card-header">
        <span class="scheme-icon">${icon}</span>
        <span class="scheme-category">${cat}</span>
      </div>
      <h3 class="scheme-name">${s.name || s.title || "Untitled"}</h3>
      <p class="scheme-desc">${desc}${desc.length >= 110 ? "..." : ""}</p>
      <div class="scheme-meta">
        ${s.ministryName || s.ministry
          ? `<span class="scheme-tag">🏛️ ${s.ministryName || s.ministry}</span>` : ""}
        ${s.stateName || s.state
          ? `<span class="scheme-tag">📍 ${s.stateName || s.state}</span>` : ""}
      </div>
      <div class="scheme-card-footer"><span class="view-details">View Details →</span></div>`;
    listEl.appendChild(card);
  });

  renderPagination();
}

// ── LOAD MORE PAGINATION ──────────────────────────────────────
function renderPagination() {
  const el = document.getElementById("pagination");
  if (!el) return;

  if (currentPage >= totalPages) {
    el.innerHTML = totalCount > LIMIT
      ? `<p style="text-align:center;color:var(--gray-400);font-size:.85rem;padding:1rem">
           ✅ All ${totalCount} schemes loaded
         </p>` : "";
    return;
  }

  const remaining = totalCount - currentPage * LIMIT;
  const pct = Math.round((currentPage / totalPages) * 100);

  el.innerHTML = `
    <div style="text-align:center;margin-top:1.5rem">
      <button id="loadMoreBtn" onclick="loadMoreSchemes()"
        style="padding:.85rem 2rem;background:var(--blue-600);color:white;border:none;
               border-radius:10px;font-size:.9rem;font-weight:600;cursor:pointer;font-family:inherit">
        Load More Schemes (${remaining} remaining)
      </button>
      <div style="margin-top:.75rem;height:4px;background:#e5e7eb;border-radius:2px;
                  max-width:300px;margin-inline:auto">
        <div style="height:100%;background:var(--blue-400);border-radius:2px;
                    width:${pct}%;transition:width .3s"></div>
      </div>
      <p style="font-size:.75rem;color:var(--gray-400);margin-top:.4rem">
        ${currentPage * LIMIT} of ${totalCount} loaded
      </p>
    </div>`;
}

function loadMoreSchemes() {
  const btn = document.getElementById("loadMoreBtn");
  if (btn) { btn.textContent = "⏳ Loading..."; btn.disabled = true; }
  loadSchemes(currentPage + 1);
}

function applyFilters() { loadSchemes(1); }

function clearFilters() {
  const box  = document.getElementById("filterSearch");
  const stat = document.getElementById("stateFilter");
  if (box)  box.value  = "";
  if (stat) stat.value = "";
  document.querySelectorAll("#categoryFilters input").forEach(i => i.checked = false);
  loadSchemes(1);
}


