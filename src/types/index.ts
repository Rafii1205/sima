export type PaymentMethod = 'cash' | 'bank' | 'qris';

export type IncomeCategory = 'sale' | 'other-income';
export type ExpenseCategory =
  | 'distribution'
  | 'operations'
  | 'marketing'
  | 'utilities'
  | 'other-expense';

export type TransactionType = 'income' | 'expense';
export type StockStatus = 'aman' | 'menipis' | 'kritis';
export type StockSource = 'quick-adjust' | 'restock' | 'sale';
export type PeriodId = '2026-12' | '2026-11' | '2026-Q4';

export interface CategoryOption<T extends string> {
  id: T;
  label: string;
  icon: string;
}

export interface ReportPeriod {
  id: PeriodId;
  label: string;
  shortLabel: string;
  startDate: string;
  endDate: string;
  kind: 'month' | 'quarter';
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  unit: string;
  stockQty: number;
  minStock: number;
}

export interface HppRecord {
  productId: string;
  batchYield: number;
  materialCost: number;
  packagingCost: number;
  laborCost: number;
  utilityCost: number;
  targetMarginPct: number;
  sellingPrice: number;
  updatedAt: string;
}

export type HppInput = Omit<HppRecord, 'updatedAt'>;

export interface HppCalculation {
  totalBatchCost: number;
  hppPerUnit: number;
  grossProfitPerUnit: number;
  actualMarginPct: number;
  recommendedPrice: number;
}

interface TransactionBase {
  id: string;
  date: string;
  amount: number;
  method: PaymentMethod;
  note?: string;
  createdAt: string;
}

export interface ProductSaleTx extends TransactionBase {
  type: 'income';
  category: 'sale';
  productId: string;
  quantity: number;
}

export interface OtherIncomeTx extends TransactionBase {
  type: 'income';
  category: 'other-income';
}

export interface ExpenseTx extends TransactionBase {
  type: 'expense';
  category: ExpenseCategory;
}

export type Transaction = ProductSaleTx | OtherIncomeTx | ExpenseTx;

export type NewTransactionInput =
  | Omit<ProductSaleTx, 'id' | 'createdAt'>
  | Omit<OtherIncomeTx, 'id' | 'createdAt'>
  | Omit<ExpenseTx, 'id' | 'createdAt'>;

export interface StockMovement {
  id: string;
  productId: string;
  delta: number;
  note?: string;
  source: StockSource;
  createdAt: string;
}

export interface AppState {
  products: Product[];
  hppRecords: HppRecord[];
  transactions: Transaction[];
  stockMovements: StockMovement[];
}

export type AppAction =
  | { type: 'ADD_TRANSACTION'; payload: { tx: Transaction; movement?: StockMovement } }
  | {
      type: 'ADJUST_STOCK';
      payload: {
        productId: string;
        delta: number;
        note?: string;
        source: Exclude<StockSource, 'sale'>;
        movementId: string;
        createdAt: string;
      };
    }
  | { type: 'SAVE_HPP'; payload: HppRecord }
  | { type: 'RESET_STATE' };

export type ActionResult = { ok: true } | { ok: false; error: string };

export interface ProductFinance extends Product {
  record: HppRecord;
  totalBatchCost: number;
  hppPerUnit: number;
  grossProfitPerUnit: number;
  actualMarginPct: number;
  recommendedPrice: number;
  inventoryValue: number;
  status: StockStatus;
}

export interface CashFlowSummary {
  totalIncome: number;
  totalExpense: number;
  totalCogs: number;
  grossProfit: number;
  netProfit: number;
  incomeCount: number;
  expenseCount: number;
  saleCount: number;
}

export interface WeeklyBucket {
  week: number;
  label: string;
  rangeLabel: string;
  income: number;
  expense: number;
  cogs: number;
  cogsPlusExpense: number;
}

export interface ProductPeriodPerformance {
  product: Product;
  finance: ProductFinance;
  quantitySold: number;
  revenue: number;
  cogs: number;
  grossProfit: number;
  contributionPct: number;
}

export interface ReportLine {
  key: string;
  label: string;
  amount: number;
  percentOfRevenue: number;
  hint?: string;
  tone?: 'default' | 'deduction';
}

export interface ProfitLossSection {
  key: string;
  title: string;
  lines: ReportLine[];
  totalLabel: string;
  totalAmount: number;
  totalPercent: number;
}

export interface EvaluationNote {
  id: string;
  title: string;
  text: string;
  tone: 'positive' | 'warning' | 'danger' | 'neutral';
  icon: string;
}

export interface ProfitLossReport {
  period: ReportPeriod;
  summary: CashFlowSummary;
  productPerformance: ProductPeriodPerformance[];
  revenueSection: ProfitLossSection;
  cogsSection: ProfitLossSection;
  opexSection: ProfitLossSection;
  totalRevenue: number;
  totalCogs: number;
  totalExpense: number;
  grossProfit: number;
  grossProfitPct: number;
  netProfit: number;
  netProfitPct: number;
  notes: EvaluationNote[];
}

export interface StockOverview {
  totalProducts: number;
  restockCount: number;
  criticalCount: number;
  lowCount: number;
  safeCount: number;
  inventoryValue: number;
  alerts: ProductFinance[];
}
