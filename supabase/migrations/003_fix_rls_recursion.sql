-- ===========================================
-- Fix Infinite Recursion pada RLS Profiles
-- ===========================================

-- 1. Buat fungsi helper (SECURITY DEFINER) untuk mengecek apakah user adalah admin.
-- Fungsi ini akan bypass RLS pada tabel profiles sehingga tidak memicu infinite loop.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 2. Hapus policy lama yang menyebabkan infinite loop
DROP POLICY IF EXISTS "Admin baca semua profil" ON public.profiles;
DROP POLICY IF EXISTS "Admin akses semua aduan" ON public.complaints;
DROP POLICY IF EXISTS "Admin akses semua attachment" ON public.complaint_attachments;
DROP POLICY IF EXISTS "Admin akses semua log" ON public.complaint_logs;
DROP POLICY IF EXISTS "Admin manage all photos" ON storage.objects;

-- 3. Buat ulang policy dengan menggunakan fungsi helper is_admin()
CREATE POLICY "Admin baca semua profil" ON public.profiles
  FOR SELECT USING (public.is_admin());

CREATE POLICY "Admin akses semua aduan" ON public.complaints
  FOR ALL USING (public.is_admin());

CREATE POLICY "Admin akses semua attachment" ON public.complaint_attachments
  FOR ALL USING (public.is_admin());

CREATE POLICY "Admin akses semua log" ON public.complaint_logs
  FOR ALL USING (public.is_admin());

-- Perbaiki policy storage
CREATE POLICY "Admin manage all photos" ON storage.objects
  FOR ALL USING (
    bucket_id = 'complaint-photos'
    AND public.is_admin()
  );
