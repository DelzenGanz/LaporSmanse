import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Search, Filter, Eye } from 'lucide-react';

import { createServerSupabaseClient } from '@/lib/supabase/server';
import { KATEGORI_OPTIONS } from '@/lib/types';
import { formatDate } from '@/lib/utils/formatDate';

import Card from '@/components/ui/Card';
import StatusBadge from '@/components/complaint/StatusBadge';
import Badge from '@/components/ui/Badge';

export const dynamic = 'force-dynamic';

export default async function AdminAduanListPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined }
}) {
  const supabase = createServerSupabaseClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');

  // Build query
  let query = supabase
    .from('complaints')
    .select('*')
    .order('created_at', { ascending: false });

  // Apply filters
  const statusFilter = searchParams.status as string;
  const kategoriFilter = searchParams.kategori as string;
  const searchFilter = searchParams.search as string;

  if (statusFilter && statusFilter !== 'Semua') {
    query = query.eq('status', statusFilter);
  }
  if (kategoriFilter && kategoriFilter !== 'Semua') {
    query = query.eq('kategori', kategoriFilter);
  }
  if (searchFilter) {
    query = query.ilike('judul', `%${searchFilter}%`);
  }

  const { data: complaints, error } = await query;
  const aduanList = complaints || [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-ink">
            Daftar Aduan
          </h1>
          <p className="text-muted mt-1">Kelola dan tindak lanjuti aduan siswa.</p>
        </div>
      </div>

      <Card className="p-0 overflow-hidden">
        {/* Filters & Search */}
        <div className="p-4 border-b border-stone-100 bg-stone-50 flex flex-col sm:flex-row gap-4">
          <form className="flex-1 flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                type="text"
                name="search"
                defaultValue={searchFilter}
                placeholder="Cari judul aduan..."
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-stone-200 bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-tan focus:border-tan"
              />
            </div>
            
            <div className="flex gap-2">
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
                <select
                  name="kategori"
                  defaultValue={kategoriFilter || 'Semua'}
                  className="pl-9 pr-8 py-2 rounded-lg border border-stone-200 bg-surface text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-tan focus:border-tan bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2216%22%20height%3D%2216%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%238C7B72%22%20stroke-width%3D%222%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-[length:16px] bg-[right_8px_center] bg-no-repeat"
                >
                  <option value="Semua">Semua Kategori</option>
                  {KATEGORI_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
              
              <div className="relative">
                <select
                  name="status"
                  defaultValue={statusFilter || 'Semua'}
                  className="px-4 pr-8 py-2 rounded-lg border border-stone-200 bg-surface text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-tan focus:border-tan bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2216%22%20height%3D%2216%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%238C7B72%22%20stroke-width%3D%222%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-[length:16px] bg-[right_8px_center] bg-no-repeat"
                >
                  <option value="Semua">Semua Status</option>
                  <option value="Menunggu Review">Menunggu Review</option>
                  <option value="Diproses">Diproses</option>
                  <option value="Selesai">Selesai</option>
                  <option value="Ditolak">Ditolak</option>
                </select>
              </div>

              <button
                type="submit"
                className="px-4 py-2 bg-espresso text-white text-sm font-medium rounded-lg hover:bg-brown-mid transition-colors"
              >
                Terapkan
              </button>
            </div>
          </form>
        </div>

        {/* Table Desktop / List Mobile */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-ink whitespace-nowrap">
            <thead className="bg-stone-50 border-b border-stone-100 text-muted font-display">
              <tr>
                <th className="px-6 py-4 font-semibold">Judul & Kategori</th>
                <th className="px-6 py-4 font-semibold">Pelapor</th>
                <th className="px-6 py-4 font-semibold">Tanggal Masuk</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {aduanList.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted">
                    Tidak ada data aduan yang sesuai filter.
                  </td>
                </tr>
              ) : (
                aduanList.map((complaint) => (
                  <tr key={complaint.id} className="hover:bg-cream/30 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-medium text-ink max-w-[250px] truncate" title={complaint.judul}>
                        {complaint.judul}
                      </p>
                      <Badge color="#6B3F2A" className="bg-brown-mid/10 !text-brown-mid mt-1.5 !text-[10px]">
                        {complaint.kategori}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      {complaint.is_anonim ? (
                        <div className="flex items-center gap-1.5">
                          <span className="text-muted italic">Anonim</span>
                        </div>
                      ) : (
                        <span className="font-medium text-ink">{complaint.pelapor_nama || '-'}</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-muted">
                      {formatDate(complaint.created_at)}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={complaint.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link href={`/admin/aduan/${complaint.id}`}>
                        <button className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-espresso bg-espresso/5 hover:bg-espresso/10 rounded-lg transition-colors">
                          <Eye className="w-3.5 h-3.5" />
                          Review
                        </button>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
