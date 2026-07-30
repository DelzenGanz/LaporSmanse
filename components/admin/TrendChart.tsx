'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import Card from '@/components/ui/Card';

interface TrendChartProps {
  data: { month: string; count: number }[];
}

export default function TrendChart({ data }: TrendChartProps) {
  return (
    <Card className="p-0 sm:p-0 overflow-hidden">
      <div className="p-6 border-b border-stone-100">
        <h3 className="font-display font-bold text-lg text-ink">Tren Aduan 6 Bulan Terakhir</h3>
      </div>
      <div className="p-6 h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E5E5" />
            <XAxis 
              dataKey="month" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#8C7B72', fontSize: 12 }} 
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#8C7B72', fontSize: 12 }} 
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#FFFFFF',
                borderRadius: '8px',
                border: '1px solid #E5E5E5',
                boxShadow: '0 4px 6px -1px rgba(59, 35, 20, 0.08)',
              }}
              itemStyle={{ color: '#3B2314', fontWeight: 600 }}
              labelStyle={{ color: '#8C7B72', marginBottom: '4px' }}
            />
            <Line
              type="monotone"
              dataKey="count"
              name="Jumlah Aduan"
              stroke="#C49A6C"
              strokeWidth={3}
              dot={{ fill: '#3B2314', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, fill: '#C49A6C', stroke: '#fff' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
