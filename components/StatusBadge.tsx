import { StatusType } from '@/types';

interface StatusBadgeProps {
  status: StatusType | string;
}

const STATUS_CONFIG: Record<string, { label: string; emoji: string; colors: string }> = {
  prometido: { label: 'Prometido', emoji: '⚪', colors: 'bg-gray-800/40 text-gray-200 border-gray-700/40' },
  en_desarrollo: { label: 'En Desarrollo', emoji: '🟡', colors: 'bg-blue-50 text-blue-700 border-blue-300' },
  operando: { label: 'Operando', emoji: '🟢', colors: 'bg-emerald-900/20 text-emerald-700 border-emerald-700/30' },
  concluido: { label: 'Concluido', emoji: '✅', colors: 'bg-teal-900/20 text-teal-700 border-teal-700/30' },
  incumplido: { label: 'Incumplido', emoji: '🔴', colors: 'bg-red-900/20 text-red-700 border-red-700/30' },
  abandonado: { label: 'Abandonado', emoji: '⚫', colors: 'bg-gray-800/40 text-gray-500 border-gray-700/30' },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const key = String(status || '').toLowerCase();
  const config = STATUS_CONFIG[key] ?? {
    label: status ? String(status).replace(/_/g, ' ') : 'Sin clasificar',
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
