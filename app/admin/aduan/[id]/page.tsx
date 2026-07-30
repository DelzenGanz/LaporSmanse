/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/ban-ts-comment */
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Calendar, MapPin, Clock, User as UserIcon, BookOpen, ShieldAlert } from 'lucide-react';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getSignedPhotoUrl } from '@/lib/utils/uploadPhoto';
import { formatDateTime, formatDate, formatTime } from '@/lib/utils/formatDate';

import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import StatusBadge from '@/components/complaint/StatusBadge';
import PhotoGallery from '@/components/complaint/PhotoGallery';
import ReviewPanel from '@/components/admin/ReviewPanel';

export const dynamic = 'force-dynamic';

export default async function AdminDetailAduanPage({ params }: { params: { id: string } }) {
  const supabase = createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/admin/login');

  // Fetch complaint details with all related data
  const { data: complaint, error } = await supabase
    .from('complaints')
    .select(`
      *,
      complaint_attachments (*),
      complaint_logs (
        *,
        profiles (full_name, role)
      )
    `)
    .eq('id', params.id)
    .single();

  if (error || !complaint) notFound();

  // Get signed URLs for photos
  if (complaint.complaint_attachments?.length > 0) {
    for (const attachment of complaint.complaint_attachments) {
      try {
        attachment.signed_url = await getSignedPhotoUrl(supabase, attachment.file_path);
      } catch {
        console.error('Failed to get signed url for', attachment.file_path);
      }
    }
  }

  // Sort logs by created_at DESC
  const logs = complaint.complaint_logs?.sort(
    (a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  ) || [];

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link 
          href="/admin/aduan"
          className="p-2 rounded-lg text-muted hover:text-ink hover:bg-stone-200 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-display font-bold text-ink">Detail Review Aduan</h1>
          <p className="text-sm text-muted">ID: {complaint.id}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-stone-100 pb-4">
              <div className="space-y-2">
                <Badge color="#6B3F2A" className="bg-brown-mid/10 !text-brown-mid">
                  {complaint.kategori}
                </Badge>
                <h2 className="text-xl font-display font-bold text-ink leading-tight">
                  {complaint.judul}
                </h2>
                <p className="text-xs text-muted flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Masuk pada: {formatDateTime(complaint.created_at)}
                </p>
              </div>
              <StatusBadge status={complaint.status} size="md" />
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-ink font-display mb-2">Deskripsi Kronologi</h3>
                <div className="p-4 bg-stone-50 rounded-xl border border-stone-100">
                  <p className="text-sm text-ink/80 leading-relaxed whitespace-pre-wrap">
                    {complaint.deskripsi}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-start gap-3 p-4 bg-cream/50 rounded-xl border border-stone-100">
                  <Calendar className="w-5 h-5 text-muted shrink-0" />
                  <div>
                    <p className="text-xs text-muted font-medium">Tanggal & Waktu Kejadian</p>
                    <p className="text-sm text-ink font-medium mt-0.5">
                      {formatDate(complaint.tanggal_kejadian)}
                      {complaint.waktu_kejadian && `, ${formatTime(complaint.waktu_kejadian)}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 bg-cream/50 rounded-xl border border-stone-100">
                  <MapPin className="w-5 h-5 text-muted shrink-0" />
                  <div>
                    <p className="text-xs text-muted font-medium">Lokasi Kejadian</p>
                    <p className="text-sm text-ink font-medium mt-0.5">{complaint.lokasi}</p>
                  </div>
                </div>
              </div>
            </div>

            {complaint.complaint_attachments?.length > 0 && (
              <div className="border-t border-stone-100 pt-6">
                <h3 className="text-sm font-semibold text-ink font-display mb-4">Lampiran Foto Bukti</h3>
                <PhotoGallery photos={complaint.complaint_attachments} />
              </div>
            )}
          </Card>

          {/* Reporter Identity (Admin Only) */}
          <Card className={`border ${complaint.is_anonim ? 'border-status-rejected/30 bg-status-rejected/5' : 'border-stone-200'}`}>
            <h3 className="font-display font-bold text-lg text-ink border-b border-stone-100/50 pb-3 mb-4 flex items-center gap-2">
              <UserIcon className="w-5 h-5 text-muted" />
              Identitas Pelapor
              {complaint.is_anonim && (
                <Badge color="#7F1D1D" className="bg-status-rejected/10 !text-status-rejected ml-2">
                  <ShieldAlert className="w-3 h-3 mr-1" />
                  Aduan Anonim
                </Badge>
              )}
            </h3>

            {complaint.is_anonim && (
              <p className="text-sm text-status-rejected/80 mb-4 bg-white/50 p-3 rounded-lg border border-status-rejected/10">
                <strong>Perhatian:</strong> Pelapor memilih untuk merahasiakan identitasnya. 
                Data ini hanya ditampilkan kepada admin untuk keperluan verifikasi. 
                Mohon jaga kerahasiaan identitas pelapor saat menindaklanjuti.
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted font-medium mb-1">Nama Lengkap</p>
                <p className="text-sm font-medium text-ink">{complaint.pelapor_nama || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-muted font-medium mb-1">Nomor Induk Siswa (NIS)</p>
                <p className="text-sm font-medium text-ink">{complaint.pelapor_nis || '-'}</p>
              </div>
              <div className="sm:col-span-2 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-muted" />
                <p className="text-sm font-medium text-ink">Kelas: {complaint.pelapor_kelas || '-'}</p>
              </div>
              <div className="sm:col-span-2 flex items-center gap-2 border-t border-stone-100 pt-3">
                <p className="text-xs text-muted font-medium">IP Address:</p>
                <p className="text-sm font-mono text-ink bg-stone-100 px-2 py-0.5 rounded">{complaint.ip_address || 'Tidak ada'}</p>
              </div>
            </div>
          </Card>
          
          {/* Timeline Log History */}
          {logs.length > 0 && (
            <Card>
              <h3 className="font-display font-bold text-lg text-ink border-b border-stone-100 pb-3 mb-4">
                Log Perubahan Status
              </h3>
              <div className="space-y-4">
                {logs.map((log: any) => (
                  <div key={log.id} className="flex gap-4 p-4 rounded-xl border border-stone-100 bg-stone-50">
                    <div className="w-8 h-8 rounded-full bg-espresso/10 text-espresso flex items-center justify-center shrink-0">
                      <UserIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-ink">
                        {log.profiles?.full_name} <span className="text-muted font-normal text-xs">(Admin)</span>
                      </p>
                      <p className="text-xs text-muted my-1">{formatDateTime(log.created_at)}</p>
                      <p className="text-sm text-ink/80 mt-2">
                        Mengubah status menjadi <strong>{log.status_baru}</strong>
                      </p>
                      {log.catatan && (
                        <p className="text-sm text-ink/70 mt-1 bg-white p-2 rounded border border-stone-200">
                          Catatan: {log.catatan}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Action Panel Sidebar */}
        <div>
          <ReviewPanel complaintId={complaint.id} currentStatus={complaint.status} />
        </div>
      </div>
    </div>
  );
}
