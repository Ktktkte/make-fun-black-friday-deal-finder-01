// Filtering and sorting for Friday Radar.
// All numbers come from the deal data itself: the discount percentage is
// always computed from sale and usual price, so it always adds up.

export function dealDiscountPct(deal) {
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

export function dealSavings(deal) {
  return Math.round((deal.usual - deal.sale) * 100) / 100;
}

export function formatPrice(amount) {
  return "$" + amount.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

// state: { q, category, store, minDiscount, sort, realOnly }
// q matches product name, store and category, case-insensitive.
export function applyFilters(deals, state) {
  const q = (state.q || "").trim().toLowerCase();
  return deals.filter((deal) => {
    if (q && !(`${deal.name} ${deal.store} ${deal.category}`.toLowerCase().includes(q))) return false;
    if (state.category && state.category !== "All" && deal.category !== state.category) return false;
    if (state.store && state.store !== "All" && deal.store !== state.store) return false;
    if (state.minDiscount && dealDiscountPct(deal) < state.minDiscount) return false;
    if (state.realOnly && deal.verdict !== "new-low" && deal.verdict !== "strong") return false;
    return true;
  });
}

// sort keys: discount (biggest % first), savings (biggest $ first),
// price-low, price-high, name.
export function sortDeals(deals, sortKey) {
  const list = deals.slice();
  if (sortKey === "savings") return list.sort((a, b) => dealSavings(b) - dealSavings(a));
  if (sortKey === "price-low") return list.sort((a, b) => a.sale - b.sale);
  if (sortKey === "price-high") return list.sort((a, b) => b.sale - a.sale);
  if (sortKey === "name") return list.sort((a, b) => a.name.localeCompare(b.name));
  return list.sort((a, b) => dealDiscountPct(b) - dealDiscountPct(a) || dealSavings(b) - dealSavings(a));
}

export function totalSavings(deals) {
  return deals.reduce((sum, deal) => sum + dealSavings(deal), 0);
}

export function averageDiscount(deals) {
  if (!deals.length) return 0;
  return Math.round(deals.reduce((sum, deal) => sum + dealDiscountPct(deal), 0) / deals.length);
}
