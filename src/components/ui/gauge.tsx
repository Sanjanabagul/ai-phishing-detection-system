import { motion } from 'framer-motion';
import { getRiskColor, getThreatLevel } from '@/lib/utils';

interface GaugeProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  showLabel?: boolean;
}

export function Gauge({ value, size = 200, strokeWidth = 12, label, showLabel = true }: GaugeProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = Math.PI * radius; // half circle
  const progress = (value / 100) * circumference;
  const color = getRiskColor(value);
  const threatLevel = label || getThreatLevel(value);

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={size} height={size / 2 + 20} viewBox={`0 0 ${size} ${size / 2 + 20}`}>
        {/* Background arc */}
        <path
          d={`M ${strokeWidth / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size / 2}`}
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        {/* Progress arc */}
        <motion.path
          d={`M ${strokeWidth / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size / 2}`}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference - progress }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          style={{ filter: `drop-shadow(0 0 8px ${color}40)` }}
        />
        {/* Value text */}
        <motion.text
          x={size / 2}
          y={size / 2 - 8}
          textAnchor="middle"
          fill="white"
          fontSize={size / 5}
          fontWeight="bold"
          fontFamily="system-ui"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          {value}
        </motion.text>
        <motion.text
          x={size / 2}
          y={size / 2 + 14}
          textAnchor="middle"
          fill="rgba(255,255,255,0.5)"
          fontSize={size / 14}
          fontFamily="system-ui"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          / 100
        </motion.text>
      </svg>
      {showLabel && (
        <motion.span
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="text-sm font-medium"
          style={{ color }}
        >
          {threatLevel}
        </motion.span>
      )}
    </div>
  );
}
