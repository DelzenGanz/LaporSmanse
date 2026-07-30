import Link from 'next/link';
import { ShieldCheck, MessageSquare, Clock, FileText, ArrowRight, Lock } from 'lucide-react';
import Button from '@/components/ui/Button';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import TrackingForm from '@/components/complaint/TrackingForm';

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-cream font-body">
      <Navbar />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-20 pb-32">
          {/* Decorative background */}
          <div className="absolute top-0 right-0 -translate-y-12 translate-x-1/3 w-[800px] h-[800px] rounded-full bg-tan/10 blur-3xl -z-10" />
          <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/3 w-[600px] h-[600px] rounded-full bg-brown-mid/5 blur-3xl -z-10" />

          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Badge className="mb-6 inline-flex" />
            <h1 className="text-5xl md:text-7xl font-display font-extrabold text-ink tracking-tight mb-6 leading-[1.1]">
              Suarakan. <br className="hidden md:block" />
              <span className="text-espresso">Kami Dengar.</span>
            </h1>
            <p className="text-lg md:text-xl text-muted max-w-2xl mx-auto mb-10 leading-relaxed">
              Platform resmi pengaduan siswa SMAN 11 Semarang. Laporkan masalah, beri masukan, dan bantu ciptakan lingkungan sekolah yang lebih baik.
            </p>
            
            <div className="flex flex-col items-center justify-center gap-4 mt-8">
              <Link href="/aduan/baru">
                <Button size="lg" className="w-full sm:w-auto text-base">
                  Buat Aduan Sekarang
                </Button>
              </Link>
            </div>

            <div className="mt-12 pt-8 border-t border-stone-200/50">
              <p className="text-sm font-medium text-muted mb-4 uppercase tracking-wider">Sudah Punya Tiket Laporan?</p>
              <TrackingForm />
            </div>
          </div>
        </section>

        {/* How it Works Section */}
        <section className="py-24 bg-surface relative">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-display font-bold text-ink mb-4">Cara Kerja Sistem</h2>
              <div className="w-16 h-1 bg-tan mx-auto rounded-full" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
              {/* Connection Line (Desktop) */}
              <div className="hidden md:block absolute top-12 left-[15%] right-[15%] h-0.5 bg-gradient-to-r from-tan/0 via-tan/30 to-tan/0" />

              {/* Step 1 */}
              <div className="relative text-center space-y-4">
                <div className="w-24 h-24 mx-auto bg-cream rounded-2xl rotate-3 flex items-center justify-center border border-tan/20 shadow-warm relative z-10 group hover:rotate-0 transition-transform">
                  <MessageSquare className="w-10 h-10 text-espresso" />
                  <div className="absolute -top-3 -right-3 w-8 h-8 bg-tan text-white rounded-full flex items-center justify-center font-bold font-display shadow-sm">1</div>
                </div>
                <h3 className="text-xl font-display font-bold text-ink pt-2">Lapor</h3>
                <p className="text-muted leading-relaxed">
                  Tuliskan laporan keluhan atau masukan Anda dengan detail, lengkapi dengan foto bukti jika ada.
                </p>
              </div>

              {/* Step 2 */}
              <div className="relative text-center space-y-4">
                <div className="w-24 h-24 mx-auto bg-cream rounded-2xl -rotate-3 flex items-center justify-center border border-tan/20 shadow-warm relative z-10 group hover:rotate-0 transition-transform">
                  <Clock className="w-10 h-10 text-espresso" />
                  <div className="absolute -top-3 -right-3 w-8 h-8 bg-tan text-white rounded-full flex items-center justify-center font-bold font-display shadow-sm">2</div>
                </div>
                <h3 className="text-xl font-display font-bold text-ink pt-2">Review</h3>
                <p className="text-muted leading-relaxed">
                  Tim Admin sekolah akan mereview laporan Anda dan meneruskannya ke pihak yang berwenang.
                </p>
              </div>

              {/* Step 3 */}
              <div className="relative text-center space-y-4">
                <div className="w-24 h-24 mx-auto bg-cream rounded-2xl rotate-3 flex items-center justify-center border border-tan/20 shadow-warm relative z-10 group hover:rotate-0 transition-transform">
                  <ShieldCheck className="w-10 h-10 text-espresso" />
                  <div className="absolute -top-3 -right-3 w-8 h-8 bg-tan text-white rounded-full flex items-center justify-center font-bold font-display shadow-sm">3</div>
                </div>
                <h3 className="text-xl font-display font-bold text-ink pt-2">Tindak Lanjut</h3>
                <p className="text-muted leading-relaxed">
                  Laporan diselesaikan. Anda dapat memantau seluruh riwayat proses dari dashboard Anda.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Security / Privacy Section */}
        <section className="py-24 bg-espresso text-cream overflow-hidden relative">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-brown-mid/40 to-transparent pointer-events-none" />
          
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-tan font-semibold text-sm mb-6 border border-white/10">
                  <Lock className="w-4 h-4" /> Keamanan Terjamin
                </div>
                <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-6 leading-tight">
                  Privasi Pelapor Adalah Prioritas Kami
                </h2>
                <div className="space-y-6">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 shrink-0 rounded-xl bg-white/10 flex items-center justify-center text-tan">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-white mb-1">Opsi Anonimitas</h4>
                      <p className="text-cream/70 leading-relaxed text-sm">
                        Anda dapat memilih untuk menyembunyikan identitas Anda (Nama & NIS) saat membuat laporan.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="w-12 h-12 shrink-0 rounded-xl bg-white/10 flex items-center justify-center text-tan">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-white mb-1">Akses Terbatas</h4>
                      <p className="text-cream/70 leading-relaxed text-sm">
                        Hanya admin sekolah yang memiliki kewenangan penuh yang dapat melihat detail aduan Anda.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="relative h-[400px] w-full hidden md:block">
                {/* Abstract visualization of secure data */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-white/0 rounded-3xl border border-white/10 shadow-2xl overflow-hidden backdrop-blur-sm flex items-center justify-center">
                  <div className="relative w-64 h-64">
                    <div className="absolute inset-0 border-4 border-tan/20 rounded-full animate-[spin_10s_linear_infinite]" />
                    <div className="absolute inset-4 border-4 border-dashed border-tan/40 rounded-full animate-[spin_15s_linear_infinite_reverse]" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Lock className="w-20 h-20 text-tan drop-shadow-[0_0_15px_rgba(196,154,108,0.5)]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24 bg-cream text-center">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-ink mb-6">
              Siap untuk Membuat Laporan?
            </h2>
            <p className="text-muted mb-10 text-lg">
              Jangan ragu untuk menyampaikan aspirasi Anda demi SMAN 11 Semarang yang lebih baik.
            </p>
            <Link href="/aduan/baru">
              <Button size="lg" className="px-8 shadow-warm-lg shadow-espresso/20 group">
                Buat Laporan
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

function Badge({ className = '' }: { className?: string }) {
  return (
    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface border border-stone-200 shadow-sm ${className}`}>
      <span className="relative flex h-3 w-3">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-status-process opacity-75"></span>
        <span className="relative inline-flex rounded-full h-3 w-3 bg-status-process"></span>
      </span>
      <span className="text-xs font-semibold text-ink">Sistem Aduan Aktif & Siap Digunakan</span>
    </div>
  );
}
