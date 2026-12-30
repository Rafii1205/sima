# DESIGN.md — Sima / Bambu Ledger UMKM (Sima)

Panduan Design System & Architecture untuk AI coding agent dalam membangun aplikasi web pencatatan keuangan, HPP, laba-rugi, dan manajemen stok barang untuk **Sima** (responsif desktop & mobile).

---

## 1. Design Tokens (Tailwind Config)

### Color Palette (Light Mode Utama)
- **Primary (`light-primary`):** `#005230` — Tombol utama, header ikon brand, navigasi aktif, border KPI Laba Bersih, bar chart Pemasukan.
- **Primary Container (`light-primary-container`):** `#146C43` — Hover tombol utama & status sukses.
- **Secondary (`light-secondary`):** `#904D00` — Aksen HPP, bar chart biaya, badge notifikasi angka.
- **Secondary Container (`light-secondary-container`):** `#FE932C` (teks: `#663500`) — Badge status stok **Menipis**.
- **Error (`light-error`):** `#BA1A1A` — Nominal pengeluaran & HPP di tabel.
- **Error Container (`light-error-container`):** `#FFDAD6` (teks: `#93000A`) — Badge status stok **Kritis**.
- **Background / Surface (`light-surface`):** `#F7FAF7` — Latar belakang utama halaman.
- **Surface Lowest (`light-surface-container-lowest`):** `#FFFFFF` — Card, header, bottom nav, input, tabel.
- **Surface Low (`light-surface-container-low`):** `#F1F4F1` — Header tabel, kotak highlight KPI Laba Bersih, form helper box.
- **Surface Variant (`light-surface-variant`):** `#DBE5DB` — Background tab/menu aktif & badge status **Stok Aman**.
- **Text Primary (`light-on-surface`):** `#181C1B`
- **Text Secondary (`light-on-surface-variant`):** `#3F4941`
- **Border / Outline (`light-outline-variant`):** `#BFC9BF` — Garis pemisah tipis yang tegas dan bersih.

### Typography
- **Display / Headline / Title:** `"Plus Jakarta Sans"` (Weight: 600, 700) — Judul halaman, judul kartu, nama brand.
- **Body / Label:** `"Commissioner"` (Weight: 400, 500, 600) — Teks paragraf, label form, navigasi, isi tabel.
- **Monospace (Angka & Keuangan):** `"Spline Sans Mono"` (Weight: 500, 600) — **Wajib** pakai `tabular-nums` untuk semua nominal Rupiah, persentase margin, tanggal pendek, SKU, dan jumlah stok agar angka sejajar lurus ke bawah.

### Icons
- **Material Symbols Outlined** (Google Fonts). Gunakan varian `FILL 1` untuk ikon menu aktif di mobile bottom navigation bar.

### Border Radius & Spacing
- **Radius:** Tegas & bersih seperti buku kas modern (bukan terlalu bulat):
  - Card & Table Wrapper: `6px` (`rounded-md`).
  - Input, Button, Select, Nav Link: `4px` (`rounded`).
  - Badge Status & Numeric Counter: `9999px` (`rounded-full`).
- **Spacing Scale:**
  - `gutter-xs`: `4px`, `gutter-sm`: `8px`, `gutter-md`: `16px`, `gutter-lg`: `24px`, `gutter-xl`: `32px`.
- **Container Desktop:** `max-w-7xl mx-auto px-6`.
- **Shadow:** Flat/minimal — gunakan `border border-light-outline-variant` alih-alih drop shadow berat.

---

## 2. Navigasi & Shell Responsif

### Desktop (`lg:` ke atas)
- **Sticky Top Navbar** (`h-16`, `bg-white`, `border-b border-light-outline-variant`).
- **Kiri:** Ikon kotak hijau (`eco`) + Judul `Sima` & sub-teks `Bambu Ledger UMKM`.
- **Tengah:** 5 link modul horizontal:
  1. `Ringkasan` (`/`)
  2. `Pemasukan & Pengeluaran` (`/kas`)
  3. `HPP Produk` (`/hpp`)
  4. `Laba-Rugi` (`/laba-rugi`)
  5. `Stok Barang` (`/stok`)
  *(State aktif: `bg-light-surface-variant text-light-primary`)*
- **Kanan:** Tombol CTA primer `Catat Transaksi` dengan ikon `add`.

### Mobile (`< lg`)
- **Sticky Top App Bar** (`h-14`): Logo ringkas `PPKO Manggihan` / `Bambu Ledger` di kiri + tombol kecil `Catat` di kanan.
- **Fixed Bottom Navigation Bar** (`h-16`, `grid-cols-5`):
  - `Ringkasan` (`dashboard`), `Kas` (`receipt_long`), `HPP` (`calculate`), `Laba-Rugi` (`monitoring`), `Stok` (`inventory_2`).
  - Tambahkan `pb-24` pada `<main>` agar konten terbawah tidak tertutup navigasi.

---

## 3. Arsitektur 5 Halaman Utama

### 1. Dashboard Ringkasan Usaha (`/`)
- **Header:** Judul `Ringkasan Usaha — Desember 2026`, badge periode, tombol sekunder `Hitung HPP`.
- **KPI Strip:** 4 kartu (`Total Pemasukan`, `Total Pengeluaran`, `Total HPP`, dan `Laba Bersih` dengan border/bg highlight hijau). Di mobile menjadi grid `2x2`.
- **Layout Desktop (Asymmetric Bento Grid `lg:grid-cols-12`):**
  - **Kiri (`lg:col-span-8`):**
    1. Grafik batang perbandingan mingguan *Arus Kas & HPP Mingguan* (Minggu 1–4: hijau pemasukan vs cokelat HPP+Beban).
    2. Card *Catatan Buku Kas & HPP* dengan **3 tab horizontal** (`Pemasukan`, `Pengeluaran`, `HPP Produk`) + tabel standar.
  - **Kanan (`lg:col-span-4`):**
    1. Card *Pantauan Stok* (badge angka peringatan + daftar status `Menipis`/`Kritis`/`Stok Aman` + tombol `Tambah Stok`).
    2. Card *Ikhtisar Laba-Rugi* (ringkasan vertikal + link menuju halaman `/laba-rugi`).

### 2. Pencatatan Pemasukan & Pengeluaran (`/kas`)
- **Layout Desktop (`lg:grid-cols-12`):**
  - **Kiri (`lg:col-span-7`):** Formulir transaksi dengan **switcher tab 2 kolom** (`Pemasukan` / `Pengeluaran`), tanggal, kategori dinamis (berubah otomatis sesuai jenis transaksi), **helper kalkulator produk desa** (khusus mode pemasukan), nominal Rupiah, metode kas (`Tunai Kas BUMDes`, `Transfer Bank BRI`, `QRIS`), dan keterangan.
  - **Kanan (`lg:col-span-5`):** 2 kartu ringkas total masuk/keluar bulan ini + tabel *Riwayat Terbaru* dengan tombol filter (`Semua`, `Masuk`, `Keluar`).

### 3. Perhitungan HPP & Harga Jual (`/hpp`)
- **Layout Desktop (`lg:grid-cols-12`):**
  - **Kiri (`lg:col-span-7`):** Kalkulator HPP per batch (Nama Produk, Hasil Batch/unit, Bahan Baku, Kemasan, Tenaga Kerja, Listrik/Gas, Target Margin %, Harga Jual Ditetapkan). Menampilkan **strip hasil live**: `Total Biaya Batch`, `HPP per Unit`, dan `Laba Kotor per Unit (%)`. Dilengkapi tombol `Pakai Rekomendasi Harga` (pembulatan ke atas kelipatan Rp 500).
  - **Kanan (`lg:col-span-5`):** 2 metrik ringkas (`Rata-rata Margin`, `Komoditas Terdaftar`) + tabel *Daftar HPP Komoditas Desa* yang **bisa diklik per baris** untuk memuat ulang data produk ke kalkulator.

### 4. Laporan Laba-Rugi (`/laba-rugi`)
- **Header:** Dropdown pilih periode (`Desember 2026`, `November 2026`, `Kuartal IV 2026`).
- **Top 3 KPI Cards:** `Pendapatan Penjualan`, `Total HPP & Beban`, `Laba Bersih Usaha`.
- **Layout Desktop (`lg:grid-cols-12`):**
  - **Kiri (`lg:col-span-8`):** Tabel Laporan Laba-Rugi terstruktur dalam 4 seksi (`A. Pendapatan Penjualan`, `B. Harga Pokok Produksi (HPP)`, `C. Beban Operasional`, `D. Laba Bersih Usaha`) dengan kolom `Nominal` dan `% Omzet`.
  - **Kanan (`lg:col-span-4`):** Card *Kontribusi Laba Kotor* (horizontal progress bar per komoditas) + Card *Catatan Evaluasi PPKO*.

### 5. Manajemen Stok Barang (`/stok`)
- **Top 3 KPI Cards:** `Total Komoditas Aktif`, `Perlu Restok Segera`, `Nilai Persediaan (HPP)`.
- **Layout Desktop (`lg:grid-cols-12`):**
  - **Kiri (`lg:col-span-8`):** Tabel *Daftar Stok Komoditas* dengan filter status (`Semua`, `Aman`, `Menipis`, `Kritis`), SKU, stok saat ini, batas aman, nilai HPP, badge status, dan tombol `-` / `+` untuk penyesuaian cepat.
  - **Kanan (`lg:col-span-4`):** Form *Catat Stok Masuk* (pilih produk, jumlah tambahan, keterangan batch).
- **Aturan Status Stok Otomatis:**
  - `Kritis`: qty `<= 3` (merah)
  - `Menipis`: qty `< batas aman` (oranye/amber)
  - `Stok Aman`: qty `>= batas aman` (hijau lembut)

---

## 4. Konvensi Teknis & Data
- Semua nominal uang wajib memakai format Indonesia: `Rp 18.450.000` (titik sebagai pemisah ribuan, koma sebagai desimal untuk persentase seperti `33,8%`).
- Gunakan state/data layer terpusat agar setiap perubahan di **Pemasukan**, **HPP**, maupun **Stok** bisa langsung terhubung ke **Ringkasan** dan **Laba-Rugi**.
- Jaga transisi tetap ringan (`120ms ease-out`). Hindari animasi berlebihan.