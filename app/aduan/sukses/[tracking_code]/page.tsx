'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle, Copy, Home, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';

export default function SuccessPage({ params }: { params: { tracking_code: string } }) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(params.tracking_code);
    setCopied(true);
    toast.success('Kode tiket berhasil disalin!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center animate-fade-in py-12">
      <div className="text-center mb-8">
        <div className="w-20 h-20 bg-status-done/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10 text-status-done" />
        </div>
        <h1 className="text-3xl md:text-4xl font-display font-bold text-ink">
          Laporan Berhasil Terkirim!
        </h1>
        <p className="text-muted mt-3 max-w-lg mx-auto">
          Terima kasih telah berpartisipasi. Aduan Anda akan segera direview oleh Admin sekolah.
        </p>
      </div>

      <Card className="max-w-md w-full border-tan/20 shadow-warm">
        <div className="text-center mb-6">
          <p className="text-sm font-semibold text-espresso font-display uppercase tracking-wider mb-2">
            Kode Pelacakan (Tiket) Anda
          </p>
          <div className="bg-cream p-4 rounded-xl border border-stone-200 flex items-center justify-between gap-4">
            <code className="text-2xl font-mono font-bold text-ink tracking-widest flex-1">
              {params.tracking_code}
            </code>
            <button
              onClick={copyToClipboard}
              className="p-2 rounded-lg bg-surface border border-stone-200 text-muted hover:text-ink hover:border-tan transition-all"
              title="Salin Kode"
            >
              <Copy className="w-5 h-5" />
            </button>
          </div>
          <p className="text-xs text-status-rejected font-medium mt-3 bg-status-rejected/10 p-2 rounded-lg inline-block">
            Penting: Simpan atau catat kode ini untuk mengecek status aduan Anda nanti!
          </p>
        </div>

        <div className="space-y-3 pt-6 border-t border-stone-100">
          <Link href={`/track/${params.tracking_code}`}>
            <Button className="w-full justify-center" icon={<ArrowRight className="w-4 h-4" />}>
              Lihat Detail Aduan Sekarang
            </Button>
          </Link>
          <Link href="/">
            <Button variant="outline" className="w-full justify-center" icon={<Home className="w-4 h-4" />}>
              Kembali ke Beranda
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
