export type UserRole = 'siswa' | 'admin';

export type ComplaintStatus = 'Menunggu Review' | 'Diproses' | 'Selesai' | 'Ditolak';

export type ComplaintCategory =
  | 'Perundungan'
  | 'Fasilitas'
  | 'Pelanggaran Tata Tertib'
  | 'Kekerasan'
  | 'Kehilangan Barang'
  | 'Lainnya';

export interface Profile {
  id: string;
  full_name: string;
  nis: string;
  kelas: string | null;
  role: UserRole;
  created_at: string;
}

export interface Complaint {
  id: string;
  tracking_code: string;
  kategori: ComplaintCategory;
  judul: string;
  deskripsi: string;
  tanggal_kejadian: string;
  waktu_kejadian: string | null;
  lokasi: string;
  is_anonim: boolean;
  pelapor_nama: string | null;
  pelapor_nis: string | null;
  pelapor_kelas: string | null;
  ip_address: string | null;
  status: ComplaintStatus;
  created_at: string;
  updated_at: string;
  // Joined fields
  complaint_attachments?: ComplaintAttachment[];
  complaint_logs?: ComplaintLog[];
}

export interface ComplaintAttachment {
  id: string;
  complaint_id: string;
  file_path: string;
  file_name: string;
  uploaded_at: string;
  // Client-side
  signed_url?: string;
}

export interface ComplaintLog {
  id: string;
  complaint_id: string;
  admin_id: string | null;
  status_lama: string | null;
  status_baru: string;
  catatan: string | null;
  created_at: string;
  // Joined fields
  profiles?: Profile;
}

export interface ComplaintStats {
  total: number;
  menunggu_review: number;
  diproses: number;
  selesai: number;
  ditolak: number;
}

export const KATEGORI_OPTIONS: { value: ComplaintCategory; label: string; icon: string }[] = [
  { value: 'Perundungan', label: 'Perundungan', icon: 'ShieldAlert' },
  { value: 'Fasilitas', label: 'Fasilitas', icon: 'Building2' },
  { value: 'Pelanggaran Tata Tertib', label: 'Pelanggaran Tata Tertib', icon: 'BookX' },
  { value: 'Kekerasan', label: 'Kekerasan', icon: 'AlertTriangle' },
  { value: 'Kehilangan Barang', label: 'Kehilangan Barang', icon: 'PackageSearch' },
  { value: 'Lainnya', label: 'Lainnya', icon: 'MoreHorizontal' },
];

export const KELAS_OPTIONS: string[] = [
  'X IPA 1', 'X IPA 2', 'X IPA 3', 'X IPA 4',
  'X IPS 1', 'X IPS 2', 'X IPS 3',
  'XI IPA 1', 'XI IPA 2', 'XI IPA 3', 'XI IPA 4',
  'XI IPS 1', 'XI IPS 2', 'XI IPS 3',
  'XII IPA 1', 'XII IPA 2', 'XII IPA 3', 'XII IPA 4',
  'XII IPS 1', 'XII IPS 2', 'XII IPS 3',
];

export const STATUS_CONFIG: Record<ComplaintStatus, { color: string; bgClass: string; icon: string }> = {
  'Menunggu Review': { color: '#B45309', bgClass: 'bg-status-pending', icon: 'Clock' },
  'Diproses': { color: '#2D6A4F', bgClass: 'bg-status-process', icon: 'RefreshCw' },
  'Selesai': { color: '#1B4332', bgClass: 'bg-status-done', icon: 'CheckCircle' },
  'Ditolak': { color: '#7F1D1D', bgClass: 'bg-status-rejected', icon: 'XCircle' },
};
