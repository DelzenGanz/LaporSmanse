import { type ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'default' | 'outline';
  color?: string;
  className?: string;
}

export default function Badge({ children, variant = 'default', color, className = '' }: BadgeProps) {
  const baseClasses = 'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold';

  if (variant === 'outline') {
    return (
      <span
        className={`${baseClasses} border ${className}`}
        style={color ? { borderColor: color, color } : undefined}
      >
        {children}
      </span>
    );
  }

  return (
    <span
      className={`${baseClasses} text-white ${className}`}
      style={color ? { backgroundColor: color } : undefined}
    >
      {children}
    </span>
  );
}
