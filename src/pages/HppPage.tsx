import { useMemo, useRef, useState, type FormEvent } from 'react';
import { Alert } from '../components/ui/Alert';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { FormField } from '../components/ui/FormField';
import { Icon } from '../components/ui/Icon';
import { KpiCard } from '../components/ui/KpiCard';
import { Mono, Money, Percent } from '../components/ui/Numeric';
import { NumericText } from '../components/ui/NumericText';
import { PageHeader } from '../components/ui/PageHeader';
import { RupiahInput } from '../components/ui/RupiahInput';
import { Select } from '../components/ui/Select';
import { numericInputClass } from '../components/ui/formStyles';
import { useApp } from '../context/AppContext';
import { buildProductFinances } from '../context/selectors';
import type { HppInput, HppRecord, ProductFinance } from '../types';
import { calculateHpp, validateHppInput } from '../utils/calculations';
import { cn } from '../utils/cn';
import { formatPercent, formatRupiah, parseIntegerInput } from '../utils/format';

interface HppDraft {
  productId: string;
  batchYield: string;
  materialCost: number;
  packagingCost: number;
  laborCost: number;
  utilityCost: number;
  targetMarginPct: string;
  sellingPrice: number;
}

function formatMarginInput(value: number): string {
  return String(value).replace('.', ',');
}

function toDraft(record: HppRecord): HppDraft {
  return {
    productId: record.productId,
    batchYield: String(record.batchYield),
    materialCost: record.materialCost,
    packagingCost: record.packagingCost,
    laborCost: record.laborCost,
    utilityCost: record.utilityCost,
    targetMarginPct: formatMarginInput(record.targetMarginPct),
    sellingPrice: record.sellingPrice,
  };
}

function parseDecimal(raw: string): number {
  const normalized = raw.replace(',', '.');
  if (!normalized) return 0;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : 0;
}

function sanitizeMarginInput(raw: string): string {
  const normalized = raw.replace('.', ',').replace(/[^\d,]/g, '');
  const [first, ...rest] = normalized.split(',');
  const integerPart = first.slice(0, 3);
  if (rest.length === 0) return integerPart;
  return `${integerPart},${rest.join('').slice(0, 2)}`;
}

export function HppPage() {
  const { state, saveHpp } = useApp();
  const views = useMemo(() => buildProductFinances(state), [state]);
  const initialView = views[0];

  const [selectedProductId, setSelectedProductId] = useState(initialView?.id ?? '');
  const [draft, setDraft] = useState<HppDraft | null>(() =>
    initialView ? toDraft(initialView.record) : null,
  );
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; message: string } | null>(
    null,
  );
  const calculatorRef = useRef<HTMLDivElement>(null);

  const selectedView = views.find((view) => view.id === selectedProductId) ?? views[0];

  const batchYield = parseIntegerInput(draft?.batchYield ?? '');
  const targetMarginPct = parseDecimal(draft?.targetMarginPct ?? '');
  const materialCost = draft?.materialCost ?? 0;
  const packagingCost = draft?.packagingCost ?? 0;
  const laborCost = draft?.laborCost ?? 0;
  const utilityCost = draft?.utilityCost ?? 0;
  const sellingPrice = draft?.sellingPrice ?? 0;

  const calculation = calculateHpp({
    batchYield,
    materialCost,
    packagingCost,
    laborCost,
    utilityCost,
    targetMarginPct,
    sellingPrice,
  });

  const parsedInput: HppInput = {
    productId: selectedProductId,
    batchYield,
    materialCost,
    packagingCost,
    laborCost,
    utilityCost,
    targetMarginPct,
    sellingPrice,
  };
  const validationError = validateHppInput(parsedInput);

  const isDirty = selectedView
    ? batchYield !== selectedView.record.batchYield ||
      materialCost !== selectedView.record.materialCost ||
      packagingCost !== selectedView.record.packagingCost ||
      laborCost !== selectedView.record.laborCost ||
      utilityCost !== selectedView.record.utilityCost ||
      Math.abs(targetMarginPct - selectedView.record.targetMarginPct) > 1e-9 ||
      sellingPrice !== selectedView.record.sellingPrice
    : false;

  const clampedTargetMargin = Math.min(Math.max(targetMarginPct, 0), 99);
  const clampedTargetMarginLabel = formatPercent(
    clampedTargetMargin,
    Number.isInteger(clampedTargetMargin)
      ? 0
      : Number.isInteger(clampedTargetMargin * 10)
        ? 1
        : 2,
  );

  const averageMargin = useMemo(
    () =>
      views.length > 0
        ? views.reduce((sum, view) => sum + view.actualMarginPct, 0) / views.length
        : 0,
    [views],
  );

  const loadProduct = (view: ProductFinance, scrollToCalculator = false) => {
    setSelectedProductId(view.id);
    setDraft(toDraft(view.record));
    setFeedback(null);
    if (scrollToCalculator && typeof window !== 'undefined' && window.innerWidth < 1024) {
      window.requestAnimationFrame(() => {
        calculatorRef.current?.scrollIntoView({ behavior: 'auto', block: 'start' });
      });
    }
  };

  const updateDraft = <K extends keyof HppDraft>(key: K, value: HppDraft[K]) => {
    setDraft((previous) => (previous ? { ...previous, [key]: value } : previous));
    setFeedback(null);
  };

  const handleUseRecommendation = () => {
    if (calculation.recommendedPrice <= 0) return;
    updateDraft('sellingPrice', calculation.recommendedPrice);
  };

  const handleSave = () => {
    if (!isDirty || validationError) return;
    const result = saveHpp(parsedInput);
    if (!result.ok) {
      setFeedback({ tone: 'error', message: result.error });
      return;
    }
    setFeedback({
      tone: 'success',
      message: `HPP ${selectedView?.name ?? 'produk'} berhasil disimpan. Nilai persediaan dan laporan laba-rugi telah diperbarui.`,
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    handleSave();
  };

  if (!draft || !selectedView) {
    return (
      <div className="flex flex-col gap-gutter-lg">
        <PageHeader title="Perhitungan HPP & Harga Jual" />
        <Alert tone="error">Data HPP belum tersedia.</Alert>
      </div>
    );
  }

  const grossIsPositive = calculation.grossProfitPerUnit >= 0;

  return (
    <div className="flex flex-col gap-gutter-lg">
      <PageHeader
        title="Perhitungan HPP & Harga Jual"
        description="Hitung Harga Pokok Produksi per unit dari biaya satu batch, tetapkan target margin, lalu simpan harga jual komoditas desa."
      />

      <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-12">
        <div ref={calculatorRef} className="min-w-0 scroll-mt-20 lg:col-span-7">
          <Card className="p-gutter-md sm:p-gutter-lg">
            <CardHeader
              title="Kalkulator HPP per Batch"
              subtitle="Hasil dihitung langsung dari isian; simpan untuk menerapkan ke seluruh laporan."
              icon="calculate"
              action={
                <Badge tone={isDirty ? 'warning' : 'primary'}>
                  {isDirty ? 'Belum disimpan' : 'Tersimpan'}
                </Badge>
              }
            />

            <form noValidate onSubmit={handleSubmit} className="mt-gutter-lg flex flex-col gap-gutter-md">
              <FormField
                label="Nama Produk"
                htmlFor="hpp-product"
                hint={
                  <>
                    SKU <Mono>{selectedView.sku}</Mono> · Satuan <Mono>{selectedView.unit}</Mono> · Harga
                    jual tersimpan <Money value={selectedView.record.sellingPrice} />
                  </>
                }
              >
                <Select
                  id="hpp-product"
                  value={selectedProductId}
                  onChange={(event) => {
                    const nextView = views.find((view) => view.id === event.target.value);
                    if (nextView) loadProduct(nextView);
                  }}
                >
                  {views.map((view) => (
                    <option key={view.id} value={view.id}>
                      {view.name}
                    </option>
                  ))}
                </Select>
              </FormField>

              <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
                <FormField
                  label="Hasil Batch (unit)"
                  htmlFor="hpp-yield"
                  hint="Jumlah unit produk yang dihasilkan dari satu batch produksi."
                >
                  <input
                    id="hpp-yield"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={draft.batchYield}
                    onChange={(event) => {
                      const next = parseIntegerInput(event.target.value);
                      updateDraft('batchYield', next > 0 ? String(next) : '');
                    }}
                    className={numericInputClass}
                    placeholder="0"
                  />
                </FormField>

                <FormField
                  label="Target Margin (%)"
                  htmlFor="hpp-margin"
                  hint={
                    <>
                      Target margin laba kotor terhadap harga jual (<Mono>0–95%</Mono>).
                    </>
                  }
                >
                  <input
                    id="hpp-margin"
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    value={draft.targetMarginPct}
                    onChange={(event) =>
                      updateDraft('targetMarginPct', sanitizeMarginInput(event.target.value))
                    }
                    className={numericInputClass}
                    placeholder="30"
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
                <FormField label="Bahan Baku (Rp / batch)" htmlFor="hpp-material">
                  <RupiahInput
                    id="hpp-material"
                    value={materialCost}
                    onValueChange={(value) => updateDraft('materialCost', value)}
                  />
                </FormField>
                <FormField label="Kemasan (Rp / batch)" htmlFor="hpp-packaging">
                  <RupiahInput
                    id="hpp-packaging"
                    value={packagingCost}
                    onValueChange={(value) => updateDraft('packagingCost', value)}
                  />
                </FormField>
                <FormField label="Tenaga Kerja (Rp / batch)" htmlFor="hpp-labor">
                  <RupiahInput
                    id="hpp-labor"
                    value={laborCost}
                    onValueChange={(value) => updateDraft('laborCost', value)}
                  />
                </FormField>
                <FormField label="Listrik / Gas (Rp / batch)" htmlFor="hpp-utility">
                  <RupiahInput
                    id="hpp-utility"
                    value={utilityCost}
                    onValueChange={(value) => updateDraft('utilityCost', value)}
                  />
                </FormField>
              </div>

              <FormField label="Harga Jual Ditetapkan (Rp / unit)" htmlFor="hpp-price">
                <RupiahInput
                  id="hpp-price"
                  value={sellingPrice}
                  onValueChange={(value) => updateDraft('sellingPrice', value)}
                />
              </FormField>

              <div
                aria-live="polite"
                className="grid grid-cols-1 gap-3 rounded-card border border-light-outline-variant bg-light-surface-container-low p-gutter-md sm:grid-cols-3"
              >
                <div className="min-w-0">
                  <p className="text-caption font-semibold uppercase tracking-wide text-light-on-surface-variant">
                    Total Biaya Batch
                  </p>
                  <p className="mt-1.5 whitespace-nowrap font-mono text-title font-semibold tabular-nums leading-tight text-light-on-surface">
                    {formatRupiah(calculation.totalBatchCost)}
                  </p>
                </div>
                <div className="min-w-0 border-t border-light-outline-variant pt-3 sm:border-l sm:border-t-0 sm:pl-gutter-md sm:pt-0">
                  <p className="text-caption font-semibold uppercase tracking-wide text-light-on-surface-variant">
                    HPP per Unit
                  </p>
                  <p className="mt-1.5 whitespace-nowrap font-mono text-title font-semibold tabular-nums leading-tight text-light-on-surface">
                    {formatRupiah(calculation.hppPerUnit)}
                  </p>
                </div>
                <div className="min-w-0 border-t border-light-outline-variant pt-3 sm:border-l sm:border-t-0 sm:pl-gutter-md sm:pt-0">
                  <p className="text-caption font-semibold uppercase tracking-wide text-light-on-surface-variant">
                    Laba Kotor per Unit (%)
                  </p>
                  <p
                    className={cn(
                      'mt-1.5 whitespace-nowrap font-mono text-title font-semibold tabular-nums leading-tight',
                      grossIsPositive ? 'text-light-primary' : 'text-light-error',
                    )}
                  >
                    {formatRupiah(calculation.grossProfitPerUnit)}{' '}
                    <span className="text-body-sm font-semibold">
                      ({formatPercent(calculation.actualMarginPct)})
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 rounded-card border border-light-outline-variant p-gutter-md sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-label font-semibold text-light-on-surface">
                    Rekomendasi Harga Jual
                  </p>
                  <p className="mt-0.5 text-body-sm text-light-on-surface-variant">
                    Margin target{' '}
                    <Mono>{clampedTargetMarginLabel}</Mono> →{' '}
                    <Money
                      value={calculation.recommendedPrice}
                      className="font-semibold text-light-on-surface"
                    />{' '}
                    <span className="text-caption">
                      (pembulatan ke atas kelipatan <Mono>Rp 500</Mono>)
                    </span>
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleUseRecommendation}
                  disabled={calculation.recommendedPrice <= 0}
                  className="w-full sm:w-auto sm:shrink-0"
                >
                  <Icon name="auto_fix_high" size={18} />
                  Pakai Rekomendasi Harga
                </Button>
              </div>

              {validationError && (
                <p className="flex items-start gap-1.5 text-caption leading-4 text-light-error">
                  <Icon name="error" size={15} className="mt-px shrink-0" />
                  <span>
                    <NumericText text={validationError} />
                  </span>
                </p>
              )}

              {feedback && (
                <Alert tone={feedback.tone}>
                  <NumericText text={feedback.message} />
                </Alert>
              )}

              <div className="flex flex-col gap-gutter-md border-t border-light-outline-variant pt-gutter-md sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-md text-caption leading-4 text-light-on-surface-variant">
                  Perubahan yang disimpan otomatis menghitung ulang HPP, nilai persediaan, dan
                  laporan laba-rugi.
                </p>
                <Button
                  type="submit"
                  disabled={!isDirty || Boolean(validationError)}
                  className="w-full sm:w-auto sm:shrink-0"
                >
                  <Icon name="save" size={18} />
                  Simpan Perubahan HPP
                </Button>
              </div>
            </form>
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-gutter-lg lg:col-span-5">
          <div className="grid grid-cols-2 gap-3 sm:gap-gutter-md">
            <KpiCard
              label="Rata-rata Margin"
              value={formatPercent(averageMargin)}
              icon="percent"
              accent={averageMargin >= 0 ? 'primary' : 'error'}
              valueClassName="text-[clamp(1.25rem,2.4vw,1.75rem)]"
              hint={`Rata-rata aktual ${views.length} komoditas`}
            />
            <KpiCard
              label="Komoditas Terdaftar"
              value={`${views.length}`}
              icon="inventory_2"
              accent="secondary"
              valueClassName="text-[clamp(1.25rem,2.4vw,1.75rem)]"
              hint="Komoditas desa dalam daftar HPP"
            />
          </div>

          <Card className="overflow-hidden">
            <div className="p-gutter-md pb-gutter-md sm:p-gutter-lg sm:pb-gutter-md">
              <CardHeader
                title="Daftar HPP Komoditas Desa"
                subtitle="Klik baris untuk memuat ulang data produk ke kalkulator."
                icon="list_alt"
              />
            </div>

            <div className="overflow-x-auto border-t border-light-outline-variant">
              <table className="w-full min-w-[540px] border-collapse text-left">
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
                  {views.map((view) => {
                    const isSelected = view.id === selectedProductId;
                    return (
                      <tr
                        key={view.id}
                        tabIndex={0}
                        onClick={() => loadProduct(view, true)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            loadProduct(view, true);
                          }
                        }}
                        title={`Muat ${view.name} ke kalkulator`}
                        className={cn(
                          'cursor-pointer align-middle outline-none transition duration-fast ease-out hover:bg-light-surface-container-low focus-visible:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-light-primary',
                          isSelected && 'bg-light-surface-variant/60 hover:bg-light-surface-variant/70',
                        )}
                      >
                        <td
                          className={cn(
                            'border-l-2 px-4 py-3',
                            isSelected ? 'border-light-primary' : 'border-transparent',
                          )}
                        >
                          <p className="text-body-sm font-semibold leading-5 text-light-on-surface">
                            {view.name}
                          </p>
                          <Mono className="mt-0.5 block text-caption text-light-on-surface-variant">
                            {view.sku}
                          </Mono>
                          {isSelected && (
                            <span className="mt-1 inline-flex items-center gap-1 text-caption font-semibold text-light-primary">
                              <Icon name="edit" size={13} />
                              Dimuat di kalkulator
                            </span>
                          )}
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
                              view.actualMarginPct >= 0 ? 'text-light-primary' : 'text-light-error',
                            )}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="border-t border-light-outline-variant bg-light-surface-container-low px-4 py-3 text-caption text-light-on-surface-variant sm:px-gutter-lg">
              Harga jual dan HPP pada tabel merupakan nilai tersimpan. Margin dihitung dari harga
              jual dikurangi HPP per unit.
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
