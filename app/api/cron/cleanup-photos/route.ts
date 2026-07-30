/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/ban-ts-comment */
import { NextResponse } from 'next/server';
import { createServiceRoleClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  // 1. Verifikasi Vercel Cron Secret (keamanan)
  // Vercel akan mengirimkan header Authorization dengan format: Bearer <CRON_SECRET>
  const authHeader = request.headers.get('authorization');
  if (
    process.env.NODE_ENV === 'production' &&
    authHeader !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createServiceRoleClient();

  try {
    // 2. Cari semua lampiran dari aduan yang statusnya 'Selesai' atau 'Ditolak'
    const { data: attachments, error: fetchError } = await supabase
      .from('complaint_attachments')
      .select('id, file_path, complaint_id, complaints!inner(status)')
      .in('complaints.status', ['Selesai', 'Ditolak']);

    if (fetchError) {
      throw fetchError;
    }

    if (!attachments || attachments.length === 0) {
      return NextResponse.json({ message: 'Tidak ada foto yang perlu dihapus.' });
    }

    // 3. Kumpulkan file_path dan ID yang akan dihapus
    const filePaths = attachments.map((att) => att.file_path);
    const attachmentIds = attachments.map((att) => att.id);

    // 4. Hapus dari Supabase Storage
    const { error: storageError } = await supabase.storage
      .from('complaint-photos')
      .remove(filePaths);

    if (storageError) {
      console.error('Storage deletion error:', storageError);
      // Tetap lanjutkan untuk menghapus database jika storage error sebagian, 
      // tapi lebih aman throw jika storage sepenuhnya gagal
      throw storageError;
    }

    // 5. Hapus record dari database (Tabel complaint_attachments)
    const { error: dbError } = await supabase
      .from('complaint_attachments')
      .delete()
      .in('id', attachmentIds);

    if (dbError) {
      throw dbError;
    }

    return NextResponse.json({
      message: `Berhasil menghapus ${filePaths.length} foto.`,
      deleted_files: filePaths,
    });

  } catch (error: any) {
    console.error('Cron Cleanup Error:', error);
    return NextResponse.json(
      { error: 'Gagal melakukan pembersihan', details: error.message },
      { status: 500 }
    );
  }
}
