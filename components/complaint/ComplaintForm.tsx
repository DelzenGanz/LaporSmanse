/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/ban-ts-comment */
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import toast from 'react-hot-toast';
import { Info, Send } from 'lucide-react';

import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { ConfirmModal } from '@/components/ui/Modal';
import PhotoUploader from './PhotoUploader';

import { KATEGORI_OPTIONS, KELAS_OPTIONS } from '@/lib/types';
import { createClient } from '@/lib/supabase/client';
import { uploadComplaintPhoto } from '@/lib/utils/uploadPhoto';
import { submitComplaintAction } from '@/lib/actions/complaint';

// Validation Schema
const complaintSchema = z.object({
  kategori: z.string().min(1, 'Kategori harus dipilih'),
  judul: z.string()
    .min(5, 'Judul minimal 5 karakter')
    .max(100, 'Judul maksimal 100 karakter'),
  deskripsi: z.string()
    .min(50, 'Deskripsi kronologi minimal 50 karakter')
    .max(2000, 'Deskripsi maksimal 2000 karakter'),
  tanggal_kejadian: z.string().min(1, 'Tanggal kejadian harus diisi'),
  waktu_kejadian: z.string().optional(),
  lokasi: z.string().min(3, 'Lokasi kejadian harus diisi dengan jelas'),
  is_anonim: z.boolean(),
  pelapor_nama: z.string().optional(),
  pelapor_nis: z.string().optional(),
  pelapor_kelas: z.string().optional(),
}).refine((data) => {
  if (!data.is_anonim) {
    if (!data.pelapor_nama || data.pelapor_nama.length < 3) return false;
    if (!data.pelapor_nis) return false;
    if (!data.pelapor_kelas) return false;
  }
  return true;
}, {
  message: "Mohon lengkapi data identitas atau pilih opsi 'Kirim sebagai Anonim'",
  path: ["pelapor_nama"],
});

type ComplaintFormValues = z.infer<typeof complaintSchema>;

export default function ComplaintForm() {
  const router = useRouter();
  const supabase = createClient();
  
  const [files, setFiles] = useState<File[]>([]);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isValid },
  } = useForm<ComplaintFormValues>({
    resolver: zodResolver(complaintSchema),
    mode: 'onChange',
    defaultValues: {
      is_anonim: false,
    }
  });

  const deskripsi = watch('deskripsi', '');
  const isAnonim = watch('is_anonim');

  // Handle clearing identity fields if anonim is checked
  const handleAnonimChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    setValue('is_anonim', checked, { shouldValidate: true });
    if (checked) {
      setValue('pelapor_nama', '', { shouldValidate: true });
      setValue('pelapor_nis', '', { shouldValidate: true });
      setValue('pelapor_kelas', '', { shouldValidate: true });
    }
  };

  const onSubmit = async (data: ComplaintFormValues) => {
    setIsSubmitting(true);
    
    try {
      // 1. Submit via server action (handles rate limit, insert, tracking code)
      const result = await submitComplaintAction(data);

      // 2. Upload photos if any
      if (files.length > 0 && result.complaintId) {
        const uploadPromises = files.map(async (file) => {
          const filePath = await uploadComplaintPhoto(supabase, file, result.complaintId);
          return supabase.from('complaint_attachments').insert({
            complaint_id: result.complaintId,
            file_path: filePath,
            file_name: file.name,
          });
        });

        await Promise.all(uploadPromises);
      }

      toast.success('Aduan berhasil dikirim!');
      router.push(`/aduan/sukses/${result.trackingCode}`);

    } catch (error: any) {
      console.error('Submit error:', error);
      toast.error(error.message || 'Terjadi kesalahan saat mengirim aduan.');
    } finally {
      setIsSubmitting(false);
      setIsConfirmOpen(false);
    }
  };

  const kelasOptions = KELAS_OPTIONS.map(k => ({ value: k, label: k }));

  return (
    <>
      <Card className="max-w-3xl mx-auto">
        <form onSubmit={(e) => { e.preventDefault(); setIsConfirmOpen(true); }} className="space-y-8">
          
          {/* Section 1: Identitas Pelapor */}
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <h2 className="text-xl font-display font-bold text-ink">
                Identitas Pelapor
              </h2>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_anonim"
                  className="w-4 h-4 rounded border-stone-300 text-espresso focus:ring-espresso/30"
                  checked={isAnonim}
                  onChange={handleAnonimChange}
                />
                <label htmlFor="is_anonim" className="text-sm font-medium text-ink cursor-pointer">
                  Samarkan Identitas (Anonim)
                </label>
              </div>
            </div>
            
            {!isAnonim ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
                <Input
                  label="Nama Lengkap"
                  placeholder="Sesuai absen"
                  error={errors.pelapor_nama?.message}
                  {...register('pelapor_nama')}
                />
                
                <Input
                  label="NIS"
                  placeholder="Mis: 12345"
                  error={errors.pelapor_nis?.message}
                  {...register('pelapor_nis')}
                />

                <Select
                  label="Kelas"
                  options={kelasOptions}
                  placeholder="Pilih kelas..."
                  error={errors.pelapor_kelas?.message}
                  {...register('pelapor_kelas')}
                />
              </div>
            ) : (
              <div className="bg-espresso/5 p-4 rounded-xl border border-espresso/10 flex items-start gap-3 animate-fade-in">
                <Info className="w-5 h-5 text-espresso shrink-0 mt-0.5" />
                <p className="text-sm text-ink/80 leading-relaxed">
                  Anda memilih untuk melaporkan secara anonim. Identitas Anda dirahasiakan. 
                  Pastikan Anda menyimpan <strong>Kode Pelacakan (Tracking Code)</strong> yang akan diberikan setelah mengirim form ini untuk memantau status aduan Anda.
                </p>
              </div>
            )}
          </div>

          {/* Section 2: Kategori & Judul */}
          <div className="space-y-6 pt-4 border-t border-stone-100">
            <h2 className="text-xl font-display font-bold text-ink border-b border-stone-100 pb-2">
              Informasi Kejadian
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Select
                label="Kategori Aduan"
                options={KATEGORI_OPTIONS}
                placeholder="Pilih kategori..."
                error={errors.kategori?.message}
                {...register('kategori')}
              />
              
              <Input
                label="Judul Singkat"
                placeholder="Contoh: Lampu kelas XII IPA 2 mati"
                error={errors.judul?.message}
                {...register('judul')}
              />
            </div>

            <Textarea
              label="Deskripsi Kronologi"
              placeholder="Ceritakan secara detail apa yang terjadi..."
              hint="Tuliskan dengan jelas dan obyektif. Minimal 50 karakter."
              error={errors.deskripsi?.message}
              charCount={deskripsi.length}
              maxChars={2000}
              {...register('deskripsi')}
            />
          </div>

          {/* Section 3: Waktu & Lokasi */}
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                type="date"
                label="Tanggal Kejadian"
                error={errors.tanggal_kejadian?.message}
                {...register('tanggal_kejadian')}
              />
              
              <Input
                type="time"
                label="Waktu Kejadian (Opsional)"
                error={errors.waktu_kejadian?.message}
                {...register('waktu_kejadian')}
              />
            </div>

            <Input
              label="Lokasi Detail"
              placeholder="Contoh: Kantin Utama, Meja Sudut Kanan"
              error={errors.lokasi?.message}
              {...register('lokasi')}
            />
          </div>

          {/* Section 4: Foto Bukti */}
          <div className="space-y-6 pt-4 border-t border-stone-100">
            <h2 className="text-xl font-display font-bold text-ink border-b border-stone-100 pb-2">
              Bukti Lampiran (Opsional)
            </h2>
            <PhotoUploader onFilesChange={setFiles} />
          </div>

          {/* Submit */}
          <div className="flex justify-end pt-8 border-t border-stone-100">
            <Button
              type="submit"
              size="lg"
              icon={<Send className="w-5 h-5" />}
              disabled={!isValid}
            >
              Kirim Aduan
            </Button>
          </div>
        </form>
      </Card>

      <ConfirmModal
        isOpen={isConfirmOpen}
        onClose={() => !isSubmitting && setIsConfirmOpen(false)}
        onConfirm={handleSubmit(onSubmit)}
        title="Konfirmasi Pengiriman"
        message="Apakah Anda yakin data dan kronologi yang diisikan sudah benar? Pastikan Anda mencatat Kode Pelacakan yang muncul setelah ini."
        confirmText="Ya, Kirim Aduan"
        loading={isSubmitting}
      />
    </>
  );
}
