// Small formatting helpers for the Friday Find pages. All numbers on the
// site come from the deal data, so a discount shown anywhere is computed
// here from the two prices and can never disagree with them.

export function escape(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function usd(value) {
  return '$' + Number(value).toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

export function percentOff(deal) {
  return Math.round(((deal.was - deal.price) / deal.was) * 100);
}

export function saved(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

// "28 Nov 2026, 09:30 UTC" from an ISO timestamp.
export function checkedAt(iso) {
  const d = new Date(iso);
  const day = d.getUTCDate();
  const month = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()];
  const year = d.getUTCFullYear();
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  return `${day} ${month} ${year}, ${hh}:${mm} UTC`;
}

export const VERDICT_LABEL = {
  'new-low': 'True low',
  strong: 'Strong price',
  routine: 'Routine sale',
  inflated: 'Inflated was-price',
  'no-history': 'No price history',
};

export function verdictBadge(deal) {
  const label = VERDICT_LABEL[deal.verdict] ?? deal.verdict;
  return `<span class="badge badge-${deal.verdict}">${escape(label)} · ${percentOff(deal)}% off</span>`;
}

// One-letter category mark, drawn as a gradient tile — no product photos,
// so nothing on the page can ever look like a broken image.
export function categoryMark(category) {
  const letter = (category || '?').trim().charAt(0).toUpperCase();
  return `<span class="mark" aria-hidden="true">${escape(letter)}</span>`;
}
