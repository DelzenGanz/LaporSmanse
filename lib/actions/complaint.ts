
'use server';

import { headers } from 'next/headers';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { customAlphabet } from 'nanoid';

// Function to generate tracking code (e.g., ADUAN-X7M9A)
const nanoid = customAlphabet('123456789ABCDEFGHJKLMNPQRSTUVWXYZ', 5);
function generateTrackingCode() {
  return `ADUAN-${nanoid()}`;
}

type ComplaintData = {
  kategori: string;
  judul: string;
  deskripsi: string;
  tanggal_kejadian: string;
  waktu_kejadian?: string;
  lokasi: string;
  is_anonim: boolean;
  pelapor_nama?: string;
  pelapor_nis?: string;
  pelapor_kelas?: string;
};

export async function submitComplaintAction(formData: ComplaintData) {
  const supabase = createServerSupabaseClient();
  
  // Get IP address for rate limiting
  const headersList = headers();
  const ipAddress = headersList.get('x-forwarded-for') || 
                    headersList.get('x-real-ip') || 
                    'any-ip';

  // 1. Check Rate Limit (Max 3 per day per IP)
  if (ipAddress !== 'any-ip') {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { count, error: countError } = await supabase
      .from('complaints')
      .select('*', { count: 'exact', head: true })
      .eq('ip_address', ipAddress)
      .gte('created_at', today.toISOString());

    if (countError) {
      throw new Error('Gagal memverifikasi batasan aduan');
    }

    if (count && count >= 3) {
      throw new Error('Limit tercapai: Anda hanya dapat mengirim maksimal 3 aduan per hari.');
    }
  }

  // 2. Generate Tracking Code
  let trackingCode = '';
  let isUnique = false;
  
  while (!isUnique) {
    trackingCode = generateTrackingCode();
    const { data } = await supabase
      .from('complaints')
      .select('id')
      .eq('tracking_code', trackingCode)
      .single();
      
    if (!data) {
      isUnique = true;
    }
  }

  // 3. Insert Complaint
  const isAnonim = formData.is_anonim;
  
  const { data: complaintData, error: insertError } = await supabase
    .from('complaints')
    .insert({
      tracking_code: trackingCode,
      kategori: formData.kategori,
      judul: formData.judul,
      deskripsi: formData.deskripsi,
      tanggal_kejadian: formData.tanggal_kejadian,
      waktu_kejadian: formData.waktu_kejadian || null,
      lokasi: formData.lokasi,
      is_anonim: isAnonim,
      pelapor_nama: isAnonim ? null : formData.pelapor_nama,
      pelapor_nis: isAnonim ? null : formData.pelapor_nis,
      pelapor_kelas: isAnonim ? null : formData.pelapor_kelas,
      ip_address: ipAddress,
      status: 'Menunggu Review'
    })
    .select('id, tracking_code')
    .single();

  if (insertError) {
    console.error('Insert error:', insertError);
    throw new Error('Gagal menyimpan aduan. Silakan coba lagi.');
  }

  return { success: true, complaintId: complaintData.id, trackingCode: complaintData.tracking_code };
}
