-- ===========================================
-- Migrasi ke Sistem Tanpa Login (Tracking Code)
-- ===========================================

-- 1. Hapus tabel lama (Cascade ke attachments & logs)
DROP TABLE IF EXISTS public.complaints CASCADE;

-- 2. Buat ulang tabel complaints dengan skema baru
CREATE TABLE public.complaints (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tracking_code TEXT UNIQUE NOT NULL,
  kategori TEXT NOT NULL CHECK (kategori IN (
    'Perundungan', 'Fasilitas', 'Pelanggaran Tata Tertib',
    'Kekerasan', 'Kehilangan Barang', 'Lainnya'
  )),
  judul TEXT NOT NULL,
  deskripsi TEXT NOT NULL,
  tanggal_kejadian DATE NOT NULL,
  waktu_kejadian TIME,
  lokasi TEXT NOT NULL,
  
  -- Data pelapor (opsional jika anonim)
  pelapor_nama TEXT,
  pelapor_nis TEXT,
  pelapor_kelas TEXT,
  is_anonim BOOLEAN DEFAULT FALSE,
  
  -- Untuk rate limiting
  ip_address TEXT,

  status TEXT NOT NULL DEFAULT 'Menunggu Review' CHECK (status IN (
    'Menunggu Review', 'Diproses', 'Selesai', 'Ditolak'
  )),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Buat ulang tabel lampiran foto
CREATE TABLE public.complaint_attachments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  complaint_id UUID REFERENCES public.complaints(id) ON DELETE CASCADE,
  file_path TEXT NOT NULL,
  file_name TEXT NOT NULL,
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Buat ulang tabel log riwayat status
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
CREATE TRIGGER complaints_updated_at
BEFORE UPDATE ON public.complaints
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ===========================================
-- Row Level Security (RLS) Baru
-- ===========================================

ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_logs ENABLE ROW LEVEL SECURITY;

-- complaints policies
-- Publik (anon) bisa insert aduan
CREATE POLICY "Publik bisa buat aduan" ON public.complaints
  FOR INSERT WITH CHECK (true);

-- Publik TIDAK BISA select secara langsung (harus via Service Role / Server Action di Next.js)
-- Hanya admin yang bisa baca semua
CREATE POLICY "Admin akses semua aduan" ON public.complaints
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- complaint_attachments policies
-- Publik bisa upload attachment saat buat aduan
CREATE POLICY "Publik insert attachment" ON public.complaint_attachments
  FOR INSERT WITH CHECK (true);

-- Hanya admin yang bisa lihat semua attachment secara default di DB
-- Publik akan mendapatkan signed url dari Server Action
CREATE POLICY "Admin akses semua attachment" ON public.complaint_attachments
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- complaint_logs policies
CREATE POLICY "Admin akses semua log" ON public.complaint_logs
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );


-- ===========================================
-- Storage bucket policies (Update)
-- ===========================================
-- Hapus policy lama
DROP POLICY IF EXISTS "Users upload complaint photos" ON storage.objects;
DROP POLICY IF EXISTS "Users view own complaint photos" ON storage.objects;
DROP POLICY IF EXISTS "Admin manage all photos" ON storage.objects;

-- Policy baru: Publik (anon & authenticated) bisa upload
CREATE POLICY "Publik upload complaint photos" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'complaint-photos');

-- Admin bisa manage semua
CREATE POLICY "Admin manage all photos" ON storage.objects
  FOR ALL USING (
    bucket_id = 'complaint-photos'
    AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );
