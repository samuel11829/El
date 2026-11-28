# Brewlab — Coffee House Management System

Website manajemen coffee shop interaktif yang dikembangkan dari modul aplikasi C++ pada ZIP sumber. Dibuat menggunakan React + Vite untuk UI dan Node.js + Express untuk API serta penyimpanan lokal berbasis JSON.

## Fitur
- Dashboard: revenue, jumlah order, grafik penjualan, menu populer, dan peringatan stok.
- Point of Sale: pencarian menu, kategori, keranjang, kuantitas, subtotal, diskon, promo otomatis, pajak, checkout.
- Pembayaran: Tunai, QRIS, Debit/Kredit (simulasi konfirmasi).
- Struk transaksi dan print.
- Riwayat transaksi dan export CSV.
- Reservasi meja: tambah booking, cek bentrok meja pada rentang 2 jam, status Menunggu / Check-in / Selesai / Batal.
- Produk & menu: tambah/edit produk, harga, stok, kategori, deskripsi, status aktif.
- Inventori: pantau stok dan restock.
- Promo: persentase atau nominal dengan minimum belanja.
- Karyawan: tambah akun Admin/Kasir dan login.
- Laporan penjualan.
- Pengaturan toko, PPN, diskon umum, jumlah meja, batas stok tipis.
- Persistensi data ke `server/data/db.json`.
- **Setiap transaksi sukses dibuat sebagai file JSON individual pada `server/data/trx/`**, contoh `TRX-0001.json`.

## Persyaratan
Node.js 18 atau lebih baru dan npm.

## Menjalankan di VS Code
1. Extract ZIP ini.
2. Buka folder `brewlab_web` di VS Code.
3. Pastikan Node.js sudah terpasang.
4. Buka Terminal pada folder project, lalu jalankan:

   ```bash
   npm run install:all
   npm run dev
   ```

5. Buka `http://localhost:5173`.
6. API berjalan di `http://localhost:3001`.

### Login demo
- Admin: `admin` / `admin123`
- Kasir: `kasir` / `kasir123`
- Barista: `budi` / `budi123`

Dashboard langsung terbuka sebagai admin demo. Tombol avatar di sidebar dapat digunakan untuk mencoba login role lain.

## Flow transaksi
1. Buka **Point of Sale**.
2. Tambahkan menu ke keranjang, ubah jumlah item bila perlu.
3. Sistem menghitung subtotal, diskon toko, promo yang memenuhi minimum belanja, PPN, dan total.
4. Pilih metode pembayaran.
5. Server memvalidasi stok, mengurangi stok, menyimpan transaksi ke `db.json`, lalu membuat file `server/data/trx/TRX-XXXX.json`.
6. Struk ditampilkan dan dapat dicetak. Riwayat transaksi dan laporan ikut diperbarui.

## Catatan
- Pembayaran QRIS dan kartu merupakan simulasi konfirmasi, bukan integrasi payment gateway sungguhan.
- Data demo disimpan lokal. Untuk penggunaan multi-user di internet, ganti penyimpanan JSON dengan database, tambahkan autentikasi/token, validasi server-side yang lebih ketat, HTTPS, dan integrasi payment gateway.
- Jangan menghapus `server/data/db.json` jika ingin mempertahankan data. Folder `trx` sudah disiapkan; file transaksi dibuat otomatis ketika checkout sukses.
