import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { WeeklyCashFlowChart } from '../components/charts/WeeklyCashFlowChart';
import { Badge } from '../components/ui/Badge';
import { buttonStyles } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Icon } from '../components/ui/Icon';
import { KpiCard } from '../components/ui/KpiCard';
import { Mono, Money, Percent } from '../components/ui/Numeric';
import { NumericText } from '../components/ui/NumericText';
import { PageHeader } from '../components/ui/PageHeader';
import { SegmentedTabs, type SegmentedTabOption } from '../components/ui/SegmentedTabs';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useApp } from '../context/AppContext';
import {
  buildProductFinances,
  getCashFlowSummary,
  getProfitLossReport,
  getStockOverview,
  getWeeklyCashFlow,
} from '../context/selectors';
import {
  DASHBOARD_PERIOD_ID,
  EXPENSE_CATEGORY_LABELS,
  INCOME_CATEGORY_LABELS,
  PAYMENT_LABELS,
} from '../data/masterData';
import type { ExpenseTx, ProductSaleTx, Transaction } from '../types';
import { cn } from '../utils/cn';
import { formatDateShort, formatPercent, formatRupiah } from '../utils/format';
import {
  filterTransactionsByPeriod,
  getPeriodById,
  sortTransactionsNewestFirst,
} from '../utils/periods';

type LedgerTab = 'income' | 'expense' | 'hpp';

const LEDGER_TABS: SegmentedTabOption<LedgerTab>[] = [
  { value: 'income', label: 'Pemasukan' },
  { value: 'expense', label: 'Pengeluaran' },
  { value: 'hpp', label: 'HPP Produk' },
];

const STOCK_SEVERITY = { kritis: 0, menipis: 1, aman: 2 } as const;

function isProductSale(tx: Transaction): tx is ProductSaleTx {
  return tx.type === 'income' && tx.category === 'sale';
}

function isExpense(tx: Transaction): tx is ExpenseTx {
  return tx.type === 'expense';
}

export function DashboardPage() {
  const { state } = useApp();
  const [ledgerTab, setLedgerTab] = useState<LedgerTab>('income');
  const period = useMemo(() => getPeriodById(DASHBOARD_PERIOD_ID), []);

  const views = useMemo(() => buildProductFinances(state), [state]);
  const summary = useMemo(() => getCashFlowSummary(state, period, views), [state, period, views]);
  const weekly = useMemo(() => getWeeklyCashFlow(state, period, views), [state, period, views]);
  const report = useMemo(() => getProfitLossReport(state, period, views), [state, period, views]);
  const stock = useMemo(() => getStockOverview(views), [views]);

  const productNameById = useMemo(
    () => new Map(state.products.map((product) => [product.id, product.name])),
    [state.products],
  );

  const decemberTransactions = useMemo(
    () =>
      filterTransactionsByPeriod(state.transactions, period).sort(sortTransactionsNewestFirst),
    [state.transactions, period],
  );
  const recentIncome = useMemo(
    () => decemberTransactions.filter((tx) => tx.type === 'income').slice(0, 6),
    [decemberTransactions],
  );
  const recentExpense = useMemo(
    () => decemberTransactions.filter(isExpense).slice(0, 6),
    [decemberTransactions],
  );
  const watchlist = useMemo(
    () =>
      [...views].sort((a, b) => STOCK_SEVERITY[a.status] - STOCK_SEVERITY[b.status]),
    [views],
  );

  const totalUnitsSold = report.productPerformance.reduce(
    (sum, item) => sum + item.quantitySold,
    0,
  );
  const netIsPositive = summary.netProfit >= 0;
  const ledgerFooterText =
    ledgerTab === 'hpp'
      ? `${views.length} komoditas terdaftar`
      : ledgerTab === 'income'
        ? `Menampilkan ${recentIncome.length} transaksi pemasukan terbaru`
        : `Menampilkan ${recentExpense.length} transaksi pengeluaran terbaru`;

  return (
    <div className="flex flex-col gap-gutter-lg">
      <PageHeader
        title="Ringkasan Usaha — Desember 2026"
        description="Pantau arus kas, HPP, laba bersih, dan kesehatan stok komoditas desa dalam satu tampilan."
        meta={
          <Badge tone="primary" icon="calendar_month">
            Desember 2026
          </Badge>
        }
        actions={
          <Link to="/hpp" className={buttonStyles({ variant: 'outline', size: 'sm' })}>
            <Icon name="calculate" size={18} />
            Hitung HPP
          </Link>
        }
      />

      <section aria-label="Indikator utama Desember 2026" className="grid grid-cols-2 gap-3 sm:gap-gutter-md lg:grid-cols-4 lg:gap-gutter-lg">
        <KpiCard
          label="Total Pemasukan"
          value={formatRupiah(summary.totalIncome)}
          icon="payments"
          accent="primary"
          hint={
            <>
              <Mono>{summary.incomeCount}</Mono> transaksi masuk
            </>
          }
        />
        <KpiCard
          label="Total Pengeluaran"
          value={formatRupiah(summary.totalExpense)}
          icon="receipt_long"
          accent="error"
          hint={
            <>
              <Mono>{summary.expenseCount}</Mono> transaksi keluar
            </>
          }
        />
        <KpiCard
          label="Total HPP"
          value={formatRupiah(summary.totalCogs)}
          icon="calculate"
          accent="secondary"
          hint={
            <>
              Dari <Mono>{totalUnitsSold}</Mono> unit terjual
            </>
          }
        />
        <KpiCard
          label="Laba Bersih"
          value={formatRupiah(summary.netProfit)}
          icon={netIsPositive ? 'trending_up' : 'trending_down'}
          accent={netIsPositive ? 'primary' : 'error'}
          highlight={netIsPositive}
          hint={
            <>
              Margin <Mono>{formatPercent(report.netProfitPct)}</Mono>
            </>
          }
        />
      </section>

      <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-gutter-lg lg:col-span-8">
          <Card className="p-gutter-md sm:p-gutter-lg">
            <CardHeader
              title="Arus Kas & HPP Mingguan"
              subtitle="Perbandingan pemasukan dengan HPP dan beban operasional — Desember 2026"
              icon="bar_chart"
            />
            <WeeklyCashFlowChart data={weekly} />
          </Card>

          <Card className="overflow-hidden">
            <div className="flex flex-col gap-gutter-md p-gutter-md sm:p-gutter-lg xl:flex-row xl:items-center xl:justify-between">
              <CardHeader
                title="Catatan Buku Kas & HPP"
                subtitle="Aktivitas terbaru Desember 2026"
                icon="menu_book"
              />
              <SegmentedTabs
                options={LEDGER_TABS}
                value={ledgerTab}
                onChange={setLedgerTab}
                ariaLabel="Pilih catatan buku kas dan HPP"
                fullWidth
                className="xl:w-auto xl:shrink-0"
              />
            </div>

            <div className="overflow-x-auto border-t border-light-outline-variant">
              {ledgerTab === 'income' && (
                <>
                  {recentIncome.length === 0 ? (
                    <EmptyState
                      icon="payments"
                      title="Belum ada pemasukan"
                      description="Transaksi pemasukan Desember 2026 akan tampil di sini."
                    />
                  ) : (
                    <table className="w-full min-w-[560px] border-collapse text-left">
                      <thead className="bg-light-surface-container-low">
                        <tr>
                          <th scope="col" className="whitespace-nowrap px-4 py-3 text-caption font-semibold uppercase tracking-wide text-light-on-surface-variant">
                            Tanggal
                          </th>
                          <th scope="col" className="px-4 py-3 text-caption font-semibold uppercase tracking-wide text-light-on-surface-variant">
                            Keterangan
                          </th>
                          <th scope="col" className="whitespace-nowrap px-4 py-3 text-caption font-semibold uppercase tracking-wide text-light-on-surface-variant">
                            Metode
                          </th>
                          <th scope="col" className="whitespace-nowrap px-4 py-3 text-right text-caption font-semibold uppercase tracking-wide text-light-on-surface-variant">
                            Nominal
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-light-outline-variant/70">
                        {recentIncome.map((tx) => {
                          const sale = isProductSale(tx);
                          const productName = sale ? productNameById.get(tx.productId) : undefined;
                          return (
                            <tr key={tx.id} className="align-top">
                              <td className="whitespace-nowrap px-4 py-3">
                                <Mono className="text-caption text-light-on-surface-variant">
                                  {formatDateShort(tx.date)}
                                </Mono>
                              </td>
                              <td className="px-4 py-3">
                                <p className="text-body-sm font-medium text-light-on-surface">
                                  <NumericText
                                    text={
                                      tx.note ??
                                      (sale && productName
                                        ? productName
                                        : INCOME_CATEGORY_LABELS[tx.category])
                                    }
                                  />
                                </p>
                                <p className="mt-0.5 text-caption text-light-on-surface-variant">
                                  <NumericText
                                    text={[
                                      INCOME_CATEGORY_LABELS[tx.category],
                                      ...(sale && productName ? [productName] : []),
                                      ...(sale ? [`${tx.quantity} unit`] : []),
                                    ].join(' · ')}
                                  />
                                </p>
                              </td>
                              <td className="whitespace-nowrap px-4 py-3 text-body-sm text-light-on-surface-variant">
                                {PAYMENT_LABELS[tx.method]}
                              </td>
                              <td className="whitespace-nowrap px-4 py-3 text-right">
                                <Money
                                  value={tx.amount}
                                  className="text-body-sm font-semibold text-light-primary"
                                />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </>
              )}

              {ledgerTab === 'expense' && (
                <>
                  {recentExpense.length === 0 ? (
                    <EmptyState
                      icon="receipt_long"
                      title="Belum ada pengeluaran"
                      description="Beban operasional Desember 2026 akan tampil di sini."
                    />
                  ) : (
                    <table className="w-full min-w-[560px] border-collapse text-left">
                      <thead className="bg-light-surface-container-low">
                        <tr>
                          <th scope="col" className="whitespace-nowrap px-4 py-3 text-caption font-semibold uppercase tracking-wide text-light-on-surface-variant">
                            Tanggal
                          </th>
                          <th scope="col" className="px-4 py-3 text-caption font-semibold uppercase tracking-wide text-light-on-surface-variant">
                            Keterangan
                          </th>
                          <th scope="col" className="whitespace-nowrap px-4 py-3 text-caption font-semibold uppercase tracking-wide text-light-on-surface-variant">
                            Kategori
                          </th>
                          <th scope="col" className="whitespace-nowrap px-4 py-3 text-right text-caption font-semibold uppercase tracking-wide text-light-on-surface-variant">
                            Nominal
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-light-outline-variant/70">
                        {recentExpense.map((tx) => (
                          <tr key={tx.id} className="align-top">
                            <td className="whitespace-nowrap px-4 py-3">
                              <Mono className="text-caption text-light-on-surface-variant">
                                {formatDateShort(tx.date)}
                              </Mono>
                            </td>
                            <td className="px-4 py-3">
                              <p className="text-body-sm font-medium text-light-on-surface">
                                <NumericText
                                  text={tx.note ?? EXPENSE_CATEGORY_LABELS[tx.category]}
                                />
                              </p>
                              <p className="mt-0.5 text-caption text-light-on-surface-variant">
                                {PAYMENT_LABELS[tx.method]}
                              </p>
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-body-sm text-light-on-surface-variant">
                              {EXPENSE_CATEGORY_LABELS[tx.category]}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-right">
                              <Money
                                value={-tx.amount}
                                className="text-body-sm font-semibold text-light-error"
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </>
              )}

              {ledgerTab === 'hpp' && (
                <table className="w-full min-w-[560px] border-collapse text-left">
                  <thead className="bg-light-surface-container-low">
                    <tr>
                      <th scope="col" className="px-4 py-3 text-caption font-semibold uppercase tracking-wide text-light-on-surface-variant">
                        Produk
                      </th>
                      <th scope="col" className="whitespace-nowrap px-4 py-3 text-right text-caption font-semibold uppercase tracking-wide text-light-on-surface-variant">
                        HPP / Unit
                      </th>
                      <th scope="col" className="whitespace-nowrap px-4 py-3 text-right text-caption font-semibold uppercase tracking-wide text-light-on-surface-variant">
                        Harga Jual
                      </th>
                      <th scope="col" className="whitespace-nowrap px-4 py-3 text-right text-caption font-semibold uppercase tracking-wide text-light-on-surface-variant">
                        Margin
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant/70">
                    {views.map((view) => (
                      <tr key={view.id} className="align-middle">
                        <td className="px-4 py-3">
                          <p className="text-body-sm font-medium text-light-on-surface">
                            {view.name}
                          </p>
                          <Mono className="mt-0.5 block text-caption text-light-on-surface-variant">
                            {view.sku}
                          </Mono>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right">
                          <Money value={view.hppPerUnit} className="text-body-sm text-light-error" />
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right">
                          <Money value={view.record.sellingPrice} className="text-body-sm" />
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right">
                          <Percent
                            value={view.actualMarginPct}
                            className={cn(
                              'text-body-sm font-semibold',
                              view.actualMarginPct >= 0
                                ? 'text-light-primary'
                                : 'text-light-error',
                            )}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-light-outline-variant bg-light-surface-container-low px-4 py-3 sm:px-gutter-lg">
              <p className="text-caption text-light-on-surface-variant">
                <NumericText text={ledgerFooterText} />
              </p>
              <Link
                to={ledgerTab === 'hpp' ? '/hpp' : '/kas'}
                className="inline-flex items-center gap-1 rounded-control text-label font-semibold text-light-primary transition duration-fast ease-out hover:text-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
              >
                {ledgerTab === 'hpp' ? 'Kelola HPP' : 'Buka Buku Kas'}
                <Icon name="arrow_forward" size={16} />
              </Link>
            </div>
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-gutter-lg lg:col-span-4">
          <Card className="p-gutter-md sm:p-gutter-lg">
            <CardHeader
              title="Pantauan Stok"
              subtitle="Status persediaan komoditas saat ini"
              icon="inventory_2"
              action={
                <Badge tone={stock.restockCount > 0 ? 'secondary' : 'primary'}>
                  <span className="font-mono tabular-nums">{stock.restockCount}</span>
                  <span className="sr-only"> komoditas perlu perhatian</span>
                </Badge>
              }
            />

            <ul className="mt-gutter-md divide-y divide-light-outline-variant/70">
              {watchlist.map((view) => (
                <li
                  key={view.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-body-sm font-medium text-light-on-surface">
                      {view.name}
                    </p>
                    <p className="mt-0.5 text-caption text-light-on-surface-variant">
                      Stok{' '}
                      <Mono className="text-light-on-surface">
                        {view.stockQty} {view.unit}
                      </Mono>{' '}
                      · Min. <Mono>{view.minStock}</Mono>
                    </p>
                  </div>
                  <StatusBadge status={view.status} className="shrink-0" />
                </li>
              ))}
            </ul>

            <Link
              to="/stok"
              className={buttonStyles({ variant: 'outline', size: 'sm', className: 'mt-gutter-md w-full' })}
            >
              <Icon name="add" size={18} />
              Tambah Stok
            </Link>
          </Card>

          <Card className="p-gutter-md sm:p-gutter-lg">
            <CardHeader
              title="Ikhtisar Laba-Rugi"
              subtitle="Ringkasan Desember 2026"
              icon="account_balance"
            />

            <dl className="mt-gutter-md flex flex-col gap-3">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-body-sm text-light-on-surface-variant">Pendapatan</dt>
                <dd>
                  <Money value={report.totalRevenue} className="text-body-sm" />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-body-sm text-light-on-surface-variant">HPP</dt>
                <dd>
                  <Money value={-report.totalCogs} className="text-body-sm text-light-error" />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-body-sm text-light-on-surface-variant">Beban Operasional</dt>
                <dd>
                  <Money value={-report.totalExpense} className="text-body-sm text-light-error" />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-light-outline-variant pt-3">
                <dt className="text-body-sm font-semibold text-light-on-surface">Laba Bersih</dt>
                <dd>
                  <Money
                    value={report.netProfit}
                    className={cn(
                      'text-title font-semibold',
                      report.netProfit >= 0 ? 'text-light-primary' : 'text-light-error',
                    )}
                  />
                </dd>
              </div>
            </dl>

            <div className="mt-gutter-md border-t border-light-outline-variant pt-gutter-md">
              <Link
                to="/laba-rugi"
                className="inline-flex items-center gap-1.5 rounded-control text-body-sm font-semibold text-light-primary transition duration-fast ease-out hover:text-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
              >
                Lihat Laporan Lengkap
                <Icon name="arrow_forward" size={18} />
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
