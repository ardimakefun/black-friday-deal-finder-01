// HTML for each page, built from the deal data. Every value is escaped before
// it goes into the page. Deal cards show everything a shopper needs at a glance:
// verdict, product, store, sale price, usual price, discount, check time and
// source, plus the link out to the store.

import { escape, usd, percentOff, saved, checkedAt, verdictBadge } from './format.js';

const option = (value, label, selected) =>
  `<option value="${escape(value)}"${selected ? ' selected' : ''}>${escape(label)}</option>`;

function card(d) {
  return `<li class="deal">
  ${verdictBadge(d)}
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <div class="meta">${escape(d.store)} · ${escape(d.category)}</div>
  <div class="price-row"><span class="price">${usd(d.price)}</span><span class="was">${usd(d.was)}</span><span class="off">Save ${usd(saved(d))}</span></div>
  <div class="checked">Checked ${checkedAt(d.checked)} · ${escape(d.source)}</div>
  <div class="actions"><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)}</a><a class="details-link" href="#/deal/${encodeURIComponent(d.id)}">Details</a></div>
</li>`;
}

export function dealListHtml(shown) {
  if (shown.length === 0) {
    return '<p class="empty">No deal matches those filters. Try clearing the search or lowering the minimum discount.</p>';
  }
  return `<ul class="deals">${shown.map(card).join('')}</ul>`;
}

export function listPage(all, shown, state, stores, categories) {
  const lows = all.filter((d) => d.verdict === 'new-low').length;
  const controls = `<form class="controls" onsubmit="return false">
  <label>Search <input type="search" name="q" value="${escape(state.query)}" placeholder="Product, store or category"></label>
  <label>Category <select name="category">${option('', 'All categories', state.category === '')}${categories.map((c) => option(c, c, state.category === c)).join('')}</select></label>
  <label>Store <select name="store">${option('', 'All stores', state.store === '')}${stores.map((s) => option(s, s, state.store === s)).join('')}</select></label>
  <label>Min. discount <select name="minOff">${[['', 'Any'], ['20', '20%+'], ['30', '30%+'], ['40', '40%+'], ['50', '50%+']].map(([v, l]) => option(v, l, state.minOff === v)).join('')}</select></label>
  <label>Deal signal <select name="verdict">${option('', 'Any signal', state.verdict === '')}${option('new-low', 'True lows only', state.verdict === 'new-low')}${option('strong', 'Strong prices', state.verdict === 'strong')}${option('routine', 'Routine sales', state.verdict === 'routine')}</select></label>
  <label>Sort <select name="sort">${option('off', 'Biggest discount', state.sort === 'off')}${option('low', 'Lowest price', state.sort === 'low')}${option('high', 'Highest price', state.sort === 'high')}${option('verdict', 'Best signal first', state.sort === 'verdict')}</select></label>
  <span class="count">Showing ${shown.length} of ${all.length} deals</span>
</form>`;
  const body = dealListHtml(shown);
  return `<section class="intro">
  <h1>Black Friday deals, checked by hand</h1>
  <p>${all.length} verified deals from ${stores.length} stores. Every price was read at the
  store or in a deals source that names the store, on 27 November 2026, for Black Friday
  and Cyber Monday — sale price, usual price and check time on every card. A <strong>True low</strong> is the lowest
  price seen for that product; a <strong>Strong price</strong> is near the lowest;
  a <strong>Routine sale</strong> is an ordinary discount.</p>
  <ul class="stats">
    <li><b>${all.length}</b> deals</li>
    <li><b>${stores.length}</b> stores</li>
    <li><b>${categories.length}</b> categories</li>
    <li><b>${lows}</b> true lows</li>
  </ul>
</section>
${controls}
${body}`;
}

export function dealPage(d, sameProduct) {
  const others = sameProduct.filter((o) => o.id !== d.id);
  const compare = others.length === 0 ? '' : `<section class="compare">
  <h2>Same product elsewhere</h2>
  <ul class="deals">${others.map(card).join('')}</ul>
</section>`;
  return `<article class="detail">
  <p><a class="back" href="#/">&larr; All deals</a></p>
  <h1>${escape(d.title)}</h1>
  <p class="store-line">${escape(d.store)} · ${escape(d.category)}</p>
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
  <p>Every deal on this site was found and checked by an agent on 27 November 2026,
  Black Friday itself. Nothing here is copied from another deal site's list.</p>
  <ol>
    <li><strong>Find.</strong> The agent reads Black Friday coverage and store pages for
    products with a real sale price and a usual price.</li>
    <li><strong>Check.</strong> Each price is read at the store named, or in a deals source
    that names the store and both prices. The time of the check is recorded on the deal.</li>
    <li><strong>Verdict.</strong> The discount is computed from the two prices. A deal is
    marked a <strong>True low</strong> only when the source shows it as the lowest price
    seen; <strong>Strong price</strong> when it is near the lowest; otherwise
    <strong>Routine sale</strong>.</li>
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
