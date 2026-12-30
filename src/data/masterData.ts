import type {
  CategoryOption,
  ExpenseCategory,
  IncomeCategory,
  PaymentMethod,
  PeriodId,
  ReportPeriod,
  StockStatus,
} from '../types';

export const DEMO_TODAY = '2026-12-30';
export const DATE_MIN = '2026-10-01';
export const DATE_MAX = '2026-12-31';

export const PERIODS: ReportPeriod[] = [
  {
    id: '2026-12',
    label: 'Desember 2026',
    shortLabel: 'Des 2026',
    startDate: '2026-12-01',
    endDate: '2026-12-31',
    kind: 'month',
  },
  {
    id: '2026-11',
    label: 'November 2026',
    shortLabel: 'Nov 2026',
    startDate: '2026-11-01',
    endDate: '2026-11-30',
    kind: 'month',
  },
  {
    id: '2026-Q4',
    label: 'Kuartal IV 2026',
    shortLabel: 'Q4 2026',
    startDate: '2026-10-01',
    endDate: '2026-12-31',
    kind: 'quarter',
  },
];

export const DASHBOARD_PERIOD_ID: PeriodId = '2026-12';
export const REPORT_PERIOD_IDS: PeriodId[] = ['2026-12', '2026-11', '2026-Q4'];

export const PAYMENT_METHODS: { id: PaymentMethod; label: string; icon: string }[] = [
  { id: 'cash', label: 'Tunai Kas BUMDes', icon: 'payments' },
  { id: 'bank', label: 'Transfer Bank BRI', icon: 'account_balance' },
  { id: 'qris', label: 'QRIS', icon: 'qr_code_2' },
];

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  cash: 'Tunai Kas BUMDes',
  bank: 'Transfer Bank BRI',
  qris: 'QRIS',
};

export const INCOME_CATEGORIES: CategoryOption<IncomeCategory>[] = [
  { id: 'sale', label: 'Penjualan Produk Desa', icon: 'storefront' },
  { id: 'other-income', label: 'Pendapatan Lain', icon: 'volunteer_activism' },
];

export const EXPENSE_CATEGORIES: CategoryOption<ExpenseCategory>[] = [
  { id: 'distribution', label: 'Distribusi & Pengiriman', icon: 'local_shipping' },
  { id: 'operations', label: 'Operasional & ATK', icon: 'inventory' },
  { id: 'marketing', label: 'Pemasaran & Promosi', icon: 'campaign' },
  { id: 'utilities', label: 'Sewa & Utilitas', icon: 'bolt' },
  { id: 'other-expense', label: 'Lain-lain', icon: 'more_horiz' },
];

export const INCOME_CATEGORY_LABELS: Record<IncomeCategory, string> = {
  sale: 'Penjualan Produk Desa',
  'other-income': 'Pendapatan Lain',
};

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  distribution: 'Distribusi & Pengiriman',
  operations: 'Operasional & ATK',
  marketing: 'Pemasaran & Promosi',
  utilities: 'Sewa & Utilitas',
  'other-expense': 'Lain-lain',
};

export const STOCK_STATUS_LABELS: Record<StockStatus, string> = {
  aman: 'Stok Aman',
  menipis: 'Menipis',
  kritis: 'Kritis',
};

export const REPORTING_NOTE =
  'HPP diakui saat unit terjual memakai HPP/unit terbaru; pengeluaran kas merupakan beban operasional.';
