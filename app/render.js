// Rendering for Friday Radar: deal cards and the deal detail panel.
// Prices, discounts and savings are computed from the deal data in filters.js,
// never typed in by hand, so every number on screen adds up.

import { CHECKED_ON, VERDICT_LABELS } from "./deals.js";
import { dealDiscountPct, dealSavings, formatPrice } from "./filters.js";

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function renderDealCard(deal) {
  const pct = dealDiscountPct(deal);
  const save = dealSavings(deal);
  return `<article class="card" data-deal="${deal.id}">
  <div class="card-top">
    <span class="store">${escapeHtml(deal.store)}</span>
    <span class="verdict verdict-${deal.verdict}">${VERDICT_LABELS[deal.verdict]}</span>
  </div>
  <h3 class="card-name">${escapeHtml(deal.name)}</h3>
  <p class="card-cat">${escapeHtml(deal.category)}</p>
  <div class="card-price">
    <span class="sale">${formatPrice(deal.sale)}</span>
    <span class="usual">${formatPrice(deal.usual)}</span>
    <span class="pct">−${pct}%</span>
  </div>
  <p class="card-save">You save ${formatPrice(save)}</p>
  <p class="card-evidence">${escapeHtml(deal.evidence)}</p>
  <p class="card-checked">Checked ${CHECKED_ON} · Source: <a href="${deal.sourceUrl}" target="_blank" rel="noopener">${escapeHtml(deal.source)}</a></p>
  <div class="card-actions">
    <a class="btn-store" href="${deal.url}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} →</a>
    <button class="btn-detail" type="button" data-open-deal="${deal.id}">Details</button>
  </div>
</article>`;
}

export function renderDealGrid(deals) {
  if (!deals.length) {
    return `<p class="empty">No deals match these filters. Clear the search or lower the minimum discount.</p>`;
  }
  return deals.map(renderDealCard).join("\n");
}

export function renderDealDetail(deal, allDeals) {
  const pct = dealDiscountPct(deal);
  const save = dealSavings(deal);
  const also = deal.alsoAt
    ? `<p class="detail-compare">Also at ${escapeHtml(deal.alsoAt.store)} for ${formatPrice(deal.alsoAt.price)} — ${deal.alsoAt.price > deal.sale ? "this price is " + formatPrice(deal.alsoAt.price - deal.sale) + " cheaper here" : "the same price"}. <a href="${deal.alsoAt.url}" target="_blank" rel="noopener">Check ${escapeHtml(deal.alsoAt.store)} →</a></p>`
    : `<p class="detail-compare">No other store in our check had this product cheaper.</p>`;
  const siblings = allDeals
    .filter((d) => d.category === deal.category && d.id !== deal.id)
    .slice(0, 3)
    .map((d) => `<li><a href="#deal=${d.id}">${escapeHtml(d.name)}</a> — ${formatPrice(d.sale)} at ${escapeHtml(d.store)} (−${dealDiscountPct(d)}%)</li>`)
    .join("\n");
  return `<div class="detail-head">
  <span class="store">${escapeHtml(deal.store)}</span>
  <span class="verdict verdict-${deal.verdict}">${VERDICT_LABELS[deal.verdict]}</span>
</div>
<h2>${escapeHtml(deal.name)}</h2>
<p class="detail-cat">${escapeHtml(deal.category)}</p>
<div class="detail-price">
  <span class="sale">${formatPrice(deal.sale)}</span>
  <span class="usual">${formatPrice(deal.usual)}</span>
  <span class="pct">−${pct}%</span>
</div>
<p class="detail-save">You save ${formatPrice(save)} off the usual price.</p>
<p class="detail-evidence"><strong>Is it really a deal?</strong> ${escapeHtml(deal.evidence)}</p>
${also}
<p class="detail-checked">Price checked ${CHECKED_ON}. Source: <a href="${deal.sourceUrl}" target="_blank" rel="noopener">${escapeHtml(deal.source)}</a>. Prices can change — confirm at the store before you buy.</p>
<div class="detail-actions">
  <a class="btn-store" href="${deal.url}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} →</a>
</div>
${siblings ? `<h3>More in ${escapeHtml(deal.category)}</h3><ul class="detail-more">${siblings}</ul>` : ""}`;
}
