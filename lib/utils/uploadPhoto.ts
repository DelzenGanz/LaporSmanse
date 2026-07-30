import { type SupabaseClient } from '@supabase/supabase-js';

export async function uploadComplaintPhoto(
  supabase: SupabaseClient,
  file: File,
  complaintId: string
): Promise<string> {
  const ext = file.name.split('.').pop();
  const fileName = `${complaintId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  const { error } = await supabase.storage
    .from('complaint-photos')
    .upload(fileName, file, { cacheControl: '3600', upsert: false });

  if (error) throw new Error('Upload foto gagal: ' + error.message);
  return fileName;
}

export async function getSignedPhotoUrl(
  supabase: SupabaseClient,
  filePath: string
): Promise<string> {
  const { data, error } = await supabase.storage
    .from('complaint-photos')
    .createSignedUrl(filePath, 3600);

  if (error) throw error;
  return data.signedUrl;
}

export const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
export const MAX_FILES = 5;

export function validateFile(file: File): string | null {
  if (!ALLOWED_FILE_TYPES.includes(file.type)) {
    return 'Tipe file tidak didukung. Gunakan JPG, PNG, atau WebP.';
  }
  if (file.size > MAX_FILE_SIZE) {
    return 'Ukuran file terlalu besar. Maksimal 5MB.';
  }
  return null;
}
