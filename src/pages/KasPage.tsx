import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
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
import { RupiahInput } from '../components/ui/RupiahInput';
import { SegmentedTabs } from '../components/ui/SegmentedTabs';
import { Select } from '../components/ui/Select';
import { inputBaseClass, inputErrorClass, numericInputClass } from '../components/ui/formStyles';
import { useApp } from '../context/AppContext';
import { buildProductFinances, getCashFlowSummary } from '../context/selectors';
import {
  DASHBOARD_PERIOD_ID,
  DATE_MAX,
  DATE_MIN,
  DEMO_TODAY,
  EXPENSE_CATEGORIES,
  EXPENSE_CATEGORY_LABELS,
  INCOME_CATEGORIES,
  INCOME_CATEGORY_LABELS,
  PAYMENT_LABELS,
  PAYMENT_METHODS,
} from '../data/masterData';
import type {
  ActionResult,
  ExpenseCategory,
  IncomeCategory,
  PaymentMethod,
  Transaction,
} from '../types';
import { cn } from '../utils/cn';
import { formatDateShort, formatRupiah, parseIntegerInput } from '../utils/format';
import { getPeriodById, sortTransactionsNewestFirst } from '../utils/periods';

type TxMode = 'income' | 'expense';
type HistoryFilter = 'all' | 'income' | 'expense';

interface FormErrors {
  date?: string;
  productId?: string;
  quantity?: string;
  amount?: string;
}

function getTransactionMeta(
  tx: Transaction,
  productNameById: Map<string, string>,
): { title: string; subtitle: string } {
  if (tx.type === 'expense') {
    return {
      title: tx.note ?? EXPENSE_CATEGORY_LABELS[tx.category],
      subtitle: EXPENSE_CATEGORY_LABELS[tx.category],
    };
  }
  if (tx.category === 'sale') {
    const productName = productNameById.get(tx.productId);
    return {
      title: tx.note ?? productName ?? INCOME_CATEGORY_LABELS.sale,
      subtitle: `${INCOME_CATEGORY_LABELS.sale}${productName ? ` · ${productName}` : ''} · ${tx.quantity} unit`,
    };
  }
  return {
    title: tx.note ?? INCOME_CATEGORY_LABELS['other-income'],
    subtitle: INCOME_CATEGORY_LABELS['other-income'],
  };
}

export function KasPage() {
  const { state, recordTransaction } = useApp();
  const [mode, setMode] = useState<TxMode>('income');
  const [date, setDate] = useState(DEMO_TODAY);
  const [incomeCategory, setIncomeCategory] = useState<IncomeCategory>('sale');
  const [expenseCategory, setExpenseCategory] = useState<ExpenseCategory>('distribution');
  const [productId, setProductId] = useState('');
  const [quantityText, setQuantityText] = useState('1');
  const [amount, setAmount] = useState(0);
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; message: string } | null>(
    null,
  );
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>('all');

  const views = useMemo(() => buildProductFinances(state), [state]);
  const productNameById = useMemo(
    () => new Map(state.products.map((product) => [product.id, product.name])),
    [state.products],
  );
  const monthlySummary = useMemo(
    () => getCashFlowSummary(state, getPeriodById(DASHBOARD_PERIOD_ID), views),
    [state, views],
  );

  const sortedTransactions = useMemo(
    () => [...state.transactions].sort(sortTransactionsNewestFirst),
    [state.transactions],
  );
  const historyCounts = useMemo(
    () => ({
      all: state.transactions.length,
      income: state.transactions.filter((tx) => tx.type === 'income').length,
      expense: state.transactions.filter((tx) => tx.type === 'expense').length,
    }),
    [state.transactions],
  );
  const filteredHistory = useMemo(() => {
    if (historyFilter === 'all') return sortedTransactions;
    return sortedTransactions.filter((tx) => tx.type === historyFilter);
  }, [sortedTransactions, historyFilter]);

  const isSaleMode = mode === 'income' && incomeCategory === 'sale';
  const selectedProduct = views.find((view) => view.id === productId);
  const quantity = Number(quantityText) || 0;
  const liveQuantityError =
    isSaleMode && selectedProduct && quantity > selectedProduct.stockQty
      ? `Jumlah melebihi stok tersedia (${selectedProduct.stockQty} ${selectedProduct.unit}).`
      : undefined;

  const dismissFeedback = () => {
    setFeedback(null);
  };

  const clearError = (field: keyof FormErrors) => {
    dismissFeedback();
    setErrors((previous) => {
      if (!(field in previous)) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  };

  const handleModeChange = (nextMode: TxMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setErrors({});
    setFeedback(null);
    setAmount(0);
    setQuantityText('1');
    setProductId('');
    if (nextMode === 'income') setIncomeCategory('sale');
  };

  const handleIncomeCategoryChange = (nextCategory: IncomeCategory) => {
    setIncomeCategory(nextCategory);
    setErrors((previous) => ({ ...previous, productId: undefined, quantity: undefined }));
    setProductId('');
    setQuantityText('1');
    setAmount(0);
    setFeedback(null);
  };

  const handleProductChange = (nextProductId: string) => {
    setProductId(nextProductId);
    clearError('productId');
    clearError('quantity');
    const product = views.find((view) => view.id === nextProductId);
    const qty = Number(quantityText) || 0;
    if (product && qty > 0) setAmount(qty * product.record.sellingPrice);
  };

  const handleQuantityChange = (raw: string) => {
    const nextQuantity = parseIntegerInput(raw);
    setQuantityText(nextQuantity > 0 ? String(nextQuantity) : '');
    clearError('quantity');
    if (selectedProduct && nextQuantity > 0) {
      setAmount(nextQuantity * selectedProduct.record.sellingPrice);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: FormErrors = {};

    if (!date) {
      nextErrors.date = 'Tanggal transaksi wajib diisi.';
    } else if (date < DATE_MIN || date > DATE_MAX) {
      nextErrors.date = 'Tanggal harus berada pada periode 1 Okt–31 Des 2026.';
    }
    if (!amount || amount <= 0) {
      nextErrors.amount = 'Nominal harus lebih dari Rp 0.';
    }
    if (isSaleMode) {
      if (!selectedProduct) nextErrors.productId = 'Pilih produk desa yang terjual.';
      if (!quantityText || !Number.isInteger(quantity) || quantity < 1) {
        nextErrors.quantity = 'Jumlah terjual minimal 1 unit.';
      } else if (selectedProduct && quantity > selectedProduct.stockQty) {
        nextErrors.quantity = `Stok tidak mencukupi. Tersisa ${selectedProduct.stockQty} ${selectedProduct.unit}.`;
      }
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setFeedback({ tone: 'error', message: 'Periksa kembali isian formulir yang ditandai.' });
      return;
    }

    const normalizedNote = note.trim() || undefined;
    let result: ActionResult;

    if (mode === 'expense') {
      result = recordTransaction({
        type: 'expense',
        category: expenseCategory,
        amount,
        method,
        note: normalizedNote,
        date,
      });
    } else if (incomeCategory === 'sale') {
      result = recordTransaction({
        type: 'income',
        category: 'sale',
        productId,
        quantity,
        amount,
        method,
        note: normalizedNote,
        date,
      });
    } else {
      result = recordTransaction({
        type: 'income',
        category: 'other-income',
        amount,
        method,
        note: normalizedNote,
        date,
      });
    }

    if (!result.ok) {
      setFeedback({ tone: 'error', message: result.error });
      return;
    }

    if (mode === 'expense') {
      setFeedback({
        tone: 'success',
        message: `Pengeluaran ${formatRupiah(amount)} berhasil dicatat sebagai beban operasional.`,
      });
    } else if (incomeCategory === 'sale' && selectedProduct) {
      setFeedback({
        tone: 'success',
        message: `Penjualan ${quantity} ${selectedProduct.unit} ${selectedProduct.name} (${formatRupiah(amount)}) berhasil dicatat. Stok berkurang otomatis menjadi ${selectedProduct.stockQty - quantity} ${selectedProduct.unit}.`,
      });
    } else {
      setFeedback({
        tone: 'success',
        message: `Pendapatan lain ${formatRupiah(amount)} berhasil dicatat.`,
      });
    }

    setErrors({});
    setAmount(0);
    setNote('');
    setQuantityText('1');
    if (mode === 'income' && incomeCategory === 'sale') setProductId('');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <PageHeader
        title="Pencatatan Pemasukan & Pengeluaran"
        description="Catat setiap transaksi kas usaha desa. Penjualan produk otomatis mengurangi stok, sedangkan pengeluaran di sini merupakan beban operasional."
      />

      <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <Card className="p-gutter-md sm:p-gutter-lg">
            <CardHeader
              title="Formulir Transaksi"
              subtitle={
                mode === 'income'
                  ? 'Catat penjualan produk desa atau pendapatan lain usaha.'
                  : 'Catat beban operasional usaha di luar komponen biaya produksi.'
              }
              icon="edit_note"
            />

            <form noValidate onSubmit={handleSubmit} className="mt-gutter-lg flex flex-col gap-gutter-md">
              <SegmentedTabs<TxMode>
                options={[
                  { value: 'income', label: 'Pemasukan', icon: 'south_west' },
                  { value: 'expense', label: 'Pengeluaran', icon: 'north_east' },
                ]}
                value={mode}
                onChange={handleModeChange}
                ariaLabel="Jenis transaksi"
                tone={mode === 'expense' ? 'danger' : 'primary'}
                fullWidth
              />

              {mode === 'expense' && (
                <Alert tone="info">
                  Pengeluaran kas di sini adalah <strong>beban operasional</strong>. Biaya bahan baku,
                  kemasan, tenaga kerja, dan listrik/gas produksi dihitung di menu{' '}
                  <Link to="/hpp" className="font-semibold text-light-primary underline underline-offset-2">
                    HPP Produk
                  </Link>
                  .
                </Alert>
              )}

              <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
                <FormField label="Tanggal" htmlFor="kas-date" error={errors.date}>
                  <input
                    id="kas-date"
                    type="date"
                    min={DATE_MIN}
                    max={DATE_MAX}
                    value={date}
                    onChange={(event) => {
                      setDate(event.target.value);
                      clearError('date');
                    }}
                    aria-invalid={Boolean(errors.date)}
                    className={cn(
                      inputBaseClass,
                      'font-mono tabular-nums',
                      errors.date && inputErrorClass,
                    )}
                  />
                </FormField>

                <FormField label="Kategori" htmlFor="kas-category">
                  <Select
                    id="kas-category"
                    value={mode === 'income' ? incomeCategory : expenseCategory}
                    onChange={(event) => {
                      if (mode === 'income') {
                        handleIncomeCategoryChange(event.target.value as IncomeCategory);
                      } else {
                        setExpenseCategory(event.target.value as ExpenseCategory);
                        dismissFeedback();
                      }
                    }}
                  >
                    {mode === 'income'
                      ? INCOME_CATEGORIES.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.label}
                          </option>
                        ))
                      : EXPENSE_CATEGORIES.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.label}
                          </option>
                        ))}
                  </Select>
                </FormField>
              </div>

              {isSaleMode && (
                <div className="rounded-card border border-light-outline-variant bg-light-surface-container-low p-gutter-md">
                  <div className="flex items-center gap-2 text-label font-semibold text-light-on-surface">
                    <Icon name="calculate" size={18} className="text-light-primary" />
                    Helper kalkulator produk desa
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
                    <FormField
                      label="Produk Terjual"
                      htmlFor="kas-product"
                      error={errors.productId}
                    >
                      <Select
                        id="kas-product"
                        value={productId}
                        onChange={(event) => handleProductChange(event.target.value)}
                        hasError={Boolean(errors.productId)}
                      >
                        <option value="">Pilih produk desa…</option>
                        {views.map((view) => (
                          <option key={view.id} value={view.id}>
                            {view.name}
                          </option>
                        ))}
                      </Select>
                    </FormField>

                    <FormField
                      label="Jumlah Terjual"
                      htmlFor="kas-quantity"
                      error={errors.quantity ?? liveQuantityError}
                      hint={
                        selectedProduct ? (
                          <>
                            Stok tersedia{' '}
                            <Mono className="text-light-on-surface">
                              {selectedProduct.stockQty} {selectedProduct.unit}
                            </Mono>{' '}
                            · Harga <Money value={selectedProduct.record.sellingPrice} /> / unit
                          </>
                        ) : (
                          'Pilih produk agar nominal terisi otomatis.'
                        )
                      }
                    >
                      <input
                        id="kas-quantity"
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        value={quantityText}
                        onChange={(event) => handleQuantityChange(event.target.value)}
                        aria-invalid={Boolean(errors.quantity || liveQuantityError)}
                        className={cn(
                          numericInputClass,
                          (errors.quantity || liveQuantityError) && inputErrorClass,
                        )}
                      />
                    </FormField>
                  </div>

                  <p className="mt-3 flex items-start gap-1.5 text-caption leading-4 text-light-on-surface-variant">
                    <Icon name="info" size={14} className="mt-px shrink-0" />
                    Nominal dihitung dari jumlah × harga jual dan tetap dapat disesuaikan. Stok
                    produk dikurangi otomatis setelah transaksi disimpan.
                  </p>
                </div>
              )}

              <FormField
                label="Nominal (Rupiah)"
                htmlFor="kas-amount"
                error={errors.amount}
                hint={
                  isSaleMode
                    ? 'Terisi otomatis dari helper produk — boleh disesuaikan untuk diskon atau tambahan.'
                    : undefined
                }
              >
                <RupiahInput
                  id="kas-amount"
                  value={amount}
                  onValueChange={(value) => {
                    setAmount(value);
                    clearError('amount');
                  }}
                  hasError={Boolean(errors.amount)}
                  placeholder="0"
                />
              </FormField>

              <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
                <FormField label="Metode Kas" htmlFor="kas-method">
                  <Select
                    id="kas-method"
                    value={method}
                    onChange={(event) => setMethod(event.target.value as PaymentMethod)}
                  >
                    {PAYMENT_METHODS.map((paymentMethod) => (
                      <option key={paymentMethod.id} value={paymentMethod.id}>
                        {paymentMethod.label}
                      </option>
                    ))}
                  </Select>
                </FormField>

                <FormField
                  label="Keterangan"
                  htmlFor="kas-note"
                  optional
                  hint="Tampil sebagai catatan pada riwayat transaksi."
                >
                  <input
                    id="kas-note"
                    type="text"
                    maxLength={120}
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder={
                      mode === 'income'
                        ? 'Contoh: Penjualan paket hampers'
                        : 'Contoh: Ongkos kirim ke mitra'
                    }
                    className={inputBaseClass}
                  />
                </FormField>
              </div>

              {feedback && (
                <Alert tone={feedback.tone}>
                  <NumericText text={feedback.message} />
                </Alert>
              )}

              <div className="flex justify-end">
                <Button
                  type="submit"
                  variant={mode === 'expense' ? 'danger' : 'primary'}
                  className="w-full sm:w-auto"
                >
                  <Icon name={mode === 'expense' ? 'remove' : 'add'} size={18} />
                  {mode === 'expense' ? 'Simpan Pengeluaran' : 'Simpan Pemasukan'}
                </Button>
              </div>
            </form>
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-gutter-lg lg:col-span-5">
          <div className="grid grid-cols-2 gap-3 sm:gap-gutter-md">
            <KpiCard
              label="Pemasukan Bulan Ini"
              value={formatRupiah(monthlySummary.totalIncome)}
              icon="south_west"
              accent="primary"
              valueClassName="text-[clamp(0.875rem,2vw,1.125rem)]"
              hint={
                <>
                  Desember 2026 · <Mono>{monthlySummary.incomeCount}</Mono> transaksi
                </>
              }
            />
            <KpiCard
              label="Pengeluaran Bulan Ini"
              value={formatRupiah(monthlySummary.totalExpense)}
              icon="north_east"
              accent="error"
              valueClassName="text-[clamp(0.875rem,2vw,1.125rem)]"
              hint={
                <>
                  Desember 2026 · <Mono>{monthlySummary.expenseCount}</Mono> transaksi
                </>
              }
            />
          </div>

          <Card className="overflow-hidden">
            <div className="flex flex-col gap-gutter-md p-gutter-md pb-gutter-md sm:p-gutter-lg sm:pb-gutter-md">
              <CardHeader
                title="Riwayat Terbaru"
                subtitle={`${state.transactions.length} transaksi tercatat di buku kas`}
                icon="history"
              />
              <SegmentedTabs<HistoryFilter>
                options={[
                  { value: 'all', label: 'Semua', badge: historyCounts.all },
                  { value: 'income', label: 'Masuk', badge: historyCounts.income },
                  { value: 'expense', label: 'Keluar', badge: historyCounts.expense },
                ]}
                value={historyFilter}
                onChange={setHistoryFilter}
                ariaLabel="Filter riwayat transaksi"
                fullWidth
              />
            </div>

            <div className="max-h-[580px] overflow-auto border-t border-light-outline-variant">
              {filteredHistory.length === 0 ? (
                <EmptyState
                  icon="receipt_long"
                  title="Belum ada transaksi"
                  description="Transaksi yang Anda catat akan muncul di riwayat ini."
                />
              ) : (
                <table className="w-full min-w-[600px] border-collapse text-left">
                  <thead className="sticky top-0 z-10 bg-light-surface-container-low">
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
                    {filteredHistory.map((tx) => {
                      const meta = getTransactionMeta(tx, productNameById);
                      return (
                        <tr key={tx.id} className="align-top">
                          <td className="whitespace-nowrap px-4 py-3">
                            <Mono className="text-caption text-light-on-surface-variant">
                              {formatDateShort(tx.date)}
                            </Mono>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-start gap-2.5">
                              <span
                                className={cn(
                                  'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
                                  tx.type === 'income'
                                    ? 'bg-light-surface-variant text-light-primary'
                                    : 'bg-light-error-container text-light-on-error-container',
                                )}
                              >
                                <Icon
                                  name={tx.type === 'income' ? 'south_west' : 'north_east'}
                                  size={15}
                                />
                              </span>
                              <div className="min-w-0">
                                <p className="text-body-sm font-medium leading-5 text-light-on-surface">
                                  <NumericText text={meta.title} />
                                </p>
                                <p className="mt-0.5 text-caption leading-4 text-light-on-surface-variant">
                                  <NumericText text={meta.subtitle} />
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-body-sm text-light-on-surface-variant">
                            {PAYMENT_LABELS[tx.method]}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right">
                            <Money
                              value={tx.type === 'income' ? tx.amount : -tx.amount}
                              signed={tx.type === 'income'}
                              className={cn(
                                'text-body-sm font-semibold',
                                tx.type === 'income' ? 'text-light-primary' : 'text-light-error',
                              )}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
