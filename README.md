Berikut adalah versi final dan bersih dari kedua file dokumentasi tersebut. Kamu bisa langsung _copy-paste_ masing-masing ke file `README.md` dan `AI_USAGE.md` di root folder `minishop/`.

---

### 1. File `README.md`

````markdown
# MiniShop — Product Catalog, Cart & Admin Monorepo

MiniShop adalah aplikasi web _e-commerce_ mini (**Product Catalog, Cart, Atomic Checkout, Order Confirmation, dan Admin Panel**) dengan arsitektur monorepo terpisah antara **Laravel REST API** (`backend/`) dan **React + TypeScript + Vite** (`frontend/`).

Dokumen ini juga dirancang sebagai **context & onboarding guide** bagi developer maupun _reviewer_ untuk langsung memahami struktur folder, arsitektur, alur data, dan aturan bisnis aplikasi.

---

## Ringkasan Fitur

- **Product Catalog (`/`)**:
  - Pencarian produk (_case-insensitive_ dengan _debounce_ 250ms) dan filter kategori dinamis (`All` + kategori dari database).
  - _Product Card_ modern (`32px` rounded) dengan animasi tirai gambar (_slide-down reveal_ saat hover) serta 2 tombol pil sejajar (**Masukkan Keranjang** dan **Checkout**).
  - Modal detail produk (`ProductDetailModal`) dengan _live subtotal_ dan kontrol kuantitas.
  - _Skeleton loading_ (`ProductCardSkeleton` & `TableRowSkeleton`) serta fallback gambar SVG lokal (`ProductImage`) agar tidak pernah tampil _broken image_.
- **Shopping Cart & Checkout (`CartDrawer`)**:
  - State dikelola di `CartContext` dengan validasi stok ketat (minimal `1`, maksimal `product.stock`) dan persistensi otomatis ke `localStorage` (`minishop_cart_v1`).
  - Mendukung input opsional **Nama Pemesan** (default `"Guest"`), lalu mengirim `POST /api/orders` dan mengarahkan ke halaman konfirmasi **Order Berhasil** (`/orders/success`).
- **Admin Panel (`/admin/products` & `/admin/orders`)**:
  - Tabel data menggunakan `@tanstack/react-table` dengan dukungan _sorting_ kolom.
  - CRUD produk (Tambah, Edit, Hapus dengan konfirmasi & proteksi `HTTP 422` bila produk sudah memiliki riwayat order).
  - Daftar riwayat order beserta modal detail rincian item (`GET /api/orders/{id}`).

---

## Tech Stack

| Layer       | Teknologi                                       | Alasan Pemilihan                                                                                                      |
| ----------- | ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Backend API | **Laravel (PHP 8.2+)**                          | Pemisahan bersih Controller, Form Request, API Resource, Service layer, dan transaksi database bawaan.                |
| Database    | **SQLite (`database.sqlite`)**                  | Berbasis file, ringan, nol konfigurasi server database untuk pengembangan lokal.                                      |
| Frontend    | **React 19 + TypeScript + Vite**                | _Type-safety_ penuh terhadap kontrak JSON API, HMR cepat, dan struktur modular.                                       |
| Routing     | **React Router DOM v7**                         | Navigasi deklaratif antara `/`, `/orders/success`, `/admin/products`, dan `/admin/orders`.                            |
| Data Table  | **TanStack Table (`@tanstack/react-table` v9)** | Menggunakan `useLegacyTable` dari `@tanstack/react-table/legacy` untuk _sorting_ kolom yang stabil.                   |
| Icons & UI  | **Lucide React + Custom CSS Variables**         | Ikon ringan dan styling terpusat di `src/index.css` dengan palet slate/white, _backdrop blur_, dan animasi CSS murni. |

---

## Struktur Folder Lengkap

### Root (`minishop/`)

```text
minishop/
├── backend/            # Laravel REST API + SQLite
├── frontend/           # React + TypeScript + Vite SPA
├── .gitignore          # Mengabaikan vendor/, node_modules/, dist/, .env, *.sqlite, logs
├── AI_USAGE.md         # Dokumentasi penggunaan AI coding tools
└── README.md           # Dokumentasi utama & panduan arsitektur
```
````

### Backend (`backend/`)

```text
backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Controller.php
│   │   │   └── Api/
│   │   │       ├── OrderController.php      # index (with + withCount), store, show
│   │   │       └── ProductController.php    # index (search/category + select), show, store, update, destroy (422 guard)
│   │   ├── Requests/
│   │   │   ├── StoreOrderRequest.php        # Validasi customer_name & items.*.product_id / quantity
│   │   │   ├── StoreProductRequest.php      # Validasi input produk (name, price, category, stock, image_url, description)
│   │   │   └── UpdateProductRequest.php     # Mewarisi aturan StoreProductRequest
│   │   └── Resources/
│   │       ├── OrderResource.php            # Format JSON order + whenCounted('items') + whenLoaded('items')
│   │       └── ProductResource.php          # Format JSON produk seragam
│   ├── Models/
│   │   ├── Order.php                        # Relasi hasMany(OrderItem) via items()
│   │   ├── OrderItem.php                    # Relasi belongsTo(Order) & belongsTo(Product)
│   │   ├── Product.php                      # Relasi hasMany(OrderItem)
│   │   └── User.php
│   └── Services/
│       └── CheckoutService.php              # Logika checkout atomik (DB::transaction + lockForUpdate)
├── config/
│   └── cors.php                             # Mengizinkan akses API dari frontend lokal
├── database/
│   ├── database.sqlite                      # File database SQLite lokal (diabaikan git)
│   ├── migrations/
│   │   ├── 2026_12_09_152852_create_products_table.php
│   │   ├── 2026_12_09_152853_create_orders_table.php
│   │   └── 2026_12_09_152854_create_order_items_table.php
│   └── seeders/
│       ├── DatabaseSeeder.php               # Memanggil ProductSeeder
│       └── ProductSeeder.php                # 8 produk dummy realistis (foto lokal + eksternal, termasuk stok kecil 2 & 3)
├── routes/
│   └── api.php                              # apiResource('products') & apiResource('orders')->only(['index','store','show'])
└── tests/Feature/
    └── ProductApiTest.php                   # Pengujian fitur catalog, CRUD produk, dan proteksi hapus 422
```

### Frontend (`frontend/`)

```text
frontend/
├── public/
│   └── images/                              # Aset gambar lokal (mouse.jpg, tshirt.jpg, tumbler.jpg, + cadangan .svg)
└── src/
    ├── core/
    │   ├── services/
    │   │   ├── httpClient.ts                # Wrapper fetch ke VITE_API_BASE_URL + kelas ApiError (menyimpan 422 errors)
    │   │   ├── orderService.ts              # createOrder, getOrders, getOrderById
    │   │   └── productService.ts            # getProducts, getProduct, createProduct, updateProduct, deleteProduct
    │   ├── stores/
    │   │   ├── cartStore.ts                 # Definisi CartContext, CartItem, CartContextValue
    │   │   └── CartContext.tsx              # CartProvider (addToCart, updateQty, removeItem, clearCart, syncProducts, localStorage)
    │   ├── types/
    │   │   ├── api.ts                       # ApiListResponse<T>, ApiItemResponse<T>, ValidationErrors
    │   │   ├── order.ts                     # Order, OrderItem, CreateOrderPayload
    │   │   └── product.ts                   # Product, ProductPayload
    │   └── utils/
    │       └── format.ts                    # formatRupiah (IDR) & formatDateTime (id-ID)
    ├── data/
    │   └── placeholders.ts                  # Data URI SVG lokal (PRODUCT_PLACEHOLDER_SVG) untuk fallback gambar
    ├── hooks/
    │   ├── useCart.ts                       # Hook pengakses CartContext
    │   └── useDebounce.ts                   # Hook debounce generik (default 250ms)
    ├── components/
    │   ├── ui/                              # Komponen UI reusable (AlertBanner, ConfirmDialog, DataTable, Navbar, ProductImage, QuantityStepper, Skeleton)
    │   ├── catalog/                         # ProductCard, ProductDetailModal
    │   ├── cart/                            # CartDrawer (list item, nama pemesan, checkout)
    │   └── admin/                           # ProductFormModal, OrderDetailModal
    ├── pages/
    │   ├── CatalogPage.tsx                  # Katalog produk, search, filter kategori, modal detail, direct checkout
    │   ├── OrderSuccessPage.tsx             # Konfirmasi "Order Berhasil" (/orders/success)
    │   ├── AdminProductsPage.tsx            # Tabel & CRUD produk (/admin/products)
    │   └── AdminOrdersPage.tsx              # Tabel riwayat & detail order (/admin/orders)
    ├── App.tsx                              # BrowserRouter, CartProvider, Navbar, Routes, CartDrawer
    ├── index.css                            # Seluruh desain sistem, animasi card/modal/drawer, skeleton, responsif
    └── main.tsx                             # Entry point React
```

---

## Arsitektur & Alur Penting

1. **Transaksi Checkout Atomik (`CheckoutService.php`)**:
   - Item dengan `product_id` duplikat digabungkan terlebih dahulu agar total kuantitas tervalidasi.
   - Seluruh proses dibungkus `DB::transaction(...)` dengan `Product::whereIn(...)->lockForUpdate()->get()` untuk mencegah _race condition_.
   - Harga `subtotal` dan `total_amount` dihitung 100% dari database (mengabaikan harga _client_).
   - `order_items` menyimpan _snapshot_ `product_name` dan `price` saat checkout, lalu stok produk dikurangi (`decrement`).
   - Jika stok kurang, `ValidationException` (`HTTP 422`) dilempar dengan nama produk dan sisa stok.
2. **Optimasi Query & Bebas N+1**:
   - `ProductController::index()` memilih kolom spesifik (`select([...])`) dan mengurutkan berdasarkan primary key terindeks (`latest('id')`).
   - `OrderController::index()` menggunakan `withCount('items')` + eager loading `with(['items:id,order_id,product_id,product_name,price,quantity,subtotal'])` agar daftar order dan item termuat tanpa N+1 query.
3. **Cart State & Sinkronisasi (`CartContext.tsx`)**:
   - Tersimpan otomatis di `localStorage` dengan key `minishop_cart_v1`.
   - `syncProducts(latestProducts)` dipanggil saat katalog dimuat tanpa filter untuk menyesuaikan harga, stok terbaru, atau menghapus item yang stoknya sudah habis.
4. **Kompatibilitas `@tanstack/react-table` v9**:
   - Proyek memakai `@tanstack/react-table@^9.3.1`. Komponen `DataTable.tsx` mengimpor `useLegacyTable`, `getCoreRowModel`, `getSortedRowModel`, dan `LegacyColumnDef` dari `@tanstack/react-table/legacy`.

---

## Cara Menjalankan Secara Lokal

### Prasyarat

- PHP >= 8.2 & Composer
- Node.js >= 20 & npm

### 1. Setup Backend (`backend/`)

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Pastikan `DB_CONNECTION=sqlite` aktif di `backend/.env` dan file `backend/database/database.sqlite` tersedia (buat file kosong jika belum ada), lalu jalankan:

```bash
php artisan migrate --seed
php artisan serve
```

Backend berjalan di `http://127.0.0.1:8000`.

### 2. Setup Frontend (`frontend/`)

Buka terminal baru:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Pastikan `frontend/.env` berisi `VITE_API_BASE_URL=http://127.0.0.1:8000/api`. Frontend berjalan di `http://localhost:5173`.

---

## Daftar Endpoint REST API

Base URL: `http://127.0.0.1:8000/api`

| Method   | Endpoint             | Fungsi                                                            |
| -------- | -------------------- | ----------------------------------------------------------------- |
| `GET`    | `/api/products`      | Daftar produk (mendukung `?search=` dan `?category=`).            |
| `GET`    | `/api/products/{id}` | Detail 1 produk.                                                  |
| `POST`   | `/api/products`      | Tambah produk baru (`201 Created`).                               |
| `PUT`    | `/api/products/{id}` | Update data produk (`200 OK`).                                    |
| `DELETE` | `/api/products/{id}` | Hapus produk (`422` jika sudah ada di `order_items`).             |
| `POST`   | `/api/orders`        | Proses checkout, membuat order, dan kurangi stok (`201 Created`). |
| `GET`    | `/api/orders`        | Daftar order terbaru beserta `items_count` dan `items`.           |
| `GET`    | `/api/orders/{id}`   | Detail 1 order beserta rincian `items`.                           |

### Contoh Request & Response JSON

#### `POST /api/products`

Request:

```json
{
  "name": "Wireless Ergonomic Mouse",
  "price": 425000,
  "description": "Dual-mode 2.4GHz and Bluetooth mouse.",
  "image_url": "/images/mouse.jpg",
  "category": "Electronics",
  "stock": 10
}
```

Response (`201 Created`):

```json
{
  "data": {
    "id": 9,
    "name": "Wireless Ergonomic Mouse",
    "price": 425000,
    "description": "Dual-mode 2.4GHz and Bluetooth mouse.",
    "image_url": "/images/mouse.jpg",
    "category": "Electronics",
    "stock": 10,
    "created_at": "2026-12-09T15:35:00.000000Z",
    "updated_at": "2026-12-09T15:35:00.000000Z"
  }
}
```

#### `POST /api/orders`

Request:

```json
{
  "customer_name": "Budi Santoso",
  "items": [{ "product_id": 1, "quantity": 2 }]
}
```

Response (`201 Created`):

```json
{
  "data": {
    "id": 1,
    "order_number": "ORD-20261209-A1B2",
    "customer_name": "Budi Santoso",
    "total_amount": 1700000,
    "status": "completed",
    "items": [
      {
        "id": 1,
        "product_id": 1,
        "product_name": "Mechanical Keyboard TKL",
        "price": 850000,
        "quantity": 2,
        "subtotal": 1700000
      }
    ],
    "created_at": "2026-12-09T15:40:00.000000Z",
    "updated_at": "2026-12-09T15:40:00.000000Z"
  }
}
```

---

## Known Limitations

1. **Belum Ada Autentikasi Admin**: Halaman `/admin/products`, `/admin/orders`, dan endpoint mutasi API belum dilindungi login/role.
2. **Belum Terintegrasi Payment Gateway**: Status order langsung ditandai `completed` saat checkout berhasil tanpa pembayaran pihak ketiga.
3. **Gambar Berbasis Path/URL**: Produk memakai aset statis di `frontend/public/images/` atau URL eksternal (`image_url`), belum mendukung upload file multipart ke storage backend.

````

---

### 2. File `AI_USAGE.md`

```markdown
# AI Usage Documentation

Dokumen ini mencatat bagaimana saya memanfaatkan bantuan *AI coding assistant* selama merancang, membangun, hingga menyempurnakan aplikasi **MiniShop**.

---

## 1. Tools AI yang Digunakan

- **Google Antigravity (model Gemini)**: Digunakan sebagai asisten untuk brainstorming struktur database dan alur sistem, menyusun kerangka awal backend (Laravel) dan frontend (React + TypeScript), merapikan struktur folder agar modular, mempercantik tampilan UI, serta membantu mengecek potensi bug dan performa.

---

## 2. Contoh Prompt untuk Bagian Krusial

### 1. Perancangan Struktur Database & Alur Aplikasi (Tahap Awal / Brainstorming)
> *"Bantu rancang struktur database dan alur aplikasi e-commerce mini (MiniShop) menggunakan Laravel + SQLite di backend dan React + TypeScript di frontend. Buatkan relasi tabel `products`, `orders`, dan `order_items` beserta kolom yang dibutuhkan—termasuk menyimpan salinan nama dan harga produk (`snapshot`) di `order_items` agar riwayat pesanan tidak berubah meski harga produk diedit admin nanti—serta susun alur utama dari katalog, keranjang, checkout hingga panel admin."*

### 2. Keamanan Stok & Transaksi Saat Checkout (Backend Laravel)
> *"Buatkan `CheckoutService` di Laravel yang memproses pesanan dalam satu transaksi database (`DB::transaction`) dan mengunci baris produk sementara (`lockForUpdate`) supaya stok tidak bentrok kalau ada pembeli bersamaan. Hitung ulang total harga langsung dari database, simpan rincian barang yang dibeli, dan kurangi stok produk secara otomatis. Kalau stok tidak cukup, tampilkan pesan error yang jelas beserta nama produk dan sisa stoknya."*

### 3. Keranjang Belanja & Batas Stok di Browser (Frontend React)
> *"Buatkan `CartContext` di React untuk menyimpan isi keranjang belanja ke `localStorage` agar tidak hilang saat halaman di-refresh. Pastikan jumlah barang yang dimasukkan tidak pernah kurang dari 1 dan tidak melebihi sisa stok produk, serta hitung otomatis total item dan total harganya."*

### 4. Redesign Card Produk, Skeleton Loading & Perapian Struktur Modular
> *"Rapikan struktur folder frontend agar terpisah jelas antara komponen UI kecil yang bisa dipakai ulang (`components/ui/`), komponen fitur (`catalog/`, `cart/`, `admin/`), serta lapisan data (`core/services/`, `core/stores/`, `core/types/`). Percantik kartu produk dengan sudut membulat modern dan 2 tombol pil sejajar (Masukkan Keranjang dan Checkout), tambahkan Skeleton Loading saat data dimuat agar refresh terasa halus, dan pastikan gambar produk punya cadangan lokal supaya tidak pernah broken."*

---

## 3. Pengecekan, Testing & Penyesuaian Manual

Setelah kode dibuat dengan bantuan AI, saya melakukan serangkaian pengecekan, pengujian, dan perapian secara manual:

1. **Perapian Struktur Folder & Kode (Modular):** Memisahkan komponen tampilan kecil (`components/ui/`), komponen fitur (`catalog/`, `cart/`, `admin/`), dan lapisan data (`core/`) agar rapi dan mudah dirawat.
2. **Perbaikan Gambar, Skeleton & Redesign Card:** Memastikan gambar produk muncul dengan benar (aset lokal + cadangan otomatis jika gambar error), menambahkan *skeleton loading* saat data dimuat, dan menyesuaikan tombol aksi di kartu produk.
3. **Pencegahan Stok Kebobolan & Optimasi Query:** Memastikan item kembar dalam satu transaksi digabung dulu jumlahnya sebelum dicek ke stok, serta memastikan pengambilan data order di backend bebas dari query berulang yang bikin lambat saat refresh.
4. **Testing Endpoint REST API & Skenario Error:**
   - Menjalankan pengujian otomatis (`php artisan test` — 5 tests, 23 assertions passed) dan menguji langsung endpoint API (`GET/POST/PUT/DELETE /api/products` serta `GET/POST /api/orders`).
   - Menguji kasus validasi error (`HTTP 422`), seperti saat jumlah beli melebihi stok, input form produk kosong/tidak valid, dan proteksi agar produk yang sudah pernah di-order tidak bisa dihapus.
5. **Pengujian Alur Pengguna & Tampilan Browser (End-to-End):**
   - Menjalankan migrasi & data contoh database (`php artisan migrate:fresh --seed`) serta mengecek tidak ada error kode (`npm run lint` dan `npm run build`).
   - Mencoba langsung seluruh alur di browser dari cari & filter produk, tambah/ubah jumlah di keranjang, refresh halaman untuk memastikan isi keranjang tersimpan di `localStorage`, checkout hingga stok berkurang, serta pengecekan tampilan di layar desktop maupun mobile.
````
