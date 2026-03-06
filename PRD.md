PRODUCT REQUIREMENT DOCUMENT
Website Transparansi Masjid Desa

1. Tujuan Produk

Menyediakan sistem digital transparansi keuangan dan aktivitas masjid desa. Sistem memungkinkan masyarakat melihat laporan infaq, pengeluaran, dan saldo masjid secara terbuka melalui website.

Masalah saat ini.
• Informasi keuangan disampaikan manual melalui toa.
• Masyarakat sulit mengetahui laporan detail.
• Data tidak terdokumentasi rapi.

Tujuan solusi.
• Transparansi keuangan masjid.
• Manajemen transaksi terstruktur.
• Laporan dapat diakses kapan saja melalui web.

Target pengguna.
• Pengurus masjid
• Bendahara masjid
• Pemerintah desa
• Masyarakat umum

2. Ruang Lingkup Sistem

Sistem terdiri dari dua aplikasi utama.

Backend API
• Framework Laravel
• Database MySQL
• Dokumentasi API Swagger UI

Frontend Website
• Framework NextJS
• HTTP Client Axios
• Data Fetching Tanstack Query
• UI Component ShadCN UI
• Styling TailwindCSS
• Responsive design mobile first

3. Arsitektur Sistem

Arsitektur menggunakan separation of concern.

Frontend
NextJS application.

Layer utama.
• UI layer. Komponen tampilan
• Service layer. Axios API client
• State layer. Tanstack Query
• Layout layer

Backend
Laravel REST API.

Layer utama.
• Controller
• Service
• Repository
• Model
• Request validation

Database
MySQL relational database.

4. User Role

Admin Desa
• Mengelola seluruh masjid dan mushola
• Mengelola user
• Melihat seluruh laporan

Admin Masjid
• Mengelola transaksi masjid
• Mengelola pengumuman
• Membuat laporan bulanan

Bendahara
• Input pemasukan
• Input pengeluaran
• Upload bukti transaksi

Masyarakat
• Melihat laporan keuangan
• Melihat saldo masjid
• Melihat pengumuman

5. Fitur Utama

Dashboard Publik
Menampilkan ringkasan keuangan semua masjid.

Informasi yang tampil.
• Total saldo semua masjid
• Grafik pemasukan dan pengeluaran
• Pengumuman terbaru
• Jumlah transaksi bulan ini

Detail Masjid
Menampilkan informasi setiap masjid atau mushola.

Informasi.
• Nama masjid
• Alamat
• Total saldo
• Grafik transaksi
• Riwayat transaksi

Manajemen Transaksi
Digunakan oleh bendahara dan admin.

Fitur.
• Input pemasukan
• Input pengeluaran
• Upload bukti transaksi
• Kategori transaksi

Laporan Keuangan
Laporan transparansi untuk publik.

Fitur.
• Filter masjid
• Filter tanggal
• Total pemasukan
• Total pengeluaran
• Saldo akhir

Pengumuman Masjid
Digunakan untuk informasi kegiatan.

Contoh.
• Jadwal pengajian
• Agenda ramadhan
• Pengumuman kegiatan desa

Manajemen User
Admin desa dapat membuat user.

Role.
• Admin desa
• Admin masjid
• Bendahara

6. Database Schema

Table masjids
• id
• name
• type. masjid atau mushola
• address
• description
• created_at
• updated_at

Table users
• id
• name
• email
• password
• role
• masjid_id
• created_at
• updated_at

Table donors
• id
• name
• phone
• is_anonymous
• created_at

Table categories
• id
• name
• type. income atau expense

Table transactions
• id
• masjid_id
• category_id
• donor_id
• amount
• transaction_type
• payment_method
• description
• proof_file
• created_by
• created_at

Table announcements
• id
• masjid_id
• title
• content
• publish_date
• created_by

Table monthly_reports
• id
• masjid_id
• month
• year
• total_income
• total_expense
• ending_balance
• status

7. API Endpoint

Authentication

POST /api/login
POST /api/logout
GET /api/profile

Masjid

GET /api/masjids
GET /api/masjids/{id}
POST /api/masjids
PUT /api/masjids/{id}
DELETE /api/masjids/{id}

Transaksi

GET /api/transactions
POST /api/transactions
GET /api/transactions/{id}
PUT /api/transactions/{id}
DELETE /api/transactions/{id}

Kategori

GET /api/categories
POST /api/categories

Pengumuman

GET /api/announcements
POST /api/announcements
PUT /api/announcements/{id}

Laporan

GET /api/reports
GET /api/reports/monthly

Swagger documentation tersedia di.

api/docs

8. Struktur Backend Laravel

app

Controllers
• AuthController
• MasjidController
• TransactionController
• AnnouncementController
• ReportController

Services
• TransactionService
• ReportService
• MasjidService

Repositories
• TransactionRepository
• MasjidRepository
• ReportRepository

Models
• Masjid
• Transaction
• Category
• User

Requests
• StoreTransactionRequest
• UpdateTransactionRequest

9. Struktur Frontend NextJS

src

app
• dashboard
• masjid
• laporan
• pengumuman

components
• navbar
• transaction-table
• chart-income-expense
• masjid-card

services
• api.ts
• transaction.service.ts
• masjid.service.ts

hooks
• useTransactions
• useMasjids
• useReports

layouts
• dashboard-layout
• public-layout

10. UI Halaman

Halaman Beranda
• ringkasan saldo
• grafik pemasukan pengeluaran
• pengumuman

Halaman Masjid
• daftar masjid
• detail masjid

Halaman Laporan
• filter tanggal
• tabel transaksi
• total saldo

Dashboard Admin
• input transaksi
• manajemen user
• publish laporan

11. Prinsip UI

Gunakan pendekatan mobile first.

Aturan UI.
• responsive layout
• touch friendly button
• tabel yang bisa scroll horizontal
• grafik sederhana dan jelas

Framework UI.
• ShadCN UI
• TailwindCSS

12. Non Functional Requirement

Keamanan
• authentication JWT atau sanctum
• role based access control

Performa
• pagination untuk transaksi
• caching query Tanstack Query

Reliability
• backup database harian
• logging error

Usability
• UI sederhana
• loading state jelas
• mobile friendly

13. Roadmap Pengembangan

Phase 1
• authentication
• manajemen masjid
• input transaksi

Phase 2
• laporan otomatis
• grafik dashboard
• pengumuman

Phase 3
• donasi online
• QRIS payment
• notifikasi WhatsApp

14. Deployment

Backend
• VPS atau cloud server
• Nginx
• PHP 8.3
• MySQL

Frontend
• Vercel atau VPS

15. KPI Keberhasilan

• seluruh transaksi masjid tercatat digital
• masyarakat dapat melihat laporan kapan saja
• laporan keuangan bulanan tersedia otomatis