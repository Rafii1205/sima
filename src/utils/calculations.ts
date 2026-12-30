import type { HppCalculation, HppInput, HppRecord, Product, StockStatus } from '../types';

export const MAX_TARGET_MARGIN = 95;

export interface HppCostShape {
  batchYield: number;
  materialCost: number;
  packagingCost: number;
  laborCost: number;
  utilityCost: number;
  targetMarginPct: number;
  sellingPrice: number;
}

export function calculateHpp(input: HppCostShape): HppCalculation {
  const costs = [input.materialCost, input.packagingCost, input.laborCost, input.utilityCost].map(
    (cost) => (Number.isFinite(cost) && cost > 0 ? cost : 0),
  );
  const totalBatchCost = costs.reduce((sum, cost) => sum + cost, 0);
  const batchYield = Number.isFinite(input.batchYield) && input.batchYield > 0 ? input.batchYield : 0;
  const hppPerUnit = batchYield > 0 ? totalBatchCost / batchYield : 0;
  const sellingPrice = Number.isFinite(input.sellingPrice) && input.sellingPrice > 0 ? input.sellingPrice : 0;
  const grossProfitPerUnit = sellingPrice - hppPerUnit;
  const actualMarginPct = sellingPrice > 0 ? (grossProfitPerUnit / sellingPrice) * 100 : 0;

  const margin = Math.min(Math.max(Number.isFinite(input.targetMarginPct) ? input.targetMarginPct : 0, 0), 99);
  const rawPrice = hppPerUnit > 0 ? hppPerUnit / (1 - margin / 100) : 0;
  const recommendedPrice = rawPrice > 0 ? Math.ceil(rawPrice / 500) * 500 : 0;

  return {
    totalBatchCost,
    hppPerUnit,
    grossProfitPerUnit,
    actualMarginPct,
    recommendedPrice,
  };
}

/** Rekomendasi harga dibulatkan ke atas kelipatan Rp 500 */
export function recommendSellingPrice(hppPerUnit: number, targetMarginPct: number): number {
  if (!Number.isFinite(hppPerUnit) || hppPerUnit <= 0) return 0;
  const margin = Math.min(Math.max(Number.isFinite(targetMarginPct) ? targetMarginPct : 0, 0), 99);
  const rawPrice = hppPerUnit / (1 - margin / 100);
  return Math.ceil(rawPrice / 500) * 500;
}

export function getStockStatus(stockQty: number, minStock: number): StockStatus {
  if (stockQty <= 3) return 'kritis';
  if (stockQty < minStock) return 'menipis';
  return 'aman';
}

export function validateHppInput(input: HppInput | HppRecord): string | null {
  if (!Number.isFinite(input.batchYield) || input.batchYield < 1) {
    return 'Hasil batch harus minimal 1 unit.';
  }
  const costs = [input.materialCost, input.packagingCost, input.laborCost, input.utilityCost];
  if (costs.some((cost) => !Number.isFinite(cost) || cost < 0)) {
    return 'Seluruh komponen biaya tidak boleh negatif.';
  }
  if (costs.every((cost) => cost === 0)) {
    return 'Isi minimal satu komponen biaya produksi.';
  }
  if (!Number.isFinite(input.targetMarginPct) || input.targetMarginPct < 0 || input.targetMarginPct > MAX_TARGET_MARGIN) {
    return `Target margin harus berada di antara 0% dan ${MAX_TARGET_MARGIN}%.`;
  }
  if (!Number.isFinite(input.sellingPrice) || input.sellingPrice <= 0) {
    return 'Harga jual ditetapkan harus lebih dari Rp 0.';
  }
  return null;
}

export function buildProductFinanceBase(product: Product, record: HppRecord): {
  record: HppRecord;
  totalBatchCost: number;
  hppPerUnit: number;
  grossProfitPerUnit: number;
  actualMarginPct: number;
  recommendedPrice: number;
  inventoryValue: number;
  status: StockStatus;
} {
  const calculation = calculateHpp(record);
  return {
    record,
    totalBatchCost: calculation.totalBatchCost,
    hppPerUnit: calculation.hppPerUnit,
    grossProfitPerUnit: calculation.grossProfitPerUnit,
    actualMarginPct: calculation.actualMarginPct,
    recommendedPrice: calculation.recommendedPrice,
    inventoryValue: product.stockQty * calculation.hppPerUnit,
    status: getStockStatus(product.stockQty, product.minStock),
  };
}
