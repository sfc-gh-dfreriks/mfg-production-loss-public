// Formatting and shared bits for the production-loss pages (money USD, hours, units, OEE in percent).
export const hrs = (v: any) => (v == null ? '–' : `${Number(v).toLocaleString('en-US', { maximumFractionDigits: 1 })} h`);
export const units = (v: any) => (v == null ? '–' : Math.round(Number(v)).toLocaleString('en-US'));
export const pct1 = (v: any) => (v == null ? '–' : `${Number(v).toFixed(1)}%`);
export const BUCKET_COLOR: Record<string, string> = { AVAILABILITY: '#ef4444', PERFORMANCE: '#f59e0b', QUALITY: '#8b5cf6' };
export const SHIFT_LABEL: Record<string, string> = { A: 'A · 06-14', B: 'B · 14-22', C: 'C · 22-06 (night)' };
