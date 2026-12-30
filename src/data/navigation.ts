export interface NavItem {
  to: string;
  label: string;
  mobileLabel: string;
  icon: string;
  end?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Ringkasan', mobileLabel: 'Ringkasan', icon: 'dashboard', end: true },
  { to: '/kas', label: 'Pemasukan & Pengeluaran', mobileLabel: 'Kas', icon: 'receipt_long' },
  { to: '/hpp', label: 'HPP Produk', mobileLabel: 'HPP', icon: 'calculate' },
  { to: '/laba-rugi', label: 'Laba-Rugi', mobileLabel: 'Laba-Rugi', icon: 'monitoring' },
  { to: '/stok', label: 'Stok Barang', mobileLabel: 'Stok', icon: 'inventory_2' },
];
