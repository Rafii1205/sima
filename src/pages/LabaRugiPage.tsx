import { useMemo, useState } from 'react';
import { Badge } from '../components/ui/Badge';
import { Card, CardHeader } from '../components/ui/Card';
import { Icon } from '../components/ui/Icon';
import { KpiCard } from '../components/ui/KpiCard';
import { Mono, Money, Percent } from '../components/ui/Numeric';
import { NumericText } from '../components/ui/NumericText';
import { PageHeader } from '../components/ui/PageHeader';
import { Select } from '../components/ui/Select';
import { useApp } from '../context/AppContext';
import { buildProductFinances, getProfitLossReport } from '../context/selectors';
import { REPORTING_NOTE, REPORT_PERIOD_IDS } from '../data/masterData';
import type { EvaluationNote, PeriodId, ProfitLossSection } from '../types';
import { cn } from '../utils/cn';
import { formatPercent, formatRupiah } from '../utils/format';
import { getPeriodById } from '../utils/periods';

const NOTE_STYLES: Record<EvaluationNote['tone'], string> = {
  positive: 'bg-light-surface-variant text-light-primary',
  warning: 'bg-light-secondary-container text-light-on-secondary-container',
  danger: 'bg-light-error-container text-light-on-error-container',
  neutral: 'bg-light-surface-container-low text-light-on-surface-variant',
};

function ProfitLossSectionBody({
  section,
  isFirst = false,
  emptyText,
}: {
  section: ProfitLossSection;
  isFirst?: boolean;
  emptyText?: string;
}) {
  const isDeduction = section.key !== 'revenue';
  return (
    <tbody className="divide-y divide-light-outline-variant/60">
      <tr className={cn(!isFirst && 'border-t border-light-outline-variant')}>
        <th
          colSpan={3}
          scope="colgroup"
          className="bg-light-surface-container-low/60 px-4 py-2.5 text-left text-label font-semibold text-light-on-surface"
        >
          {section.title}
        </th>
      </tr>

      {section.lines.length === 0 ? (
        <tr>
          <td colSpan={3} className="px-4 py-3 pl-7 text-body-sm text-light-on-surface-variant">
            {emptyText ?? 'Belum ada data pada periode ini.'}
          </td>
        </tr>
      ) : (
        section.lines.map((line) => (
          <tr key={line.key}>
            <th scope="row" className="px-4 py-2.5 pl-7 text-left font-normal">
              <span className="block text-body-sm leading-5 text-light-on-surface">
                {line.label}
              </span>
              {line.hint && (
                <span className="mt-0.5 block font-mono text-caption font-medium tabular-nums text-light-on-surface-variant">
                  {line.hint}
                </span>
              )}
            </th>
            <td className="whitespace-nowrap px-4 py-2.5 text-right">
              <Money
                value={line.amount}
                className={cn(
                  'text-body-sm',
                  line.tone === 'deduction' ? 'text-light-error' : 'text-light-on-surface',
                )}
              />
            </td>
            <td className="whitespace-nowrap px-4 py-2.5 text-right">
              <Percent
                value={line.percentOfRevenue}
                className={cn(
                  'text-body-sm',
                  line.tone === 'deduction' ? 'text-light-error' : 'text-light-on-surface-variant',
                )}
              />
            </td>
          </tr>
        ))
      )}

      <tr className="bg-light-surface-container-low/40">
        <th
          scope="row"
          className="px-4 py-3 text-left text-body-sm font-semibold text-light-on-surface"
        >
          {section.totalLabel}
        </th>
        <td className="whitespace-nowrap px-4 py-3 text-right">
          <Money
            value={section.totalAmount}
            className={cn(
              'text-body-sm font-semibold',
              isDeduction ? 'text-light-error' : 'text-light-on-surface',
            )}
          />
        </td>
        <td className="whitespace-nowrap px-4 py-3 text-right">
          <Percent
            value={section.totalPercent}
            className="text-body-sm font-semibold text-light-on-surface"
          />
        </td>
      </tr>
    </tbody>
  );
}

export function LabaRugiPage() {
  const { state } = useApp();
  const [periodId, setPeriodId] = useState<PeriodId>('2026-12');

  const period = useMemo(() => getPeriodById(periodId), [periodId]);
  const views = useMemo(() => buildProductFinances(state), [state]);
  const report = useMemo(() => getProfitLossReport(state, period, views), [state, period, views]);

  const hppAndExpense = report.totalCogs + report.totalExpense;
  const hppAndExpensePct =
    report.totalRevenue > 0 ? (hppAndExpense / report.totalRevenue) * 100 : 0;
  const netIsPositive = report.netProfit >= 0;

  return (
    <div className="flex flex-col gap-gutter-lg">
      <PageHeader
        title="Laporan Laba-Rugi"
        description="Pantau pendapatan, HPP, beban operasional, dan laba bersih usaha desa pada periode terpilih."
        actions={
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <label
              htmlFor="laba-rugi-period"
              className="whitespace-nowrap text-label font-medium text-light-on-surface-variant"
            >
              Periode
            </label>
            <div className="min-w-0 flex-1 sm:w-52 sm:flex-none">
              <Select
                id="laba-rugi-period"
                value={periodId}
                onChange={(event) => setPeriodId(event.target.value as PeriodId)}
                aria-label="Pilih periode laporan laba-rugi"
              >
                {REPORT_PERIOD_IDS.map((id) => (
                  <option key={id} value={id}>
                    {getPeriodById(id).label}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        }
      />

      <section
        aria-label={`Indikator laba-rugi ${period.label}`}
        className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-gutter-md lg:gap-gutter-lg"
      >
        <KpiCard
          label="Pendapatan Penjualan"
          value={formatRupiah(report.totalRevenue)}
          icon="payments"
          accent="primary"
          valueClassName="text-[clamp(1.125rem,2.2vw,1.75rem)]"
          hint={
            <>
              <Mono>{report.summary.incomeCount}</Mono> transaksi masuk · {period.label}
            </>
          }
        />
        <KpiCard
          label="Total HPP & Beban"
          value={formatRupiah(hppAndExpense)}
          icon="receipt_long"
          accent="secondary"
          valueClassName="text-[clamp(1.125rem,2.2vw,1.75rem)]"
          hint={
            <>
              <Mono>{formatPercent(hppAndExpensePct)}</Mono> dari pendapatan
            </>
          }
        />
        <KpiCard
          label="Laba Bersih Usaha"
          value={formatRupiah(report.netProfit)}
          icon={netIsPositive ? 'trending_up' : 'trending_down'}
          accent={netIsPositive ? 'primary' : 'error'}
          highlight={netIsPositive}
          valueClassName="text-[clamp(1.125rem,2.2vw,1.75rem)]"
          hint={
            <>
              Margin bersih <Mono>{formatPercent(report.netProfitPct)}</Mono>
            </>
          }
        />
      </section>

      <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          <Card className="overflow-hidden">
            <div className="flex flex-col gap-3 p-gutter-md pb-gutter-md sm:flex-row sm:items-start sm:justify-between sm:p-gutter-lg sm:pb-gutter-md">
              <CardHeader
                title="Laporan Laba-Rugi"
                subtitle={`Periode ${period.label} · disusun dari buku kas dan HPP komoditas`}
                icon="receipt_long"
              />
              <Badge tone="primary" icon="calendar_month" className="shrink-0 self-start">
                {period.label}
              </Badge>
            </div>

            <div className="overflow-x-auto border-t border-light-outline-variant">
              <table className="w-full min-w-[560px] border-collapse text-left">
                <thead className="bg-light-surface-container-low">
                  <tr>
                    <th
                      scope="col"
                      className="px-4 py-3 text-caption font-semibold uppercase tracking-wide text-light-on-surface-variant"
                    >
                      Keterangan
                    </th>
                    <th
                      scope="col"
                      className="whitespace-nowrap px-4 py-3 text-right text-caption font-semibold uppercase tracking-wide text-light-on-surface-variant"
                    >
                      Nominal
                    </th>
                    <th
                      scope="col"
                      className="whitespace-nowrap px-4 py-3 text-right text-caption font-semibold uppercase tracking-wide text-light-on-surface-variant"
                    >
                      % Omzet
                    </th>
                  </tr>
                </thead>

                <ProfitLossSectionBody section={report.revenueSection} isFirst />
                <ProfitLossSectionBody section={report.cogsSection} />

                <tbody>
                  <tr className="border-y border-light-outline-variant bg-light-surface-container-low">
                    <th
                      scope="row"
                      className="px-4 py-3 text-left text-body-sm font-semibold text-light-on-surface"
                    >
                      Laba Kotor{' '}
                      <span className="font-normal text-light-on-surface-variant">(A − B)</span>
                    </th>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <Money
                        value={report.grossProfit}
                        className={cn(
                          'text-body-sm font-semibold',
                          report.grossProfit >= 0 ? 'text-light-primary' : 'text-light-error',
                        )}
                      />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <Percent
                        value={report.grossProfitPct}
                        className="text-body-sm font-semibold text-light-on-surface"
                      />
                    </td>
                  </tr>
                </tbody>

                <ProfitLossSectionBody
                  section={report.opexSection}
                  emptyText="Tidak ada beban operasional pada periode ini."
                />

                <tbody>
                  <tr>
                    <th
                      colSpan={3}
                      scope="colgroup"
                      className="border-t border-light-outline-variant bg-light-surface-container-low/60 px-4 py-2.5 text-left text-label font-semibold text-light-on-surface"
                    >
                      D. Laba Bersih Usaha
                    </th>
                  </tr>
                  <tr
                    className={cn(
                      netIsPositive ? 'bg-light-surface-container-low' : 'bg-light-error-container/30',
                    )}
                  >
                    <th scope="row" className="px-4 py-4 text-left">
                      <span className="block text-body-sm font-semibold text-light-on-surface">
                        Laba Bersih Usaha
                      </span>
                      <span className="mt-0.5 block text-caption font-normal text-light-on-surface-variant">
                        Pendapatan − HPP − Beban Operasional
                      </span>
                    </th>
                    <td className="whitespace-nowrap px-4 py-4 text-right">
                      <Money
                        value={report.netProfit}
                        className={cn(
                          'text-title font-semibold',
                          netIsPositive ? 'text-light-primary' : 'text-light-error',
                        )}
                      />
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-right">
                      <Percent
                        value={report.netProfitPct}
                        className={cn(
                          'text-body-sm font-semibold',
                          netIsPositive ? 'text-light-primary' : 'text-light-error',
                        )}
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="border-t border-light-outline-variant bg-light-surface-container-low px-4 py-3 text-caption leading-4 text-light-on-surface-variant sm:px-gutter-lg">
              {REPORTING_NOTE}
            </div>
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-gutter-lg lg:col-span-4">
          <Card className="p-gutter-md sm:p-gutter-lg">
            <CardHeader
              title="Kontribusi Laba Kotor"
              subtitle={`Pangsa laba kotor komoditas — ${period.label}`}
              icon="donut_large"
            />

            <ul className="mt-gutter-md flex flex-col gap-4">
              {report.productPerformance.map((item) => {
                const positive = item.grossProfit > 0;
                const barWidth = Math.min(100, Math.max(0, item.contributionPct));
                return (
                  <li key={item.product.id}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-body-sm font-medium leading-5 text-light-on-surface">
                          {item.product.name}
                        </p>
                        <p className="mt-0.5 text-caption leading-4 text-light-on-surface-variant">
                          <Mono className="text-light-on-surface">{item.quantitySold}</Mono>{' '}
                          {item.product.unit} terjual · laba kotor{' '}
                          <Money
                            value={item.grossProfit}
                            className={cn(
                              'text-caption',
                              positive ? 'text-light-primary' : 'text-light-error',
                            )}
                          />
                        </p>
                      </div>
                      <Percent
                        value={item.contributionPct}
                        className={cn(
                          'shrink-0 text-body-sm font-semibold',
                          positive ? 'text-light-primary' : 'text-light-on-surface-variant',
                        )}
                      />
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-light-surface-container-low">
                      <div
                        className={cn(
                          'h-full rounded-full transition duration-fast ease-out',
                          positive ? 'bg-light-primary' : 'bg-light-error',
                        )}
                        style={{ width: `${positive ? Math.max(barWidth, 2) : 0}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>

            <p className="mt-4 border-t border-light-outline-variant pt-3 text-caption leading-4 text-light-on-surface-variant">
              Persentase adalah pangsa tiap komoditas terhadap total laba kotor positif pada
              periode terpilih.
            </p>
          </Card>

          <Card className="p-gutter-md sm:p-gutter-lg">
            <CardHeader
              title="Catatan Evaluasi PPKO"
              subtitle="Insight otomatis dari data periode terpilih"
              icon="lightbulb"
            />

            <ul className="mt-gutter-md flex flex-col">
              {report.notes.map((note) => (
                <li
                  key={note.id}
                  className="flex items-start gap-3 border-b border-light-outline-variant/70 py-3 first:pt-0 last:border-b-0 last:pb-0"
                >
                  <span
                    className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-control',
                      NOTE_STYLES[note.tone],
                    )}
                  >
                    <Icon name={note.icon} size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-label font-semibold leading-5 text-light-on-surface">
                      {note.title}
                    </p>
                    <p className="mt-0.5 text-body-sm leading-5 text-light-on-surface-variant">
                      <NumericText text={note.text} />
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
