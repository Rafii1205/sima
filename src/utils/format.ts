const idNumber = (value: number, decimals: number): string =>
  new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);

const cleanZero = (value: number, decimals = 0): number => {
  if (!Number.isFinite(value)) return 0;
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor || 0;
};

/** Format angka Indonesia: 18.450.000 atau 33,8 */
export function formatNumber(value: number, decimals = 0): string {
  return idNumber(cleanZero(value, decimals), decimals);
}

/** Format nominal Rupiah: Rp 18.450.000 */
export function formatRupiah(value: number, options: { signed?: boolean } = {}): string {
  const rounded = cleanZero(value, 0);
  const sign = rounded < 0 ? '-' : options.signed && rounded > 0 ? '+' : '';
  return `${sign}Rp ${idNumber(Math.abs(rounded), 0)}`;
}

/** Format persentase Indonesia: 33,8% */
export function formatPercent(value: number, decimals = 1, options: { signed?: boolean } = {}): string {
  const rounded = cleanZero(value, decimals);
  const sign = rounded < 0 ? '-' : options.signed && rounded > 0 ? '+' : '';
  return `${sign}${idNumber(Math.abs(rounded), decimals)}%`;
}

/** Format ringkas untuk sumbu grafik: Rp 1,5 jt / Rp 500 rb */
export function formatCompactRupiah(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000_000) return `${sign}Rp ${idNumber(abs / 1_000_000_000, abs >= 10_000_000_000 ? 0 : 1)} M`;
  if (abs >= 1_000_000) return `${sign}Rp ${idNumber(abs / 1_000_000, abs >= 10_000_000 ? 0 : 1)} jt`;
  if (abs >= 1_000) return `${sign}Rp ${idNumber(abs / 1_000, 0)} rb`;
  return `${sign}Rp ${idNumber(abs, 0)}`;
}

export const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

/** Format tanggal pendek: 05 Des 2026 */
export function formatDateShort(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  return `${String(day).padStart(2, '0')} ${MONTH_SHORT[month - 1]} ${year}`;
}

/** Ambil digit dari input Rupiah dan ubah menjadi angka bulat */
export function parseRupiahInput(raw: string): number {
  const digits = raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 12);
  return digits ? Number(digits) : 0;
}

/** Ambil bilangan bulat non-negatif dari input teks */
export function parseIntegerInput(raw: string): number {
  const digits = raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 6);
  return digits ? Number(digits) : 0;
}
