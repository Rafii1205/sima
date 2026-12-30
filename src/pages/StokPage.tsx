import { useMemo, useState, type FormEvent } from 'react';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { FormField } from '../components/ui/FormField';
import { Icon } from '../components/ui/Icon';
import { KpiCard } from '../components/ui/KpiCard';
import { Mono, Money } from '../components/ui/Numeric';
import { NumericText } from '../components/ui/NumericText';
import { PageHeader } from '../components/ui/PageHeader';
import { SegmentedTabs } from '../components/ui/SegmentedTabs';
import { Select } from '../components/ui/Select';
import { StatusBadge } from '../components/ui/StatusBadge';
import { inputBaseClass, inputErrorClass, numericInputClass } from '../components/ui/formStyles';
import { useApp } from '../context/AppContext';
import { buildProductFinances, getStockOverview } from '../context/selectors';
import type { StockStatus } from '../types';
import { cn } from '../utils/cn';
import { formatNumber, formatRupiah, parseIntegerInput } from '../utils/format';

type StockFilter = 'all' | StockStatus;

interface RestockErrors {
  productId?: string;
  qty?: string;
}

export function StokPage() {
  const { state, adjustStock } = useApp();
  const views = useMemo(() => buildProductFinances(state), [state]);
  const stock = useMemo(() => getStockOverview(views), [views]);

  const [filter, setFilter] = useState<StockFilter>('all');
  const [restockProductId, setRestockProductId] = useState(() => {
    const critical = views.find((view) => view.status === 'kritis');
    return critical?.id ?? views[0]?.id ?? '';
  });
  const [qtyText, setQtyText] = useState('');
  const [batchNote, setBatchNote] = useState('');
  const [errors, setErrors] = useState<RestockErrors>({});
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; message: string } | null>(
    null,
  );
  const [adjustError, setAdjustError] = useState<string | null>(null);

  const counts: Record<StockFilter, number> = {
    all: views.length,
    aman: stock.safeCount,
    menipis: stock.lowCount,
    kritis: stock.criticalCount,
  };
  const filteredViews = filter === 'all' ? views : views.filter((view) => view.status === filter);

  const restockProduct = views.find((view) => view.id === restockProductId);
  const restockQty = parseIntegerInput(qtyText);

  const clearError = (field: keyof RestockErrors) => {
    setErrors((previous) => {
      if (!(field in previous)) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  };

  const handleQuickAdjust = (productId: string, delta: number) => {
    const result = adjustStock(productId, delta);
    setAdjustError(result.ok ? null : result.error);
    setFeedback(null);
  };

  const handleRestockSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: RestockErrors = {};
    if (!restockProduct) nextErrors.productId = 'Pilih produk yang akan ditambah stoknya.';
    if (!qtyText || restockQty < 1) nextErrors.qty = 'Jumlah tambahan minimal 1 unit.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setFeedback({ tone: 'error', message: 'Periksa kembali isian stok masuk.' });
      return;
    }
    if (!restockProduct) return;

    const result = adjustStock(restockProductId, restockQty, {
      note: batchNote.trim() || undefined,
      source: 'restock',
    });
    if (!result.ok) {
      setFeedback({ tone: 'error', message: result.error });
      return;
    }

    setFeedback({
      tone: 'success',
      message: `Stok ${restockProduct.name} bertambah ${formatNumber(restockQty)} ${restockProduct.unit}. Total stok kini ${formatNumber(restockProduct.stockQty + restockQty)} ${restockProduct.unit}.`,
    });
    setQtyText('');
    setBatchNote('');
    setErrors({});
    setAdjustError(null);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <PageHeader
        title="Manajemen Stok Barang"
        description="Pantau persediaan komoditas desa, nilai persediaan berdasarkan HPP, dan lakukan restok sebelum stok menipis."
      />

      <section
        aria-label="Indikator stok barang"
        className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-gutter-md lg:gap-gutter-lg"
      >
        <KpiCard
          label="Total Komoditas Aktif"
          value={`${stock.totalProducts}`}
          icon="inventory_2"
          accent="neutral"
          valueClassName="text-[clamp(1.25rem,2.2vw,1.75rem)]"
          hint={
            <>
              <Mono>{stock.safeCount}</Mono> aman · <Mono>{stock.lowCount}</Mono> menipis ·{' '}
              <Mono>{stock.criticalCount}</Mono> kritis
            </>
          }
        />
        <KpiCard
          label="Perlu Restok Segera"
          value={`${stock.restockCount}`}
          icon="priority_high"
          accent={stock.restockCount > 0 ? 'secondary' : 'primary'}
          valueClassName="text-[clamp(1.25rem,2.2vw,1.75rem)]"
          hint={
            <>
              <Mono>{stock.criticalCount}</Mono> kritis · <Mono>{stock.lowCount}</Mono> menipis
            </>
          }
        />
        <KpiCard
          label="Nilai Persediaan (HPP)"
          value={formatRupiah(stock.inventoryValue)}
          icon="account_balance_wallet"
          accent="primary"
          valueClassName="text-[clamp(1.25rem,2.2vw,1.75rem)]"
          hint="Stok saat ini × HPP per unit"
        />
      </section>

      <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          <Card className="overflow-hidden">
            <div className="flex flex-col gap-gutter-md p-gutter-md sm:p-gutter-lg">
              <CardHeader
                title="Daftar Stok Komoditas"
                subtitle="Penyesuaian cepat mengubah status dan nilai persediaan secara otomatis."
                icon="inventory_2"
              />
              <SegmentedTabs<StockFilter>
                options={[
                  { value: 'all', label: 'Semua', badge: counts.all },
                  { value: 'aman', label: 'Aman', badge: counts.aman },
                  { value: 'menipis', label: 'Menipis', badge: counts.menipis },
                  { value: 'kritis', label: 'Kritis', badge: counts.kritis },
                ]}
                value={filter}
                onChange={setFilter}
                ariaLabel="Filter status stok"
              />
              {adjustError && (
                <Alert tone="error">
                  <NumericText text={adjustError} />
                </Alert>
              )}
            </div>

            <div className="overflow-x-auto border-t border-light-outline-variant">
              <table className="w-full min-w-[680px] border-collapse text-left">
                <thead className="bg-light-surface-container-low">
                  <tr>
                    <th scope="col" className="px-3 py-3 text-caption font-semibold uppercase tracking-wide text-light-on-surface-variant sm:px-4">
                      Komoditas
                    </th>
                    <th scope="col" className="whitespace-nowrap px-3 py-3 text-right text-caption font-semibold uppercase tracking-wide text-light-on-surface-variant sm:px-4">
                      Stok Saat Ini
                    </th>
                    <th scope="col" className="whitespace-nowrap px-3 py-3 text-right text-caption font-semibold uppercase tracking-wide text-light-on-surface-variant sm:px-4">
                      Batas Aman
                    </th>
                    <th scope="col" className="whitespace-nowrap px-3 py-3 text-right text-caption font-semibold uppercase tracking-wide text-light-on-surface-variant sm:px-4">
                      Nilai HPP
                    </th>
                    <th scope="col" className="whitespace-nowrap px-3 py-3 text-center text-caption font-semibold uppercase tracking-wide text-light-on-surface-variant sm:px-4">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant/70">
                  {filteredViews.length === 0 ? (
                    <tr>
                      <td colSpan={5}>
                        <EmptyState
                          icon="inventory_2"
                          title="Tidak ada komoditas"
                          description="Belum ada komoditas dengan status stok tersebut saat ini."
                          action={
                            <Button variant="outline" size="sm" onClick={() => setFilter('all')}>
                              Tampilkan Semua
                            </Button>
                          }
                        />
                      </td>
                    </tr>
                  ) : (
                    filteredViews.map((view) => (
                      <tr key={view.id} className="align-middle">
                        <td className="px-3 py-3.5 sm:px-4">
                          <p className="text-body-sm font-semibold leading-5 text-light-on-surface">
                            {view.name}
                          </p>
                          <Mono className="mt-0.5 block text-caption text-light-on-surface-variant">
                            {view.sku}
                          </Mono>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5 sm:px-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              variant="outline"
                              size="xs"
                              onClick={() => handleQuickAdjust(view.id, -1)}
                              disabled={view.stockQty <= 0}
                              aria-label={`Kurangi stok ${view.name} sebanyak 1 ${view.unit}`}
                              title="Kurangi 1 unit"
                            >
                              <Icon name="remove" size={16} />
                            </Button>
                            <span className="min-w-[56px] text-center">
                              <Mono className="text-body font-semibold text-light-on-surface">
                                {view.stockQty}
                              </Mono>{' '}
                              <span className="text-caption text-light-on-surface-variant">
                                {view.unit}
                              </span>
                            </span>
                            <Button
                              variant="outline"
                              size="xs"
                              onClick={() => handleQuickAdjust(view.id, 1)}
                              aria-label={`Tambah stok ${view.name} sebanyak 1 ${view.unit}`}
                              title="Tambah 1 unit"
                            >
                              <Icon name="add" size={16} />
                            </Button>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5 text-right sm:px-4">
                          <Mono className="text-body-sm text-light-on-surface">
                            {view.minStock}
                          </Mono>{' '}
                          <span className="text-caption text-light-on-surface-variant">
                            {view.unit}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5 text-right sm:px-4">
                          <Money
                            value={view.inventoryValue}
                            className="block text-body-sm font-semibold text-light-on-surface"
                          />
                          <span className="mt-0.5 block text-caption text-light-on-surface-variant">
                            @ <Money value={view.hppPerUnit} className="text-caption text-light-error" />
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5 text-center sm:px-4">
                          <StatusBadge status={view.status} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="border-t border-light-outline-variant bg-light-surface-container-low px-4 py-3 text-caption leading-4 text-light-on-surface-variant sm:px-gutter-lg">
              Status otomatis: Kritis bila qty <Mono>≤ 3</Mono>, Menipis bila qty <Mono>&lt; batas aman</Mono>,
              dan Stok Aman bila qty <Mono>≥ batas aman</Mono>. Nilai HPP = stok × HPP per unit.
            </div>
          </Card>
        </div>

        <div className="min-w-0 lg:col-span-4">
          <Card className="p-gutter-md sm:p-gutter-lg lg:sticky lg:top-20">
            <CardHeader
              title="Catat Stok Masuk"
              subtitle="Tambah persediaan dari batch produksi atau pembelian."
              icon="add_box"
            />

            <form noValidate onSubmit={handleRestockSubmit} className="mt-gutter-lg flex flex-col gap-gutter-md">
              <FormField
                label="Pilih Produk"
                htmlFor="stok-product"
                error={errors.productId}
                hint={
                  restockProduct ? (
                    <>
                      Stok saat ini{' '}
                      <Mono className="text-light-on-surface">
                        {restockProduct.stockQty} {restockProduct.unit}
                      </Mono>{' '}
                      · Batas aman <Mono>{restockProduct.minStock}</Mono>
                    </>
                  ) : undefined
                }
              >
                <Select
                  id="stok-product"
                  value={restockProductId}
                  onChange={(event) => {
                    setRestockProductId(event.target.value);
                    clearError('productId');
                    setFeedback(null);
                  }}
                  hasError={Boolean(errors.productId)}
                >
                  {views.map((view) => (
                    <option key={view.id} value={view.id}>
                      {view.name}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField
                label="Jumlah Tambahan"
                htmlFor="stok-qty"
                error={errors.qty}
                hint="Masukkan jumlah unit utuh."
              >
                <input
                  id="stok-qty"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={qtyText}
                  placeholder="0"
                  onChange={(event) => {
                    const next = parseIntegerInput(event.target.value);
                    setQtyText(next > 0 ? String(next) : '');
                    clearError('qty');
                    setFeedback(null);
                  }}
                  aria-invalid={Boolean(errors.qty)}
                  className={cn(numericInputClass, errors.qty && inputErrorClass)}
                />
              </FormField>

              <FormField
                label="Keterangan Batch"
                htmlFor="stok-note"
                optional
                hint="Contoh: Batch produksi 30 Desember."
              >
                <input
                  id="stok-note"
                  type="text"
                  maxLength={120}
                  value={batchNote}
                  onChange={(event) => setBatchNote(event.target.value)}
                  placeholder="Nama atau nomor batch"
                  className={inputBaseClass}
                />
              </FormField>

              {restockProduct && restockQty > 0 && (
                <div className="rounded-card border border-light-outline-variant bg-light-surface-container-low px-3 py-2.5 text-caption leading-4 text-light-on-surface-variant">
                  Setelah dicatat, stok{' '}
                  <span className="font-medium text-light-on-surface">{restockProduct.name}</span>{' '}
                  menjadi{' '}
                  <Mono className="font-semibold text-light-on-surface">
                    {restockProduct.stockQty + restockQty} {restockProduct.unit}
                  </Mono>
                  .
                </div>
              )}

              {feedback && (
                <Alert tone={feedback.tone}>
                  <NumericText text={feedback.message} />
                </Alert>
              )}

              <Button type="submit" className="w-full">
                <Icon name="add_box" size={18} />
                Tambah Stok
              </Button>
            </form>

            <div className="mt-gutter-lg rounded-card border border-light-outline-variant bg-light-surface-container-low p-gutter-md">
              <div className="flex items-center gap-2 text-label font-semibold text-light-on-surface">
                <Icon name="rule" size={18} className="text-light-primary" />
                Aturan Status Stok Otomatis
              </div>
              <ul className="mt-3 flex flex-col gap-2.5 text-caption leading-4 text-light-on-surface-variant">
                <li className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-light-error" aria-hidden="true" />
                    Kritis
                  </span>
                  <Mono className="text-light-on-surface">qty ≤ 3</Mono>
                </li>
                <li className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2">
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-light-on-secondary-container"
                      aria-hidden="true"
                    />
                    Menipis
                  </span>
                  <Mono className="text-light-on-surface">qty &lt; batas aman</Mono>
                </li>
                <li className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-light-primary" aria-hidden="true" />
                    Stok Aman
                  </span>
                  <Mono className="text-light-on-surface">qty ≥ batas aman</Mono>
                </li>
              </ul>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
