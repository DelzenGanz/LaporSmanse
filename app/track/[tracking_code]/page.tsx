/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/ban-ts-comment */
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Calendar, MapPin, Clock, Info, User as UserIcon } from 'lucide-react';
import { createServiceRoleClient } from '@/lib/supabase/server';
import { getSignedPhotoUrl } from '@/lib/utils/uploadPhoto';
import { formatDateTime, formatDate, formatTime } from '@/lib/utils/formatDate';

import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import StatusBadge from '@/components/complaint/StatusBadge';
import PhotoGallery from '@/components/complaint/PhotoGallery';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export const dynamic = 'force-dynamic';

export default async function TrackingDetailPage({ params }: { params: { tracking_code: string } }) {
  // Use Service Role Client to bypass RLS for public tracking
  const supabase = createServiceRoleClient();
  const trackingCode = params.tracking_code.toUpperCase();

  // Fetch complaint details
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
    .eq('tracking_code', trackingCode)
    .single();

  if (error || !complaint) {
    notFound();
  }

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
    <div className="min-h-screen flex flex-col bg-cream">
      <Navbar />
      
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4">
            <Link 
              href="/"
              className="p-2 rounded-lg text-muted hover:text-ink hover:bg-stone-200 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-display font-bold text-ink">Status Aduan</h1>
              <p className="text-sm text-muted flex items-center gap-2">
                Tiket: <code className="bg-stone-200 px-1.5 py-0.5 rounded font-mono text-espresso">{complaint.tracking_code}</code>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {complaint.status === 'Ditolak' && (
                <Card className="bg-status-rejected/5 border-status-rejected/20 !p-4">
                  <div className="flex items-start gap-3">
                    <Info className="w-5 h-5 text-status-rejected shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-status-rejected">Aduan Ditolak</h4>
                      <p className="text-sm text-status-rejected/80 mt-1">
                        {logs.find((l: any) => l.status_baru === 'Ditolak')?.catatan || 'Tidak ada alasan spesifik yang diberikan.'}
                      </p>
                    </div>
                  </div>
                </Card>
              )}

              <Card className="space-y-6">
                <div className="flex items-start justify-between gap-4 border-b border-stone-100 pb-4">
                  <div className="space-y-2">
                    <Badge color="#6B3F2A" className="bg-brown-mid/10 !text-brown-mid">
                      {complaint.kategori}
                    </Badge>
                    <h2 className="text-xl font-display font-bold text-ink leading-tight">
                      {complaint.judul}
                    </h2>
                  </div>
                  <StatusBadge status={complaint.status} size="md" />
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-semibold text-ink font-display mb-2">Deskripsi Kronologi</h3>
                    <p className="text-sm text-ink/80 leading-relaxed whitespace-pre-wrap">
                      {complaint.deskripsi}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-cream/50 p-4 rounded-xl border border-stone-100">
                    <div className="flex items-start gap-3">
                      <Calendar className="w-5 h-5 text-muted shrink-0" />
                      <div>
                        <p className="text-xs text-muted font-medium">Tanggal & Waktu Kejadian</p>
                        <p className="text-sm text-ink font-medium mt-0.5">
                          {formatDate(complaint.tanggal_kejadian)}
                          {complaint.waktu_kejadian && `, ${formatTime(complaint.waktu_kejadian)}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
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

              {/* Identity Section (if not anonim) */}
              {!complaint.is_anonim && complaint.pelapor_nama && (
                <Card className="border-stone-200">
                  <div className="flex items-center gap-2 mb-4 border-b border-stone-100 pb-3">
                    <UserIcon className="w-5 h-5 text-muted" />
                    <h3 className="font-display font-bold text-lg text-ink">
                      Data Pelapor
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-muted font-medium mb-1">Nama Lengkap</p>
                      <p className="text-sm font-medium text-ink">{complaint.pelapor_nama}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted font-medium mb-1">NIS</p>
                      <p className="text-sm font-medium text-ink">{complaint.pelapor_nis}</p>
                    </div>
                  </div>
                </Card>
              )}
            </div>

            {/* Sidebar - Timeline */}
            <div className="space-y-6">
              <Card>
                <h3 className="font-display font-bold text-lg text-ink border-b border-stone-100 pb-3 mb-4">
                  Riwayat Tindak Lanjut
                </h3>
                
                <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-stone-200 before:to-transparent">
                  
                  {/* Initial Log */}
                  <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-cream text-muted shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm relative z-10">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white p-4 rounded-xl border border-stone-100 shadow-sm relative z-10">
                      <p className="text-xs text-muted mb-1">{formatDateTime(complaint.created_at)}</p>
                      <p className="text-sm font-medium text-ink">Aduan Diterima Sistem</p>
                      <p className="text-xs text-muted mt-1">Status: Menunggu Review</p>
                    </div>
                  </div>

                  {/* Dynamic Logs */}
                  {logs.map((log: any) => (
                    <div key={log.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-surface text-espresso shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm relative z-10">
                        <div className="w-3 h-3 rounded-full bg-tan" />
                      </div>
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white p-4 rounded-xl border border-stone-100 shadow-sm relative z-10">
                        <p className="text-xs text-muted mb-1">{formatDateTime(log.created_at)}</p>
                        <p className="text-sm font-medium text-ink">
                          Status diubah menjadi <span className="font-bold">{log.status_baru}</span>
                        </p>
                        {log.catatan && (
                          <div className="mt-2 p-2.5 bg-cream rounded-lg text-sm text-ink/80 border border-tan/20">
                            {log.catatan}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
