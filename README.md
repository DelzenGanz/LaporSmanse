# Sistem Aduan Siswa SMAN 11 Semarang (LaporSMANSE)

Platform full-stack web application untuk sistem pengaduan siswa, dibangun dengan **Next.js 14 (App Router)**, **Supabase**, dan **Tailwind CSS**.

## Teknologi yang Digunakan
- **Framework**: Next.js 14 (App Router)
- **Database & Auth**: Supabase (PostgreSQL)
- **Storage**: Supabase Storage
- **Styling**: Tailwind CSS
- **Form & Validation**: react-hook-form + Zod
- **Charts**: Recharts
- **Icons**: lucide-react

## Panduan Instalasi & Setup

### 1. Kloning dan Instalasi
Pastikan Anda sudah menginstal Node.js versi terbaru.
```bash
# Install dependencies
npm install
```

### 2. Konfigurasi Supabase
Sistem ini membutuhkan Supabase sebagai backend.
1. Buat project baru di [Supabase](https://supabase.com/).
2. Masuk ke menu **SQL Editor** di dashboard Supabase.
3. Copy dan jalankan seluruh query SQL dari file `supabase/migrations/001_initial_schema.sql` untuk membuat tabel, triggers, Row Level Security (RLS) policies, dan storage bucket.

### 3. Setup Storage
Bucket `complaint-photos` akan otomatis dibuat jika Anda menjalankan script SQL di atas.
Pastikan bucket ini diatur sebagai **Private** dengan batasan ukuran file 5MB dan hanya menerima gambar (`image/jpeg`, `image/png`, `image/webp`).

### 4. Konfigurasi Environment Variables
1. Duplikat file `.env.local.example` dan ubah namanya menjadi `.env.local`.
2. Isi nilai dari dashboard Supabase Anda (Project Settings > API).
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 5. Membuat Akun Admin Pertama
Karena sistem ini berbasis tiket tanpa login untuk siswa, pembuatan akun Admin harus dilakukan manual via Supabase:
1. Buka dashboard Supabase > **Authentication** > **Users**.
2. Klik **Add User** -> **Create new user**. Masukkan email (misal: `admin@smanse.sch.id`) dan password.
3. Setelah user terbuat, *copy* nilai **User UID**.
4. Buka **Table Editor** > tabel `profiles`, lalu klik **Insert row**.
5. Masukkan **User UID** ke kolom `id`, isi `full_name` (misal: Admin SMANSE), `nis` (bebas, misal: ADMIN), dan pastikan `role` diset menjadi `admin`.
6. Akun tersebut sekarang bisa login melalui portal admin di `/admin/login`.

### 6. Menjalankan Aplikasi Lokal
```bash
npm run dev
```
Buka [http://localhost:3000](http://localhost:3000) di browser Anda.

## Akses Role
- **Siswa (Publik)**: Bisa membuat aduan baru, mengunggah bukti foto, dan memantau status aduan menggunakan *Tracking Code* (Kode Pelacakan) tanpa perlu login. Identitas pelapor bisa disamarkan (anonim).
- **Admin**: Memiliki akses ke dashboard statistik, bisa melihat seluruh aduan (termasuk identitas asli pelapor anonim untuk keperluan verifikasi), memproses, menyelesaikan, atau menolak aduan. Admin login melalui URL khusus: `/admin/login`.

## Lisensi
Aplikasi ini dibuat khusus untuk SMAN 11 Semarang.
