// Small formatting helpers shared by the views. No network, no dependencies.

export const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const usd = (n) =>
  `$${Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 })}`;

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);

export const saved = (d) => d.was - d.price;

// "27 Nov 2026, 07:55 UTC" — short, readable, always UTC.
export const checkedAt = (iso) => {
  const t = new Date(iso);
  return t.toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC',
  }) + ' UTC';
};

export const VERDICTS = {
  'new-low': { label: 'True low', title: 'Lowest price seen for this product' },
  strong: { label: 'Strong price', title: 'A genuinely good price, near the lowest seen' },
  routine: { label: 'Routine sale', title: 'A normal sale price, not a standout bargain' },
};

export const verdictBadge = (d) => {
  const v = VERDICTS[d.verdict] ?? VERDICTS.routine;
  return `<span class="verdict ${escape(d.verdict)}" title="${escape(v.title)}">${escape(v.label)} · ${percentOff(d)}% off</span>`;
};
