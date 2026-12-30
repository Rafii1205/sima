import { createInitialState } from '../data/initialData';
import type { AppAction, AppState, StockMovement } from '../types';

export const STORAGE_KEY = 'Sima:state:v1';

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'ADD_TRANSACTION': {
      const { tx, movement } = action.payload;
      return {
        ...state,
        transactions: [tx, ...state.transactions],
        products: movement
          ? state.products.map((product) =>
              product.id === movement.productId
                ? { ...product, stockQty: Math.max(0, product.stockQty + movement.delta) }
                : product,
            )
          : state.products,
        stockMovements: movement ? [movement, ...state.stockMovements] : state.stockMovements,
      };
    }

    case 'ADJUST_STOCK': {
      const { productId, delta, note, source, movementId, createdAt } = action.payload;
      const target = state.products.find((product) => product.id === productId);
      if (!target) return state;

      const movement: StockMovement = {
        id: movementId,
        productId,
        delta,
        note,
        source,
        createdAt,
      };

      return {
        ...state,
        products: state.products.map((product) =>
          product.id === productId
            ? { ...product, stockQty: Math.max(0, product.stockQty + delta) }
            : product,
        ),
        stockMovements: [movement, ...state.stockMovements],
      };
    }

    case 'SAVE_HPP': {
      const record = action.payload;
      const exists = state.hppRecords.some((item) => item.productId === record.productId);
      return {
        ...state,
        hppRecords: exists
          ? state.hppRecords.map((item) =>
              item.productId === record.productId ? record : item,
            )
          : [...state.hppRecords, record],
      };
    }

    case 'RESET_STATE':
      return createInitialState();

    default:
      return state;
  }
}

function isPersistedState(value: unknown): value is AppState {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<AppState>;
  return (
    Array.isArray(candidate.products) &&
    candidate.products.length > 0 &&
    candidate.products.every(
      (product) =>
        product &&
        typeof product.id === 'string' &&
        typeof product.name === 'string' &&
        typeof product.stockQty === 'number' &&
        typeof product.minStock === 'number',
    ) &&
    Array.isArray(candidate.hppRecords) &&
    candidate.hppRecords.every(
      (record) =>
        record && typeof record.productId === 'string' && typeof record.sellingPrice === 'number',
    ) &&
    Array.isArray(candidate.transactions) &&
    Array.isArray(candidate.stockMovements)
  );
}

export function loadInitialState(): AppState {
  if (typeof window === 'undefined') return createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed: unknown = JSON.parse(raw);
    return isPersistedState(parsed) ? parsed : createInitialState();
  } catch {
    return createInitialState();
  }
}
