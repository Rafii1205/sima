import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react';
import type {
  ActionResult,
  AppState,
  ExpenseTx,
  HppInput,
  HppRecord,
  NewTransactionInput,
  OtherIncomeTx,
  ProductSaleTx,
  StockMovement,
  StockSource,
} from '../types';
import { validateHppInput } from '../utils/calculations';
import { appReducer, loadInitialState, STORAGE_KEY } from './appReducer';

interface AdjustStockOptions {
  note?: string;
  source?: Extract<StockSource, 'quick-adjust' | 'restock'>;
}

export interface AppContextValue {
  state: AppState;
  recordTransaction(input: NewTransactionInput): ActionResult;
  adjustStock(productId: string, delta: number, options?: AdjustStockOptions): ActionResult;
  saveHpp(input: HppInput): ActionResult;
  resetData(): void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeNote(note?: string): string | undefined {
  const trimmed = note?.trim();
  return trimmed ? trimmed : undefined;
}

const fail = (error: string): ActionResult => ({ ok: false, error });

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, undefined, loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Penyimpanan lokal tidak tersedia — aplikasi tetap berjalan di memori.
    }
  }, [state]);

  const recordTransaction = useCallback(
    (input: NewTransactionInput): ActionResult => {
      if (!input.date) return fail('Tanggal transaksi wajib diisi.');
      const amount = Math.round(input.amount);
      if (!Number.isFinite(amount) || amount <= 0) {
        return fail('Nominal transaksi harus lebih dari Rp 0.');
      }

      const createdAt = new Date().toISOString();
      const note = normalizeNote(input.note);

      if (input.type === 'income') {
        if (input.category === 'sale') {
          const product = state.products.find((item) => item.id === input.productId);
          if (!product) return fail('Produk yang dipilih tidak ditemukan.');
          if (!Number.isInteger(input.quantity) || input.quantity <= 0) {
            return fail('Jumlah produk terjual harus bilangan bulat minimal 1.');
          }
          if (input.quantity > product.stockQty) {
            return fail(
              `Stok ${product.name} tidak mencukupi. Tersisa ${product.stockQty} ${product.unit}.`,
            );
          }

          const tx: ProductSaleTx = {
            id: createId('trx'),
            type: 'income',
            category: 'sale',
            productId: input.productId,
            quantity: input.quantity,
            amount,
            method: input.method,
            note,
            date: input.date,
            createdAt,
          };
          const movement: StockMovement = {
            id: createId('mov'),
            productId: product.id,
            delta: -input.quantity,
            note: note ?? `Penjualan ${product.name}`,
            source: 'sale',
            createdAt,
          };

          dispatch({ type: 'ADD_TRANSACTION', payload: { tx, movement } });
          return { ok: true };
        }

        const tx: OtherIncomeTx = {
          id: createId('trx'),
          type: 'income',
          category: 'other-income',
          amount,
          method: input.method,
          note,
          date: input.date,
          createdAt,
        };
        dispatch({ type: 'ADD_TRANSACTION', payload: { tx } });
        return { ok: true };
      }

      const tx: ExpenseTx = {
        id: createId('trx'),
        type: 'expense',
        category: input.category,
        amount,
        method: input.method,
        note,
        date: input.date,
        createdAt,
      };
      dispatch({ type: 'ADD_TRANSACTION', payload: { tx } });
      return { ok: true };
    },
    [state.products],
  );

  const adjustStock = useCallback(
    (productId: string, delta: number, options?: AdjustStockOptions): ActionResult => {
      const product = state.products.find((item) => item.id === productId);
      if (!product) return fail('Produk tidak ditemukan.');
      if (!Number.isInteger(delta) || delta === 0) {
        return fail('Jumlah penyesuaian stok harus bilangan bulat dan tidak nol.');
      }
      if (product.stockQty + delta < 0) {
        return fail(
          `Stok ${product.name} tidak dapat dikurangi melebihi jumlah tersedia (${product.stockQty} ${product.unit}).`,
        );
      }

      const source = options?.source ?? 'quick-adjust';
      const note =
        normalizeNote(options?.note) ??
        (source === 'restock'
          ? `Stok masuk ${product.name}`
          : delta > 0
            ? 'Penyesuaian cepat (+)'
            : 'Penyesuaian cepat (-)');

      dispatch({
        type: 'ADJUST_STOCK',
        payload: {
          productId,
          delta,
          note,
          source,
          movementId: createId('mov'),
          createdAt: new Date().toISOString(),
        },
      });
      return { ok: true };
    },
    [state.products],
  );

  const saveHpp = useCallback(
    (input: HppInput): ActionResult => {
      if (!state.products.some((product) => product.id === input.productId)) {
        return fail('Produk tidak ditemukan.');
      }
      const validationError = validateHppInput(input);
      if (validationError) return fail(validationError);

      const record: HppRecord = { ...input, updatedAt: new Date().toISOString() };
      dispatch({ type: 'SAVE_HPP', payload: record });
      return { ok: true };
    },
    [state.products],
  );

  const resetData = useCallback(() => {
    dispatch({ type: 'RESET_STATE' });
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({ state, recordTransaction, adjustStock, saveHpp, resetData }),
    [state, recordTransaction, adjustStock, saveHpp, resetData],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp harus digunakan di dalam AppProvider.');
  }
  return context;
}
