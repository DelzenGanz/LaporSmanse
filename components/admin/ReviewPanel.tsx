/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/ban-ts-comment */
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Textarea from '@/components/ui/Textarea';
import { ConfirmModal } from '@/components/ui/Modal';
import { type ComplaintStatus } from '@/lib/types';
import { createClient } from '@/lib/supabase/client';

interface ReviewPanelProps {
  complaintId: string;
  currentStatus: ComplaintStatus;
}

export default function ReviewPanel({ complaintId, currentStatus }: ReviewPanelProps) {
  const router = useRouter();
  const supabase = createClient();
  
  const [catatan, setCatatan] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    action: 'process' | 'complete' | 'reject' | null;
  }>({ isOpen: false, action: null });

  const getTargetStatus = (action: string): ComplaintStatus => {
    switch (action) {
      case 'process': return 'Diproses';
      case 'complete': return 'Selesai';
      case 'reject': return 'Ditolak';
      default: return 'Menunggu Review';
    }
  };

  const handleAction = async () => {
    if (!confirmState.action) return;
    
    const targetStatus = getTargetStatus(confirmState.action);
    
    // Validation for reject
    if (confirmState.action === 'reject' && catatan.length < 20) {
      toast.error('Alasan penolakan minimal 20 karakter.');
      setConfirmState({ isOpen: false, action: null });
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Get current admin
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error('Sesi tidak valid.');

      // 2. Update complaint status
      const { error: updateError } = await supabase
        .from('complaints')
        .update({ status: targetStatus })
        .eq('id', complaintId);

      if (updateError) throw updateError;

      // 3. Insert log
      const { error: logError } = await supabase
        .from('complaint_logs')
        .insert({
          complaint_id: complaintId,
          admin_id: user.id,
          status_lama: currentStatus,
          status_baru: targetStatus,
          catatan: catatan.trim() || null,
        });

      if (logError) throw logError;

      toast.success(`Aduan ditandai sebagai ${targetStatus}`);
      setCatatan('');
      router.refresh();

    } catch (error: any) {
      console.error('Review action error:', error);
      toast.error('Gagal memproses aduan: ' + error.message);
    } finally {
      setIsSubmitting(false);
      setConfirmState({ isOpen: false, action: null });
    }
  };

  // If complaint is finished or rejected, don't show action panel, just info
  if (currentStatus === 'Selesai' || currentStatus === 'Ditolak') {
    return (
      <Card className="bg-stone-50 border-stone-200">
        <h3 className="font-display font-bold text-ink mb-2">Status Akhir</h3>
        <p className="text-sm text-muted">
          Aduan ini sudah ditutup dengan status <strong className="text-ink">{currentStatus}</strong>. 
          Tidak ada aksi lanjutan yang dapat dilakukan.
        </p>
      </Card>
    );
  }

  return (
    <>
      <Card className="sticky top-6">
        <h3 className="font-display font-bold text-lg text-ink border-b border-stone-100 pb-3 mb-4">
          Tindak Lanjut Admin
        </h3>

        <div className="space-y-5">
          <Textarea
            label="Catatan Tindak Lanjut / Alasan"
            placeholder="Tuliskan catatan proses atau alasan penolakan di sini..."
            hint="Catatan ini dapat dilihat oleh pelapor."
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
          />

          <div className="flex flex-col gap-3 pt-2">
            {currentStatus === 'Menunggu Review' && (
              <Button
                variant="primary"
                icon={<RefreshCw className="w-4 h-4" />}
                className="w-full justify-center"
                onClick={() => setConfirmState({ isOpen: true, action: 'process' })}
              >
                Tandai Sedang Diproses
              </Button>
            )}

            {currentStatus === 'Diproses' && (
              <Button
                className="w-full justify-center bg-status-done hover:bg-status-done/90 focus:ring-status-done/30 text-white"
                icon={<CheckCircle className="w-4 h-4" />}
                onClick={() => setConfirmState({ isOpen: true, action: 'complete' })}
              >
                Tandai Selesai
              </Button>
            )}

            <Button
              variant="danger"
              icon={<XCircle className="w-4 h-4" />}
              className="w-full justify-center"
              onClick={() => {
                if (catatan.length < 20) {
                  toast.error('Silakan isi catatan alasan penolakan minimal 20 karakter terlebih dahulu.');
                  return;
                }
                setConfirmState({ isOpen: true, action: 'reject' });
              }}
            >
              Tolak Aduan
            </Button>
          </div>
        </div>
      </Card>

      <ConfirmModal
        isOpen={confirmState.isOpen}
        onClose={() => !isSubmitting && setConfirmState({ isOpen: false, action: null })}
        onConfirm={handleAction}
        title="Konfirmasi Tindak Lanjut"
        message={
          confirmState.action === 'process' 
            ? "Apakah Anda yakin akan memproses aduan ini? Status akan berubah dan pelapor akan diberitahu."
            : confirmState.action === 'complete'
            ? "Apakah Anda yakin aduan ini telah diselesaikan dengan baik?"
            : "Apakah Anda yakin akan menolak aduan ini? Pastikan alasan penolakan sudah jelas."
        }
        confirmText="Ya, Lanjutkan"
        confirmVariant={confirmState.action === 'reject' ? 'danger' : 'primary'}
        loading={isSubmitting}
      />
    </>
  );
}
