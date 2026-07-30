'use client';

import { useRouter } from 'next/navigation';
import { Calendar, MapPin } from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import StatusBadge from './StatusBadge';
import { type Complaint, STATUS_CONFIG } from '@/lib/types';
import { formatDate } from '@/lib/utils/formatDate';

interface ComplaintCardProps {
  complaint: Complaint;
  isAdmin?: boolean;
}

export default function ComplaintCard({ complaint, isAdmin = false }: ComplaintCardProps) {
  const router = useRouter();
  const path = isAdmin
    ? `/admin/aduan/${complaint.id}`
    : `/track/${complaint.tracking_code}`;

  return (
    <Card hover onClick={() => router.push(path)} className="group">
      <div className="flex flex-col gap-3">
        {/* Top row — badges */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <Badge color="#6B3F2A" className="bg-brown-mid/10 !text-brown-mid">
            {complaint.kategori}
          </Badge>
          <StatusBadge status={complaint.status} />
        </div>

        {/* Title */}
        <h3 className="font-display font-bold text-ink text-base group-hover:text-brown-mid transition-colors line-clamp-1">
          {complaint.judul}
        </h3>

        {/* Description preview */}
        <p className="text-sm text-muted line-clamp-2 leading-relaxed">
          {complaint.deskripsi}
        </p>

        {/* Meta row */}
        <div className="flex items-center gap-4 text-xs text-muted pt-1 border-t border-stone-100">
          <span className="inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {formatDate(complaint.tanggal_kejadian)}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            {complaint.lokasi}
          </span>
          {isAdmin && complaint.is_anonim && (
            <Badge color="#8C7B72" className="bg-muted/10 !text-muted text-[10px]">
              Anonim
            </Badge>
          )}
        </div>
      </div>
    </Card>
  );
}
