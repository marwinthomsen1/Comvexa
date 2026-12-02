export const CHART_TYPES = ['bar', 'column', 'line', 'pie', 'donut'];
export const CHART_ROW_LIMIT = 12;
export const DEFAULT_CHART = {
  version: 1, type: 'bar', title: 'Monthly sales', suffix: '',
  color: '#8955ed', ink: '#272247',
  rows: [{label: 'January', value: 120}, {label: 'February', value: 185}, {label: 'March', value: 150}, {label: 'April', value: 240}],
};

export function validateChart(value) {
  const text = (v, max) => typeof v === 'string' && v.length <= max && ![...v].some(c=>c.charCodeAt(0)<32);
  const color = v => typeof v === 'string' && /^#[a-f0-9]{6}$/i.test(v);
  if (!value || value.version !== 1 || !CHART_TYPES.includes(value.type) ||
      !text(value.title, 80) || !text(value.suffix, 12) || !color(value.color) || !color(value.ink) ||
      !Array.isArray(value.rows) || value.rows.length < 2 || value.rows.length > CHART_ROW_LIMIT ||
      value.rows.some(r => !r || !text(r.label, 32) || !r.label.trim() || typeof r.value !== 'number' || !Number.isFinite(r.value) || Math.abs(r.value) > 1e12)) {
    throw Error('Use 2–12 named rows, finite values between −1 trillion and 1 trillion, and valid chart colors.');
  }
  if(['pie','donut'].includes(value.type)&&(value.rows.some(r=>r.value<0)||value.rows.reduce((sum,r)=>sum+r.value,0)<=0))throw Error('Pie and donut charts need nonnegative values and a total greater than zero.');
  return {version: 1, type: value.type, title: value.title, suffix: value.suffix, color: value.color, ink: value.ink, rows: value.rows.map(r => ({label: r.label.trim(), value: r.value}))};
}

export function chartNumber(value) {
  return new Intl.NumberFormat('en-US', {maximumSignificantDigits: 4, notation: Math.abs(value) >= 10000 ? 'compact' : 'standard'}).format(value);
}

// A zero baseline is essential for meaningful bar lengths. All-zero data still has a usable scale.
export function chartDomain(rows) {
  const min = Math.min(0, ...rows.map(r => r.value)), max = Math.max(0, ...rows.map(r => r.value));
  return min === max ? [0, 1] : [min, max];
}
