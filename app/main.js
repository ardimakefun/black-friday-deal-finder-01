// Friday Find router: list with search, category and store chips, discount
// and verdict filters, sorting, one page per deal with a cross-store
// comparison table, and a "how we check" page — all on hash routes, all
// from the local deal data. Filter state lives in the hash query string, so
// a filtered view is a shareable link.
//
//   #/                        the list
//   #/?q=tv&store=Amazon     the list, pre-filtered
//   #/deal/<id>              one deal, with the same product at other stores
//   #/how                    how a deal is checked
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from './data.js';
import { percentOff, saved } from './format.js';
import { dealListHtml, listPage, dealPage, howPage, notFound } from './views.js';

const app = document.getElementById('app');
const VERDICT_RANK = { 'new-low': 0, strong: 1, routine: 2, inflated: 3, 'no-history': 3 };

const stores = [...new Set(deals.map((d) => d.store))].sort();
const categories = [...new Set(deals.map((d) => d.category))].sort();

export function totals(all) {
  const savedTotal = all.reduce((sum, d) => sum + saved(d), 0);
  const deepest = all.reduce((max, d) => Math.max(max, percentOff(d)), 0);
  return { saved: Math.round(savedTotal * 100) / 100, deepest };
}

function readState() {
  const hash = location.hash.replace(/^#\/?/, '');
  const [path, query] = hash.split('?');
  const params = new URLSearchParams(query ?? '');
  return {
    path: path ?? '',
    query: params.get('q') ?? '',
    category: params.get('category') ?? '',
    store: params.get('store') ?? '',
    minOff: params.get('minOff') ?? '',
    verdict: params.get('verdict') ?? '',
    sort: params.get('sort') ?? 'verdict',
  };
}

function stateQuery(state) {
  const params = new URLSearchParams();
  if (state.query) params.set('q', state.query);
  if (state.category) params.set('category', state.category);
  if (state.store) params.set('store', state.store);
  if (state.minOff) params.set('minOff', state.minOff);
  if (state.verdict) params.set('verdict', state.verdict);
  if (state.sort && state.sort !== 'verdict') params.set('sort', state.sort);
  const q = params.toString();
  return q ? `#/?${q}` : '#/';
}

function applyFilters(state) {
  const q = state.query.trim().toLowerCase();
  const min = state.minOff === '' ? 0 : Number(state.minOff);
  const shown = deals.filter((d) => {
    if (q !== '' && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (state.category !== '' && d.category !== state.category) return false;
    if (state.store !== '' && d.store !== state.store) return false;
    if (percentOff(d) < min) return false;
    if (state.verdict !== '' && d.verdict !== state.verdict) return false;
    return true;
  });
  const byOff = (a, b) => percentOff(b) - percentOff(a) || a.price - b.price;
  const byVerdict = (a, b) =>
    (VERDICT_RANK[a.verdict] ?? 9) - (VERDICT_RANK[b.verdict] ?? 9) || byOff(a, b);
  if (state.sort === 'low') shown.sort((a, b) => a.price - b.price);
  else if (state.sort === 'high') shown.sort((a, b) => b.price - a.price);
  else if (state.sort === 'off') shown.sort(byOff);
  else shown.sort(byVerdict);
  return shown;
}

function bindControls() {
  const form = app.querySelector('form.controls');
  if (!form) return;
  form.addEventListener('input', syncFromForm);
  form.addEventListener('change', syncFromForm);
  form.querySelectorAll('.chip').forEach((chipEl) => {
    chipEl.addEventListener('click', () => {
      const next = currentState();
      if (chipEl.dataset.kind === 'category') next.category = chipEl.dataset.value;
      if (chipEl.dataset.kind === 'store') next.store = chipEl.dataset.value;
      history.replaceState(null, '', stateQuery(next));
      render();
    });
  });
  const reset = form.querySelector('.reset-btn');
  if (reset) {
    reset.addEventListener('click', () => {
      history.replaceState(null, '', '#/');
      render();
    });
  }
}

function currentState() {
  const form = app.querySelector('form.controls');
  const data = new FormData(form);
  return {
    path: '',
    query: String(data.get('q') ?? ''),
    category: String(data.get('category') ?? ''),
    store: String(data.get('store') ?? ''),
    minOff: String(data.get('minOff') ?? ''),
    verdict: String(data.get('verdict') ?? ''),
    sort: String(data.get('sort') ?? 'verdict'),
  };
}

function syncFromForm() {
  const next = currentState();
  history.replaceState(null, '', stateQuery(next));
  const shown = applyFilters(next);
  const count = app.querySelector('.count');
  if (count) count.textContent = `Showing ${shown.length} of ${deals.length} deals`;
  const old = app.querySelector('.deals, .empty');
  if (old) old.outerHTML = dealListHtml(shown);
}

function render() {
  window.__shotReady = false;
  const state = readState();
  const dealMatch = state.path.match(/^deal\/([^/?]+)/);
  if (state.path === 'how') {
    document.title = 'How we check a deal | Friday Find';
    app.innerHTML = howPage();
  } else if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    if (!found) {
      document.title = 'Not found | Friday Find';
      app.innerHTML = notFound();
    } else {
      document.title = `${found.title} | Friday Find`;
      const same = (found.sameAs ?? []).map((id) => deals.find((d) => d.id === id)).filter(Boolean);
      app.innerHTML = dealPage(found, [found, ...same]);
    }
  } else {
    document.title = 'Friday Find — Real Black Friday Deals, Checked 28 Nov 2026';
    app.innerHTML = listPage(deals, applyFilters(state), state, stores, categories, totals(deals));
    bindControls();
  }
  window.__shotReady = true;
}

window.addEventListener('hashchange', () => {
  render();
  window.scrollTo(0, 0);
});
render();
