'use client';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

import Link from 'next/link';

interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: { value: number; label: string };
  color?: 'blue' | 'cyan' | 'green' | 'red' | 'orange' | 'purple';
  loading?: boolean;
  href?: string;
  onClick?: () => void;
}

const colorMap = {
  blue: { icon: 'text-blue-400', glow: 'glow-blue', bg: 'from-blue-500/10 to-blue-600/5', border: 'border-blue-500/20' },
  cyan: { icon: 'text-cyan-400', glow: 'glow-cyan', bg: 'from-cyan-500/10 to-cyan-600/5', border: 'border-cyan-500/20' },
  green: { icon: 'text-emerald-400', glow: 'glow-green', bg: 'from-emerald-500/10 to-emerald-600/5', border: 'border-emerald-500/20' },
  red: { icon: 'text-red-400', glow: 'glow-red', bg: 'from-red-500/10 to-red-600/5', border: 'border-red-500/20' },
  orange: { icon: 'text-orange-400', glow: 'glow-orange', bg: 'from-orange-500/10 to-orange-600/5', border: 'border-orange-500/20' },
  purple: { icon: 'text-purple-400', glow: '', bg: 'from-purple-500/10 to-purple-600/5', border: 'border-purple-500/20' },
};

export function KpiCard({ title, value, subtitle, icon: Icon, trend, color = 'blue', loading, href, onClick }: KpiCardProps) {
  const c = colorMap[color];
  const isInteractive = !!(href || onClick);

  const CardContent = (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={isInteractive ? { y: -6, scale: 1.02 } : { y: -4, scale: 1.01 }}
      transition={{ duration: 0.3 }}
      onClick={onClick}
      className={cn(
        'glass glass-hover rounded-xl p-5 border',
        c.border,
        'bg-gradient-to-br',
        c.bg,
        isInteractive && 'cursor-pointer hover:border-white/20 select-none'
      )}
    >
      {loading ? (
        <div className="space-y-3 animate-pulse">
          <div className="h-4 bg-white/10 rounded w-2/3" />
          <div className="h-8 bg-white/10 rounded w-1/2" />
          <div className="h-3 bg-white/10 rounded w-full" />
        </div>
      ) : (
        <>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">{title}</p>
              <motion.p
                key={String(value)}
                initial={{ scale: 1.1, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-3xl font-bold text-white mt-1"
              >
                {value}
              </motion.p>
              {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
            </div>
            <div className={cn('p-2.5 rounded-lg bg-white/5', c.glow)}>
              <Icon size={22} className={c.icon} />
            </div>
          </div>
          {trend && (
            <div className="mt-3 pt-3 border-t border-white/5">
              <span className={cn('text-xs', trend.value >= 0 ? 'text-emerald-400' : 'text-red-400')}>
                {trend.value >= 0 ? '▲' : '▼'} {Math.abs(trend.value)}% {trend.label}
              </span>
            </div>
          )}
        </>
      )}
    </motion.div>
  );

  if (href) {
    return (
      <Link href={href} className="block">
        {CardContent}
      </Link>
    );
  }

  return CardContent;
}
