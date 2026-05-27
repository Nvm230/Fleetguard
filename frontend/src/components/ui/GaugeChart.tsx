'use client';
import { motion } from 'framer-motion';

interface GaugeChartProps {
  value: number;
  max: number;
  min?: number;
  label: string;
  unit: string;
  dangerThreshold?: number;
  warningThreshold?: number;
  size?: number;
}

export function GaugeChart({ value, max, min = 0, label, unit, dangerThreshold, warningThreshold, size = 120 }: GaugeChartProps) {
  const percentage = Math.min(Math.max((value - min) / (max - min), 0), 1);
  const radius = size / 2 - 10;
  const circumference = 2 * Math.PI * radius * (270 / 360);

  const isDanger = dangerThreshold !== undefined && value >= dangerThreshold;
  const isWarning = warningThreshold !== undefined && value >= warningThreshold && !isDanger;
  const color = isDanger ? '#ef4444' : isWarning ? '#f97316' : '#22d3ee';

  return (
    <div className="flex flex-col items-center">
      <div className="relative overflow-visible" style={{ width: size, height: size * 0.75 }}>
        <svg viewBox={`-10 -10 ${size + 20} ${size * 0.75 + 20}`} className="overflow-visible w-full h-full">
          {/* Background arc */}
          <path
            d={`M ${size * 0.15} ${size * 0.65} A ${radius} ${radius} 0 1 1 ${size * 0.85} ${size * 0.65}`}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="8"
            strokeLinecap="round"
          />
          {/* Value arc */}
          <motion.path
            d={`M ${size * 0.15} ${size * 0.65} A ${radius} ${radius} 0 1 1 ${size * 0.85} ${size * 0.65}`}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference * (1 - percentage) }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            style={{ filter: `drop-shadow(0 0 6px ${color})` }}
          />
        </svg>
        {/* Value text */}
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-2">
          <motion.span
            key={value}
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            className="text-xl font-bold"
            style={{ color }}
          >
            {typeof value === 'number' ? value.toFixed(1) : value}
          </motion.span>
          <span className="text-[9px] text-muted-foreground uppercase tracking-wider">{unit}</span>
        </div>
      </div>
      <span className="text-xs text-muted-foreground mt-1">{label}</span>
    </div>
  );
}
