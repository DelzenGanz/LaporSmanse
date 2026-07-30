import Link from 'next/link';
import { Home } from 'lucide-react';
import Button from '@/components/ui/Button';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-cream px-4 text-center">
      <div className="space-y-6 max-w-md">
        <h1 className="text-9xl font-display font-black text-espresso/20">404</h1>
        
        <div className="space-y-2">
          <h2 className="text-3xl font-display font-bold text-ink">Halaman Tidak Ditemukan</h2>
          <p className="text-muted leading-relaxed">
            Maaf, halaman yang Anda cari mungkin telah dihapus, namanya diubah, atau tidak tersedia untuk sementara.
          </p>
        </div>

        <div className="pt-8">
          <Link href="/">
            <Button size="lg" icon={<Home className="w-5 h-5" />}>
              Kembali ke Beranda
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
