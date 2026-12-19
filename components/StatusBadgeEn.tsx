import { StatusType } from '@/types';

// Twin en inglés de StatusBadge.tsx — mismo diseño, labels traducidos.

interface StatusBadgeProps {
  status: StatusType | string;
}

const STATUS_CONFIG: Record<string, { label: string; emoji: string; colors: string }> = {
  prometido: { label: 'Promised', emoji: '⚪', colors: 'bg-gray-800/40 text-gray-200 border-gray-700/40' },
  en_desarrollo: { label: 'In Development', emoji: '🟡', colors: 'bg-blue-50 text-blue-700 border-blue-300' },
  operando: { label: 'Operating', emoji: '🟢', colors: 'bg-emerald-900/20 text-emerald-700 border-emerald-700/30' },
  concluido: { label: 'Completed', emoji: '✅', colors: 'bg-teal-900/20 text-teal-700 border-teal-700/30' },
  incumplido: { label: 'Unfulfilled', emoji: '🔴', colors: 'bg-red-900/20 text-red-700 border-red-700/30' },
  abandonado: { label: 'Abandoned', emoji: '⚫', colors: 'bg-gray-800/40 text-gray-500 border-gray-700/30' },
};

export default function StatusBadgeEn({ status }: StatusBadgeProps) {
  const key = String(status || '').toLowerCase();
  const config = STATUS_CONFIG[key] ?? {
    label: status ? String(status).replace(/_/g, ' ') : 'Unclassified',
    emoji: '⚪',
    colors: 'bg-slate-100 text-slate-700 border-slate-300',
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-[11px] sm:text-xs font-medium font-sans-tech border whitespace-nowrap backdrop-blur-sm ${config.colors}`}>
      <span>{config.emoji}</span>
      {config.label}
    </span>
  );
}
