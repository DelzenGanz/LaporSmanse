-- ===========================================
-- Sistem Aduan Siswa SMAN 11 Semarang
-- Initial Database Migration
-- ===========================================

-- 1. Extend Supabase auth.users dengan profil siswa
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT NOT NULL,
  nis TEXT UNIQUE NOT NULL,
  kelas TEXT,
  role TEXT NOT NULL DEFAULT 'siswa' CHECK (role IN ('siswa', 'admin')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabel aduan utama
CREATE TABLE public.complaints (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  kategori TEXT NOT NULL CHECK (kategori IN (
    'Perundungan', 'Fasilitas', 'Pelanggaran Tata Tertib',
    'Kekerasan', 'Kehilangan Barang', 'Lainnya'
  )),
  judul TEXT NOT NULL,
  deskripsi TEXT NOT NULL,
  tanggal_kejadian DATE NOT NULL,
  waktu_kejadian TIME,
  lokasi TEXT NOT NULL,
  is_anonim BOOLEAN DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'Menunggu Review' CHECK (status IN (
    'Menunggu Review', 'Diproses', 'Selesai', 'Ditolak'
  )),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Lampiran foto bukti
CREATE TABLE public.complaint_attachments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  complaint_id UUID REFERENCES public.complaints(id) ON DELETE CASCADE,
  file_path TEXT NOT NULL,
  file_name TEXT NOT NULL,
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Log riwayat perubahan status (audit trail)
CREATE TABLE public.complaint_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  complaint_id UUID REFERENCES public.complaints(id) ON DELETE CASCADE,
  admin_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  status_lama TEXT,
  status_baru TEXT NOT NULL,
  catatan TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ===========================================
-- Trigger: auto-update updated_at pada complaints
-- ===========================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER complaints_updated_at
BEFORE UPDATE ON public.complaints
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ===========================================
-- Row Level Security (RLS)
-- ===========================================

-- Aktifkan RLS semua tabel
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_logs ENABLE ROW LEVEL SECURITY;

-- profiles policies
CREATE POLICY "Siswa baca profil sendiri" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Admin baca semua profil" ON public.profiles
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "User insert profil sendiri" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "User update profil sendiri" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- complaints policies
CREATE POLICY "Siswa baca aduan sendiri" ON public.complaints
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Siswa buat aduan" ON public.complaints
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admin akses semua aduan" ON public.complaints
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- complaint_attachments policies
CREATE POLICY "User lihat attachment aduan sendiri" ON public.complaint_attachments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.complaints
      WHERE complaints.id = complaint_attachments.complaint_id
      AND complaints.user_id = auth.uid()
    )
  );

CREATE POLICY "User insert attachment" ON public.complaint_attachments
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.complaints
      WHERE complaints.id = complaint_attachments.complaint_id
      AND complaints.user_id = auth.uid()
    )
  );

CREATE POLICY "Admin akses semua attachment" ON public.complaint_attachments
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- complaint_logs policies
CREATE POLICY "User lihat log aduan sendiri" ON public.complaint_logs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.complaints
      WHERE complaints.id = complaint_logs.complaint_id
      AND complaints.user_id = auth.uid()
    )
  );

CREATE POLICY "Admin akses semua log" ON public.complaint_logs
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ===========================================
-- Storage bucket policies (run in Supabase SQL Editor)
-- ===========================================
-- Note: Create bucket 'complaint-photos' via Supabase Dashboard
-- with allowed MIME types: image/jpeg, image/png, image/webp
-- and max file size: 5MB

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'complaint-photos',
  'complaint-photos',
  false,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
) ON CONFLICT (id) DO NOTHING;

-- Storage policies
CREATE POLICY "Users upload complaint photos" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'complaint-photos'
    AND auth.role() = 'authenticated'
  );

CREATE POLICY "Users view own complaint photos" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'complaint-photos'
    AND auth.role() = 'authenticated'
  );

CREATE POLICY "Admin manage all photos" ON storage.objects
  FOR ALL USING (
    bucket_id = 'complaint-photos'
    AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );
