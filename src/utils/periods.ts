import { PERIODS } from '../data/masterData';
import type { PeriodId, ReportPeriod, Transaction } from '../types';
import { MONTH_SHORT } from './format';

export function getPeriodById(id: PeriodId): ReportPeriod {
  return PERIODS.find((period) => period.id === id) ?? PERIODS[0];
}

export interface WeekDefinition {
  week: number;
  label: string;
  rangeLabel: string;
  startDate: string;
  endDate: string;
}

/** Membagi bulan menjadi 4 minggu: 1–7, 8–14, 15–21, 22–akhir bulan. */
export function getWeeklyBuckets(period: ReportPeriod): WeekDefinition[] {
  const month = Number(period.startDate.slice(5, 7));
  const monthPrefix = period.startDate.slice(0, 7);
  const lastDay = Number(period.endDate.slice(8, 10));
  const monthLabel = MONTH_SHORT[month - 1] ?? '';
  const ranges: Array<[number, number]> = [
    [1, 7],
    [8, 14],
    [15, 21],
    [22, Math.max(lastDay, 22)],
  ];

  return ranges.map(([start, end], index) => ({
    week: index + 1,
    label: `Minggu ${index + 1}`,
    rangeLabel: `${start}–${end} ${monthLabel}`,
    startDate: `${monthPrefix}-${String(start).padStart(2, '0')}`,
    endDate: `${monthPrefix}-${String(Math.min(end, lastDay)).padStart(2, '0')}`,
  }));
}

export function filterTransactionsByPeriod(
  transactions: Transaction[],
  period: ReportPeriod,
): Transaction[] {
  return transactions.filter(
    (transaction) => transaction.date >= period.startDate && transaction.date <= period.endDate,
  );
}

export function sortTransactionsNewestFirst(a: Transaction, b: Transaction): number {
  if (a.date !== b.date) return b.date.localeCompare(a.date);
  return b.createdAt.localeCompare(a.createdAt);
}
