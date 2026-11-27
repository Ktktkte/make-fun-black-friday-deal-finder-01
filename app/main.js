// Friday Radar wiring: search, category / store / discount filters, sorting,
// the "real deals only" switch, and the deal detail panel.
// State lives in the URL hash so a filtered view is a shareable link and the
// screenshots can show a filter actually working.

import { CATEGORIES, CHECKED_ON, DEALS, STORES } from "./deals.js";
import { applyFilters, averageDiscount, formatPrice, sortDeals, totalSavings } from "./filters.js";
import { renderDealDetail, renderDealGrid } from "./render.js";

const grid = document.getElementById("grid");
const countEl = document.getElementById("count");
const searchInput = document.getElementById("search");
const categoryRow = document.getElementById("categories");
const storeSelect = document.getElementById("store");
const discountSelect = document.getElementById("discount");
const sortSelect = document.getElementById("sort");
const realOnlyBox = document.getElementById("real-only");
const detailPanel = document.getElementById("detail");
const detailBody = document.getElementById("detail-body");
const detailClose = document.getElementById("detail-close");

const DEFAULT_STATE = { q: "", category: "All", store: "All", minDiscount: 0, sort: "discount", realOnly: false, deal: "" };

export function readStateFromHash(hash) {
  const state = { ...DEFAULT_STATE };
  const params = new URLSearchParams((hash || "").replace(/^#/, ""));
  if (params.get("q")) state.q = params.get("q");
  if (params.get("cat") && (params.get("cat") === "All" || CATEGORIES.includes(params.get("cat")))) state.category = params.get("cat");
  if (params.get("store") && (params.get("store") === "All" || STORES.includes(params.get("store")))) state.store = params.get("store");
  const min = Number.parseInt(params.get("min") || "0", 10);
  if ([0, 20, 30, 40, 50].includes(min)) state.minDiscount = min;
  if (["discount", "savings", "price-low", "price-high", "name"].includes(params.get("sort"))) state.sort = params.get("sort");
  if (params.get("real") === "1") state.realOnly = true;
  if (params.get("deal")) state.deal = params.get("deal");
  return state;
}

export function writeStateToHash(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.category !== "All") params.set("cat", state.category);
  if (state.store !== "All") params.set("store", state.store);
  if (state.minDiscount) params.set("min", String(state.minDiscount));
  if (state.sort !== "discount") params.set("sort", state.sort);
  if (state.realOnly) params.set("real", "1");
  if (state.deal) params.set("deal", state.deal);
  const next = params.toString();
  history.replaceState(null, "", next ? `#${next}` : location.pathname + location.search);
}

function buildCategoryChips(state) {
  const chips = ["All", ...CATEGORIES].map(
    (cat) => `<button type="button" class="chip${state.category === cat ? " active" : ""}" data-cat="${cat}">${cat}</button>`,
  );
  categoryRow.innerHTML = chips.join("\n");
  categoryRow.querySelectorAll("[data-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.category = btn.dataset.cat;
      state.deal = "";
      syncAndRender(state);
    });
  });
}

function syncControls(state) {
  searchInput.value = state.q;
  storeSelect.value = state.store;
  discountSelect.value = String(state.minDiscount);
  sortSelect.value = state.sort;
  realOnlyBox.checked = state.realOnly;
  categoryRow.querySelectorAll("[data-cat]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.cat === state.category);
  });
}

function render(state) {
  const filtered = sortDeals(applyFilters(DEALS, state), state.sort);
  grid.innerHTML = renderDealGrid(filtered);
  countEl.textContent = `${filtered.length} of ${DEALS.length} deals · ${formatPrice(totalSavings(filtered))} total savings · avg −${averageDiscount(filtered)}%`;
  const deal = state.deal ? DEALS.find((d) => d.id === state.deal) : null;
  if (deal) {
    detailBody.innerHTML = renderDealDetail(deal, DEALS);
    detailPanel.hidden = false;
  } else {
    detailPanel.hidden = true;
    detailBody.innerHTML = "";
  }
}

function syncAndRender(state) {
  writeStateToHash(state);
  syncControls(state);
  render(state);
}

function init() {
  const state = readStateFromHash(location.hash);
  buildCategoryChips(state);

  searchInput.addEventListener("input", () => {
    state.q = searchInput.value;
    state.deal = "";
    syncAndRender(state);
  });
  storeSelect.addEventListener("change", () => {
    state.store = storeSelect.value;
    state.deal = "";
    syncAndRender(state);
  });
  discountSelect.addEventListener("change", () => {
    state.minDiscount = Number.parseInt(discountSelect.value, 10);
    state.deal = "";
    syncAndRender(state);
  });
  sortSelect.addEventListener("change", () => {
    state.sort = sortSelect.value;
    syncAndRender(state);
  });
  realOnlyBox.addEventListener("change", () => {
    state.realOnly = realOnlyBox.checked;
    state.deal = "";
    syncAndRender(state);
  });
  grid.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-open-deal]");
    if (!btn) return;
    state.deal = btn.dataset.openDeal;
    syncAndRender(state);
    detailPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  detailClose.addEventListener("click", () => {
    state.deal = "";
    syncAndRender(state);
  });
  detailBody.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#deal="]');
    if (!link) return;
    event.preventDefault();
    state.deal = link.getAttribute("href").slice("#deal=".length);
    syncAndRender(state);
  });
  window.addEventListener("hashchange", () => {
    const next = readStateFromHash(location.hash);
    Object.assign(state, next);
    syncControls(state);
    render(state);
  });

  document.getElementById("checked-on").textContent = CHECKED_ON;
  syncControls(state);
  render(state);
}

init();
