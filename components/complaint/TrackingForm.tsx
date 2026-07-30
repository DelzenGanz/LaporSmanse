'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import Button from '@/components/ui/Button';

export default function TrackingForm() {
  const [code, setCode] = useState('');
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.trim().length > 0) {
      router.push(`/track/${code.trim().toUpperCase()}`);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-center gap-2 max-w-md mx-auto mt-8">
      <div className="relative w-full">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-muted" />
        </div>
        <input
          type="text"
          className="block w-full pl-10 pr-3 py-3 border border-stone-200 rounded-xl bg-surface text-ink placeholder-muted focus:outline-none focus:ring-2 focus:ring-tan focus:border-tan sm:text-sm"
          placeholder="Masukkan Kode Tiket (Mis: ADUAN-X7M9A)"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          required
        />
      </div>
      <Button type="submit" className="w-full sm:w-auto py-3">
        Cek Status
      </Button>
    </form>
  );
}
