# AI Usage Documentation

Dokumen ini mencatat bagaimana saya memanfaatkan bantuan _AI coding assistant_ selama merancang, membangun, hingga menyempurnakan aplikasi **MiniShop**.

---

## 1. Tools AI yang Digunakan

- **Google Antigravity (model Gemini)**: Digunakan sebagai asisten untuk brainstorming struktur database dan alur sistem, menyusun kerangka awal backend (Laravel) dan frontend (React + TypeScript), merapikan struktur folder agar modular, serta membantu mengecek potensi bug dan performa.

---

## 2. Contoh Prompt untuk Bagian Krusial

### 1. Perancangan Struktur Database & Alur Aplikasi (Tahap Awal / Brainstorming)

> _"Bantu rancang struktur database dan alur aplikasi e-commerce mini (MiniShop) menggunakan Laravel + SQLite di backend dan React + TypeScript di frontend. Buatkan relasi tabel `products`, `orders`, dan `order_items` beserta kolom yang dibutuhkan—termasuk menyimpan salinan nama dan harga produk (`snapshot`) di `order_items` agar riwayat pesanan tidak berubah meski harga produk diedit admin nanti—serta susun alur utama dari katalog, keranjang, checkout hingga panel admin."_

### 2. Keamanan Stok & Transaksi Saat Checkout (Backend Laravel)

> _"Buatkan `CheckoutService` di Laravel yang memproses pesanan dalam satu transaksi database (`DB::transaction`) dan mengunci baris produk sementara (`lockForUpdate`) supaya stok tidak bentrok kalau ada pembeli bersamaan. Hitung ulang total harga langsung dari database, simpan rincian barang yang dibeli, dan kurangi stok produk secara otomatis. Kalau stok tidak cukup, tampilkan pesan error yang jelas beserta nama produk dan sisa stoknya."_

### 3. Keranjang Belanja & Batas Stok di Browser (Frontend React)

> _"Buatkan `CartContext` di React untuk menyimpan isi keranjang belanja ke `localStorage` agar tidak hilang saat halaman di-refresh. Pastikan jumlah barang yang dimasukkan tidak pernah kurang dari 1 dan tidak melebihi sisa stok produk, serta hitung otomatis total item dan total harganya."_

### 4. Redesign Card Produk, Skeleton Loading & Perapian Struktur Modular

> _"Rapikan struktur folder frontend agar terpisah jelas antara komponen UI kecil yang bisa dipakai ulang (`components/ui/`), komponen fitur (`catalog/`, `cart/`, `admin/`), serta lapisan data (`core/services/`, `core/stores/`, `core/types/`). Percantik kartu produk dengan sudut membulat modern dan 2 tombol pil sejajar (Masukkan Keranjang dan Checkout), tambahkan Skeleton Loading saat data dimuat agar refresh terasa halus, dan pastikan gambar produk punya cadangan lokal supaya tidak pernah broken."_

---

## 3. Pengecekan, Testing & Penyesuaian Manual

Setelah kode dibuat dengan bantuan AI, saya melakukan serangkaian pengecekan, pengujian, dan perapian secara manual:

1. **Perapian Struktur Folder & Kode (Modular):** Memisahkan komponen tampilan kecil (`components/ui/`), komponen fitur (`catalog/`, `cart/`, `admin/`), dan lapisan data (`core/`) agar rapi dan mudah dirawat.
2. **Perbaikan Gambar, Skeleton & Redesign Card:** Memastikan gambar produk muncul dengan benar (aset lokal + cadangan otomatis jika gambar error), menambahkan _skeleton loading_ saat data dimuat, dan menyesuaikan tombol aksi di kartu produk.
3. **Pencegahan Stok Kebobolan & Optimasi Query:** Memastikan item kembar dalam satu transaksi digabung dulu jumlahnya sebelum dicek ke stok, serta memastikan pengambilan data order di backend bebas dari query berulang yang bikin lambat saat refresh.
4. **Testing Endpoint REST API & Skenario Error:**
   - Menjalankan pengujian otomatis (`php artisan test` — 5 tests, 23 assertions passed) dan menguji langsung endpoint API (`GET/POST/PUT/DELETE /api/products` serta `GET/POST /api/orders`).
   - Menguji kasus validasi error (`HTTP 422`), seperti saat jumlah beli melebihi stok, input form produk kosong/tidak valid, dan proteksi agar produk yang sudah pernah di-order tidak bisa dihapus.
5. **Pengujian Alur Pengguna & Tampilan Browser (End-to-End):**
   - Menjalankan migrasi & data contoh database (`php artisan migrate:fresh --seed`) serta mengecek tidak ada error kode (`npm run lint` dan `npm run build`).
   - Mencoba langsung seluruh alur di browser dari cari & filter produk, tambah/ubah jumlah di keranjang, refresh halaman untuk memastikan isi keranjang tersimpan di `localStorage`, checkout hingga stok berkurang, serta pengecekan tampilan di layar desktop maupun mobile.
