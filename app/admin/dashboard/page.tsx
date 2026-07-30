import { redirect } from 'next/navigation';
import { FileText, Clock, RefreshCw, CheckCircle, XCircle, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { format, subMonths } from 'date-fns';
import { id } from 'date-fns/locale';

import { createServerSupabaseClient } from '@/lib/supabase/server';
import StatsCard from '@/components/admin/StatsCard';
import TrendChart from '@/components/admin/TrendChart';
import ComplaintCard from '@/components/complaint/ComplaintCard';
import Button from '@/components/ui/Button';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const supabase = createServerSupabaseClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');

  // Fetch all complaints for stats
  const { data: allComplaints } = await supabase
    .from('complaints')
    .select('id, status, created_at, kategori');

  const complaints = allComplaints || [];

  // Basic Stats
  const total = complaints.length;
  const menunggu = complaints.filter(c => c.status === 'Menunggu Review').length;
  const diproses = complaints.filter(c => c.status === 'Diproses').length;
  
  // Selesai bulan ini
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);
  
  const selesaiBulanIni = complaints.filter(c => 
    c.status === 'Selesai' && new Date(c.created_at) >= startOfMonth
  ).length;

  const ditolak = complaints.filter(c => c.status === 'Ditolak').length;

  // Chart Data (Last 6 months trend)
  const chartData = [];
  for (let i = 5; i >= 0; i--) {
    const d = subMonths(new Date(), i);
    const monthStr = format(d, 'MMM', { locale: id });
    const monthIndex = d.getMonth();
    const year = d.getFullYear();
    
    const count = complaints.filter(c => {
      const date = new Date(c.created_at);
      return date.getMonth() === monthIndex && date.getFullYear() === year;
    }).length;

    chartData.push({ month: monthStr, count });
  }

  // Recent Pending Complaints (Top 5)
  const { data: recentPending } = await supabase
    .from('complaints')
    .select('*')
    .eq('status', 'Menunggu Review')
    .order('created_at', { ascending: false })
    .limit(5);

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl md:text-3xl font-display font-bold text-ink">
          Dashboard Admin
        </h1>
        <p className="text-muted mt-1">Ringkasan statistik sistem pengaduan siswa.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatsCard
          title="Total Aduan"
          value={total}
          icon={FileText}
          highlightColor="#3B2314"
        />
        <StatsCard
          title="Menunggu Review"
          value={menunggu}
          icon={Clock}
          highlightColor="#B45309"
        />
        <StatsCard
          title="Sedang Diproses"
          value={diproses}
          icon={RefreshCw}
          highlightColor="#2D6A4F"
        />
        <StatsCard
          title="Selesai (Bulan Ini)"
          value={selesaiBulanIni}
          icon={CheckCircle}
          highlightColor="#1B4332"
        />
        <StatsCard
          title="Ditolak"
          value={ditolak}
          icon={XCircle}
          highlightColor="#7F1D1D"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Col - Chart */}
        <div className="lg:col-span-2">
          <TrendChart data={chartData} />
        </div>

        {/* Right Col - Recent Pending */}
        <div className="space-y-4">
          <div className="flex justify-between items-end">
            <h3 className="font-display font-bold text-lg text-ink">Perlu Direview</h3>
            <Link href="/admin/aduan?status=Menunggu+Review">
              <span className="text-sm font-medium text-tan hover:text-espresso transition-colors flex items-center gap-1">
                Lihat Semua <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          </div>

          <div className="space-y-4">
            {(!recentPending || recentPending.length === 0) ? (
              <div className="bg-surface border border-stone-200 rounded-xl p-8 text-center text-muted text-sm">
                Tidak ada aduan yang menunggu review.
              </div>
            ) : (
              recentPending.map(complaint => (
                <ComplaintCard key={complaint.id} complaint={complaint as any} isAdmin />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
