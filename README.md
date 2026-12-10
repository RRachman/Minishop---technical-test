# MiniShop — Product Catalog, Cart & Admin Monorepo

MiniShop adalah aplikasi web *e-commerce* mini (**Product Catalog, Cart, Atomic Checkout, Order Confirmation, dan Admin Panel**) dengan arsitektur monorepo terpisah antara **Laravel REST API** (`backend/`) dan **React + TypeScript + Vite** (`frontend/`).

Dokumen ini juga dirancang sebagai **context & onboarding guide** bagi developer maupun *reviewer* untuk langsung memahami struktur folder, arsitektur, alur data, dan aturan bisnis aplikasi.

---

## Ringkasan Fitur

- **Product Catalog (`/`)**:
  - Pencarian produk (*case-insensitive* dengan *debounce* 250ms) dan filter kategori dinamis (`All` + kategori dari database).
  - *Product Card* modern (`32px` rounded) dengan animasi tirai gambar (*slide-down reveal* saat hover) serta 2 tombol pil sejajar (**Masukkan Keranjang** dan **Checkout**).
  - Modal detail produk (`ProductDetailModal`) dengan *live subtotal* dan kontrol kuantitas.
  - *Skeleton loading* (`ProductCardSkeleton` & `TableRowSkeleton`) serta fallback gambar SVG lokal (`ProductImage`) agar tidak pernah tampil *broken image*.
- **Shopping Cart & Checkout (`CartDrawer`)**:
  - State dikelola di `CartContext` dengan validasi stok ketat (minimal `1`, maksimal `product.stock`) dan persistensi otomatis ke `localStorage` (`minishop_cart_v1`).
  - Mendukung input opsional **Nama Pemesan** (default `"Guest"`), lalu mengirim `POST /api/orders` dan mengarahkan ke halaman konfirmasi **Order Berhasil** (`/orders/success`).
- **Admin Panel (`/admin/products` & `/admin/orders`)**:
  - Tabel data menggunakan `@tanstack/react-table` dengan dukungan *sorting* kolom.
  - CRUD produk (Tambah, Edit, Hapus dengan konfirmasi & proteksi `HTTP 422` bila produk sudah memiliki riwayat order).
  - Daftar riwayat order beserta modal detail rincian item (`GET /api/orders/{id}`).

---

## Tech Stack

| Layer       | Teknologi                                       | Alasan Pemilihan                                                                                                      |
| ----------- | ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Backend API | **Laravel (PHP 8.2+)**                          | Pemisahan bersih Controller, Form Request, API Resource, Service layer, dan transaksi database bawaan.                |
| Database    | **SQLite (`database.sqlite`)**                  | Berbasis file, ringan, nol konfigurasi server database untuk pengembangan lokal.                                      |
| Frontend    | **React 19 + TypeScript + Vite**                | *Type-safety* penuh terhadap kontrak JSON API, HMR cepat, dan struktur modular.                                       |
| Routing     | **React Router DOM v7**                         | Navigasi deklaratif antara `/`, `/orders/success`, `/admin/products`, dan `/admin/orders`.                            |
| Data Table  | **TanStack Table (`@tanstack/react-table` v9)** | Menggunakan `useLegacyTable` dari `@tanstack/react-table/legacy` untuk *sorting* kolom yang stabil.                   |
| Icons & UI  | **Lucide React + Custom CSS Variables**         | Ikon ringan dan styling terpusat di `src/index.css` dengan palet slate/white, *backdrop blur*, dan animasi CSS murni. |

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
