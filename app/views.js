// HTML for each page, built from the deal data. Every value is escaped
// before it goes into the page. Deal cards show everything a shopper needs
// at a glance: verdict, product, store, sale price, usual price, discount,
// money saved, check time and source, one evidence sentence, and the link
// out to the store. The detail page adds the same product at other stores.

import { escape, usd, percentOff, saved, checkedAt, verdictBadge, categoryMark, VERDICT_LABEL } from './format.js';

const option = (value, label, selected) =>
  `<option value="${escape(value)}"${selected ? ' selected' : ''}>${escape(label)}</option>`;

function card(d) {
  return `<li class="deal">
  <div class="card-top">${categoryMark(d.category)}${verdictBadge(d)}</div>
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <div class="meta"><span class="store-pill">${escape(d.store)}</span> ${escape(d.category)}</div>
  <div class="price-row"><span class="price">${usd(d.price)}</span><span class="was">${usd(d.was)}</span><span class="off">−${percentOff(d)}%</span></div>
  <div class="save-line">Save ${usd(saved(d))}</div>
  <p class="evidence">${escape(d.verdict_evidence)}</p>
  <div class="checked">Checked ${checkedAt(d.checked)} · ${escape(d.source)}</div>
  <div class="actions"><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)}</a><a class="details-link" href="#/deal/${encodeURIComponent(d.id)}">Details</a></div>
</li>`;
}

function chip(kind, value, label, count, active) {
  return `<button type="button" class="chip${active ? ' active' : ''}" data-kind="${escape(kind)}" data-value="${escape(value)}">${escape(label)} <span class="chip-count">${count}</span></button>`;
}

export function dealListHtml(shown) {
  if (shown.length === 0) {
    return '<p class="empty">No deal matches those filters. Try clearing the search, widening the discount, or resetting the filters.</p>';
  }
  return `<ul class="deals">${shown.map(card).join('')}</ul>`;
}

export function listPage(all, shown, state, stores, categories, totals) {
  const lows = all.filter((d) => d.verdict === 'new-low').length;
  const categoryCounts = categories.map((c) => [c, all.filter((d) => d.category === c).length]);
  const storeCounts = stores.map((s) => [s, all.filter((d) => d.store === s).length]);
  const controls = `<form class="controls" onsubmit="return false">
  <label class="search-label">Search <input type="search" name="q" value="${escape(state.query)}" placeholder="Product, store or category"></label>
  <div class="chip-group" role="group" aria-label="Category">
    <span class="chip-group-label">Category</span>
    <button type="button" class="chip${state.category === '' ? ' active' : ''}" data-kind="category" data-value="">All <span class="chip-count">${all.length}</span></button>
    ${categoryCounts.map(([c, n]) => chip('category', c, c, n, state.category === c)).join('')}
  </div>
  <div class="chip-group" role="group" aria-label="Store">
    <span class="chip-group-label">Store</span>
    <button type="button" class="chip${state.store === '' ? ' active' : ''}" data-kind="store" data-value="">All <span class="chip-count">${all.length}</span></button>
    ${storeCounts.map(([s, n]) => chip('store', s, s, n, state.store === s)).join('')}
  </div>
  <div class="select-row">
    <label>Min. discount <select name="minOff">${[['', 'Any'], ['20', '20%+'], ['30', '30%+'], ['40', '40%+'], ['50', '50%+'], ['60', '60%+']].map(([v, l]) => option(v, l, state.minOff === v)).join('')}</select></label>
    <label>Deal signal <select name="verdict">${option('', 'Any signal', state.verdict === '')}${Object.entries(VERDICT_LABEL).map(([v, l]) => option(v, l, state.verdict === v)).join('')}</select></label>
    <label>Sort <select name="sort">${option('verdict', 'Best verdict first', state.sort === 'verdict')}${option('off', 'Biggest discount', state.sort === 'off')}${option('low', 'Lowest price', state.sort === 'low')}${option('high', 'Highest price', state.sort === 'high')}</select></label>
    <button type="button" class="reset-btn">Reset filters</button>
  </div>
  <span class="count">Showing ${shown.length} of ${all.length} deals</span>
</form>`;
  const body = dealListHtml(shown);
  return `<section class="intro">
  <h1>Black Friday deals, checked today</h1>
  <p>${all.length} verified deals from ${stores.length} stores, every price read on
  <strong>28 November 2026</strong>. A <strong>True low</strong> is the lowest price seen;
  a <strong>Strong price</strong> is near the lowest; a <strong>Routine sale</strong> is
  an ordinary discount, labelled as such.</p>
  <ul class="stats">
    <li><b>${all.length}</b> deals</li>
    <li><b>${stores.length}</b> stores</li>
    <li><b>${lows}</b> true lows</li>
    <li><b>${usd(totals.saved)}</b> total savings</li>
    <li><b>${totals.deepest}%</b> deepest cut</li>
    <li><b>28 Nov</b> checked</li>
  </ul>
</section>
${controls}
${body}`;
}

export function dealPage(d, sameProduct) {
  const others = sameProduct.filter((o) => o.id !== d.id);
  const rows = [d, ...others]
    .slice()
    .sort((a, b) => a.price - b.price)
    .map(
      (o) => `<tr${o.id === d.id ? ' class="this-row"' : ''}><td>${escape(o.store)}</td><td class="num">${usd(o.price)}</td><td class="num">${usd(o.was)}</td><td class="num">−${percentOff(o)}%</td><td class="num">${usd(saved(o))}</td><td><a href="${escape(o.url)}" target="_blank" rel="noopener">View</a></td></tr>`,
    )
    .join('');
  const compare = others.length === 0 ? '' : `<section class="compare">
  <h2>Same product at other stores</h2>
  <table class="compare-table">
    <thead><tr><th>Store</th><th>Sale price</th><th>Usual price</th><th>Discount</th><th>You save</th><th></th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <p class="compare-note">The cheapest row is highlighted by price alone — check the store link for the live price before you buy.</p>
</section>`;
  return `<article class="detail">
  <p><a class="back" href="#/">&larr; All deals</a></p>
  <h1>${escape(d.title)}</h1>
  <p class="store-line"><span class="store-pill">${escape(d.store)}</span> ${escape(d.category)}</p>
  ${verdictBadge(d)}
  <div class="detail-card">
    <dl>
      <dt>Sale price</dt><dd><strong>${usd(d.price)}</strong> (usually ${usd(d.was)} — ${percentOff(d)}% off, save ${usd(saved(d))})</dd>
      <dt>Store</dt><dd>${escape(d.store)}</dd>
      <dt>Category</dt><dd>${escape(d.category)}</dd>
      <dt>Checked</dt><dd>${checkedAt(d.checked)}</dd>
      <dt>Price read in</dt><dd>${escape(d.source)}</dd>
      <dt>Verdict</dt><dd>${escape(d.verdict_evidence)}</dd>
    </dl>
    <p class="verdict-note">${d.verdict === 'new-low' ? 'This is the lowest price we have seen for this product — a genuine Black Friday low, not a marked-up-then-cut price.' : d.verdict === 'strong' ? 'A genuinely good price, close to the lowest seen for this product.' : 'An ordinary sale price. Worth it if you need the item, but not a standout bargain.'}</p>
    <p><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)}</a></p>
  </div>
  ${compare}
</article>`;
}

export function howPage() {
  return `<article class="how">
  <p><a class="back" href="#/">&larr; All deals</a></p>
  <h1>How we check a deal</h1>
  <p>Every deal on this site was found and checked by an agent on 28 November 2026,
  the Saturday after Black Friday. Nothing here is copied from another deal site's list.</p>
  <ol>
    <li><strong>Find.</strong> The agent reads Black Friday coverage and store pages for
    products with a real sale price and a usual price.</li>
    <li><strong>Check.</strong> Each price is read at the store named, or in a deals source
    that names the store and both prices. The time of the check is recorded on the deal.
    A deal whose price could not be confirmed on 28 November was left out.</li>
    <li><strong>Verdict.</strong> The discount is computed from the two prices. A deal is
    marked a <strong>True low</strong> only when the source shows it as the lowest price
    seen; <strong>Strong price</strong> when it is near the lowest; <strong>Routine
    sale</strong> when the cut is small or ordinary. A was-price that looks inflated, or
    a product with no price history to check against, would be labelled
    <strong>Inflated was-price</strong> or <strong>No price history</strong> — none of
    the deals on this page needed those labels, and the weak deals that are here say so.</li>
    <li><strong>Link.</strong> Every deal links out to the product at its store, so a
    shopper can verify the price before buying.</li>
  </ol>
  <p>Prices move during Black Friday. A deal that was live at check time may sell out or
  change price — the check time on each card tells you how fresh it is.</p>
</article>`;
}

export function notFound() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
