import ComplaintForm from '@/components/complaint/ComplaintForm';

export default function BaruPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl md:text-3xl font-display font-bold text-ink">
          Buat Aduan Baru
        </h1>
        <p className="text-muted mt-1">
          Sampaikan keluhan, laporan, atau masukan Anda di sini. Pastikan data yang diberikan akurat.
        </p>
      </div>

      <ComplaintForm />
    </div>
  );
}
