import {
  EXPENSE_CATEGORIES,
  EXPENSE_CATEGORY_LABELS,
  STOCK_STATUS_LABELS,
} from '../data/masterData';
import type {
  AppState,
  CashFlowSummary,
  EvaluationNote,
  ProductFinance,
  ProductPeriodPerformance,
  ProfitLossReport,
  ProfitLossSection,
  ReportLine,
  ReportPeriod,
  StockOverview,
  Transaction,
  WeeklyBucket,
} from '../types';
import { calculateHpp, getStockStatus } from '../utils/calculations';
import { formatPercent, formatRupiah } from '../utils/format';
import { filterTransactionsByPeriod, getWeeklyBuckets } from '../utils/periods';

export function buildProductFinances(state: AppState): ProductFinance[] {
  const recordsByProduct = new Map(state.hppRecords.map((record) => [record.productId, record]));
  const finances: ProductFinance[] = [];

  for (const product of state.products) {
    const record = recordsByProduct.get(product.id);
    if (!record) continue;
    const calculation = calculateHpp(record);
    finances.push({
      ...product,
      record,
      totalBatchCost: calculation.totalBatchCost,
      hppPerUnit: calculation.hppPerUnit,
      grossProfitPerUnit: calculation.grossProfitPerUnit,
      actualMarginPct: calculation.actualMarginPct,
      recommendedPrice: calculation.recommendedPrice,
      inventoryValue: product.stockQty * calculation.hppPerUnit,
      status: getStockStatus(product.stockQty, product.minStock),
    });
  }

  return finances;
}

export function getCashFlowSummary(
  state: AppState,
  period: ReportPeriod,
  views: ProductFinance[],
): CashFlowSummary {
  const financeById = new Map(views.map((view) => [view.id, view]));
  const transactions = filterTransactionsByPeriod(state.transactions, period);
  let totalIncome = 0;
  let totalExpense = 0;
  let totalCogs = 0;
  let incomeCount = 0;
  let expenseCount = 0;
  let saleCount = 0;

  for (const transaction of transactions) {
    if (transaction.type === 'income') {
      totalIncome += transaction.amount;
      incomeCount += 1;
      if (transaction.category === 'sale') {
        saleCount += 1;
        const finance = financeById.get(transaction.productId);
        if (finance) totalCogs += transaction.quantity * finance.hppPerUnit;
      }
    } else {
      totalExpense += transaction.amount;
      expenseCount += 1;
    }
  }

  const grossProfit = totalIncome - totalCogs;
  return {
    totalIncome,
    totalExpense,
    totalCogs,
    grossProfit,
    netProfit: grossProfit - totalExpense,
    incomeCount,
    expenseCount,
    saleCount,
  };
}

export function getWeeklyCashFlow(
  state: AppState,
  period: ReportPeriod,
  views: ProductFinance[],
): WeeklyBucket[] {
  const financeById = new Map(views.map((view) => [view.id, view]));
  const buckets = getWeeklyBuckets(period).map<WeeklyBucket & { startDate: string; endDate: string }>(
    (bucket) => ({
      week: bucket.week,
      label: bucket.label,
      rangeLabel: bucket.rangeLabel,
      startDate: bucket.startDate,
      endDate: bucket.endDate,
      income: 0,
      expense: 0,
      cogs: 0,
      cogsPlusExpense: 0,
    }),
  );

  for (const transaction of filterTransactionsByPeriod(state.transactions, period)) {
    const bucket = buckets.find(
      (item) => transaction.date >= item.startDate && transaction.date <= item.endDate,
    );
    if (!bucket) continue;

    if (transaction.type === 'income') {
      bucket.income += transaction.amount;
      if (transaction.category === 'sale') {
        const finance = financeById.get(transaction.productId);
        if (finance) bucket.cogs += transaction.quantity * finance.hppPerUnit;
      }
    } else {
      bucket.expense += transaction.amount;
    }
  }

  return buckets.map(({ startDate: _startDate, endDate: _endDate, ...bucket }) => ({
    ...bucket,
    cogsPlusExpense: bucket.cogs + bucket.expense,
  }));
}

export function getProductPerformance(
  periodTransactions: Transaction[],
  views: ProductFinance[],
): ProductPeriodPerformance[] {
  const performance: ProductPeriodPerformance[] = views.map((finance) => ({
    product: finance,
    finance,
    quantitySold: 0,
    revenue: 0,
    cogs: 0,
    grossProfit: 0,
    contributionPct: 0,
  }));
  const performanceByProduct = new Map(performance.map((item) => [item.product.id, item]));

  for (const transaction of periodTransactions) {
    if (transaction.type !== 'income' || transaction.category !== 'sale') continue;
    const item = performanceByProduct.get(transaction.productId);
    if (!item) continue;
    item.quantitySold += transaction.quantity;
    item.revenue += transaction.amount;
    item.cogs += transaction.quantity * item.finance.hppPerUnit;
  }

  for (const item of performance) {
    item.grossProfit = item.revenue - item.cogs;
  }

  const totalPositiveGrossProfit = performance.reduce(
    (sum, item) => sum + (item.grossProfit > 0 ? item.grossProfit : 0),
    0,
  );
  for (const item of performance) {
    item.contributionPct =
      item.grossProfit > 0 && totalPositiveGrossProfit > 0
        ? (item.grossProfit / totalPositiveGrossProfit) * 100
        : 0;
  }

  return performance;
}

export function getStockOverview(views: ProductFinance[]): StockOverview {
  const severity: Record<ProductFinance['status'], number> = { kritis: 0, menipis: 1, aman: 2 };
  const alerts = views
    .filter((view) => view.status !== 'aman')
    .sort((a, b) => severity[a.status] - severity[b.status]);

  return {
    totalProducts: views.length,
    restockCount: alerts.length,
    criticalCount: views.filter((view) => view.status === 'kritis').length,
    lowCount: views.filter((view) => view.status === 'menipis').length,
    safeCount: views.filter((view) => view.status === 'aman').length,
    inventoryValue: views.reduce((sum, view) => sum + view.inventoryValue, 0),
    alerts,
  };
}

function buildEvaluationNotes(params: {
  period: ReportPeriod;
  totalRevenue: number;
  netProfit: number;
  netProfitPct: number;
  performance: ProductPeriodPerformance[];
  views: ProductFinance[];
}): EvaluationNote[] {
  const { period, totalRevenue, netProfit, netProfitPct, performance, views } = params;
  const notes: EvaluationNote[] = [];

  if (totalRevenue <= 0) {
    notes.push({
      id: 'performance',
      title: 'Belum ada pendapatan',
      text: `Belum ada transaksi pemasukan yang tercatat pada ${period.label}.`,
      tone: 'neutral',
      icon: 'info',
    });
  } else if (netProfit >= 0) {
    notes.push({
      id: 'performance',
      title: 'Kinerja periode',
      text: `${period.label} membukukan laba bersih ${formatRupiah(netProfit)} atau ${formatPercent(netProfitPct)} dari total pendapatan.`,
      tone: 'positive',
      icon: 'trending_up',
    });
  } else {
    notes.push({
      id: 'performance',
      title: 'Kinerja periode',
      text: `${period.label} mencatat kerugian ${formatRupiah(Math.abs(netProfit))}. Evaluasi harga jual, HPP, dan beban operasional.`,
      tone: 'danger',
      icon: 'warning',
    });
  }

  const topProduct = [...performance].sort((a, b) => b.grossProfit - a.grossProfit)[0];
  if (topProduct && topProduct.grossProfit > 0) {
    notes.push({
      id: 'top-contributor',
      title: 'Kontributor terbesar',
      text: `${topProduct.product.name} memberi laba kotor ${formatRupiah(topProduct.grossProfit)} (${formatPercent(topProduct.contributionPct)} dari total laba kotor komoditas).`,
      tone: 'positive',
      icon: 'emoji_events',
    });
  } else {
    notes.push({
      id: 'top-contributor',
      title: 'Kontribusi komoditas',
      text: 'Belum ada komoditas dengan laba kotor positif pada periode ini.',
      tone: 'warning',
      icon: 'info',
    });
  }

  const belowTarget = views.filter(
    (view) => view.actualMarginPct + 0.05 < view.record.targetMarginPct,
  );
  if (belowTarget.length > 0) {
    notes.push({
      id: 'margin',
      title: 'Margin perlu evaluasi',
      text: belowTarget
        .map(
          (view) =>
            `${view.name} (${formatPercent(view.actualMarginPct)} vs target ${formatPercent(view.record.targetMarginPct, 0)})`,
        )
        .join('; '),
      tone: 'warning',
      icon: 'percent',
    });
  } else {
    notes.push({
      id: 'margin',
      title: 'Margin sesuai target',
      text: `Seluruh ${views.length} komoditas memiliki margin aktual yang memenuhi target margin.`,
      tone: 'positive',
      icon: 'check_circle',
    });
  }

  const restock = views.filter((view) => view.status !== 'aman');
  if (restock.length > 0) {
    notes.push({
      id: 'stock',
      title: 'Peringatan stok',
      text: `${restock.length} komoditas perlu restok: ${restock
        .map((view) => `${view.name} (${STOCK_STATUS_LABELS[view.status]})`)
        .join(', ')}.`,
      tone: 'warning',
      icon: 'inventory_2',
    });
  } else {
    notes.push({
      id: 'stock',
      title: 'Stok aman',
      text: 'Seluruh komoditas berada pada status Stok Aman.',
      tone: 'positive',
      icon: 'inventory_2',
    });
  }

  return notes;
}

export function getProfitLossReport(
  state: AppState,
  period: ReportPeriod,
  views: ProductFinance[],
): ProfitLossReport {
  const periodTransactions = filterTransactionsByPeriod(state.transactions, period);
  const summary = getCashFlowSummary(state, period, views);
  const performance = getProductPerformance(periodTransactions, views);

  const totalRevenue = summary.totalIncome;
  const totalCogs = summary.totalCogs;
  const totalExpense = summary.totalExpense;
  const grossProfit = totalRevenue - totalCogs;
  const netProfit = grossProfit - totalExpense;
  const pct = (amount: number) => (totalRevenue > 0 ? (amount / totalRevenue) * 100 : 0);

  const productRevenue = performance.reduce((sum, item) => sum + item.revenue, 0);
  const otherIncome = totalRevenue - productRevenue;
  const totalQuantitySold = performance.reduce((sum, item) => sum + item.quantitySold, 0);

  const revenueLines: ReportLine[] = [
    {
      key: 'product-sales',
      label: 'Penjualan Produk Desa',
      amount: productRevenue,
      percentOfRevenue: pct(productRevenue),
      hint: `${totalQuantitySold} unit terjual`,
    },
    {
      key: 'other-income',
      label: 'Pendapatan Lain',
      amount: otherIncome,
      percentOfRevenue: pct(otherIncome),
    },
  ];

  const cogsLines: ReportLine[] = performance.map((item) => ({
    key: `cogs-${item.product.id}`,
    label: `HPP ${item.product.name}`,
    hint: `${item.quantitySold} ${item.product.unit} terjual`,
    amount: item.cogs,
    percentOfRevenue: pct(item.cogs),
    tone: 'deduction',
  }));

  const opexLines: ReportLine[] = EXPENSE_CATEGORIES.flatMap((category) => {
    const amount = periodTransactions.reduce((sum, transaction) => {
      if (transaction.type !== 'expense' || transaction.category !== category.id) return sum;
      return sum + transaction.amount;
    }, 0);
    if (amount <= 0) return [];
    return [
      {
        key: `opex-${category.id}`,
        label: EXPENSE_CATEGORY_LABELS[category.id],
        amount,
        percentOfRevenue: pct(amount),
        tone: 'deduction' as const,
      },
    ];
  });

  const revenueSection: ProfitLossSection = {
    key: 'revenue',
    title: 'A. Pendapatan Penjualan',
    lines: revenueLines,
    totalLabel: 'Total Pendapatan Penjualan',
    totalAmount: totalRevenue,
    totalPercent: pct(totalRevenue),
  };
  const cogsSection: ProfitLossSection = {
    key: 'cogs',
    title: 'B. Harga Pokok Produksi (HPP)',
    lines: cogsLines,
    totalLabel: 'Total Harga Pokok Produksi',
    totalAmount: totalCogs,
    totalPercent: pct(totalCogs),
  };
  const opexSection: ProfitLossSection = {
    key: 'opex',
    title: 'C. Beban Operasional',
    lines: opexLines,
    totalLabel: 'Total Beban Operasional',
    totalAmount: totalExpense,
    totalPercent: pct(totalExpense),
  };

  return {
    period,
    summary,
    productPerformance: performance,
    revenueSection,
    cogsSection,
    opexSection,
    totalRevenue,
    totalCogs,
    totalExpense,
    grossProfit,
    grossProfitPct: pct(grossProfit),
    netProfit,
    netProfitPct: pct(netProfit),
    notes: buildEvaluationNotes({
      period,
      totalRevenue,
      netProfit,
      netProfitPct: pct(netProfit),
      performance,
      views,
    }),
  };
}
