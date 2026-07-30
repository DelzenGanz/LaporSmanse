import Link from 'next/link';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-surface border-t border-stone-200 mt-auto">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-center md:text-left">
            <h3 className="font-display font-bold text-lg text-espresso tracking-tight">
              Lapor<span className="text-tan">SMANSE</span>
            </h3>
            <p className="text-sm text-muted mt-1">
              Sistem Pengaduan Siswa SMAN 11 Semarang
            </p>
          </div>
          
          <div className="text-sm text-muted text-center md:text-right">
            <p>&copy; {currentYear} SMAN 11 Semarang.</p>
            <p className="mt-1">
              Dikelola oleh Tim IT Sekolah
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
