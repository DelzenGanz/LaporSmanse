import Card from '@/components/ui/Card';
import { type LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    label: string;
    positive?: boolean;
  };
  highlightColor?: string;
  className?: string;
}

export default function StatsCard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  highlightColor = '#3B2314', // default espresso
  className = '' 
}: StatsCardProps) {
  return (
    <Card className={`relative overflow-hidden ${className}`}>
      {/* Accent Line */}
      <div 
        className="absolute top-0 left-0 w-1 h-full" 
        style={{ backgroundColor: highlightColor }} 
      />
      
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted font-body mb-1">{title}</p>
          <h4 className="text-3xl font-display font-bold text-ink">{value}</h4>
          
          {trend && (
            <p className="text-xs mt-2 flex items-center gap-1.5">
              <span className={`font-medium ${trend.positive ? 'text-status-process' : 'text-status-rejected'}`}>
                {trend.positive ? '+' : ''}{trend.value}%
              </span>
              <span className="text-muted">{trend.label}</span>
            </p>
          )}
        </div>
        
        <div 
          className="p-3 rounded-xl"
          style={{ backgroundColor: `${highlightColor}15`, color: highlightColor }}
        >
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </Card>
  );
}
