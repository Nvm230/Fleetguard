import { cn } from '@/lib/utils';
import { VehicleStatus, AlertSeverity, AlertStatus, MaintenanceStatus, MaintenanceType } from '@/types';

type BadgeVariant = VehicleStatus | AlertSeverity | AlertStatus | MaintenanceStatus | MaintenanceType;

const variants: Record<string, string> = {
  ACTIVE: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  MAINTENANCE: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  ALERT: 'bg-red-500/15 text-red-400 border-red-500/30',
  OFFLINE: 'bg-gray-500/15 text-gray-400 border-gray-500/30',
  INACTIVE: 'bg-gray-600/15 text-gray-500 border-gray-600/30',
  LOW: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  MEDIUM: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
  HIGH: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  CRITICAL: 'bg-red-500/15 text-red-400 border-red-500/30',
  ACKNOWLEDGED: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
  RESOLVED: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  SCHEDULED: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  IN_PROGRESS: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  COMPLETED: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  CANCELLED: 'bg-gray-500/15 text-gray-400 border-gray-500/30',
  PREVENTIVE: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  CORRECTIVE: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  PREDICTIVE: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  EMERGENCY: 'bg-red-500/15 text-red-400 border-red-500/30',
};

const labels: Record<string, string> = {
  ACTIVE: 'Activo', MAINTENANCE: 'Mantenimiento', ALERT: 'Alerta', OFFLINE: 'Offline', INACTIVE: 'Inactivo',
  LOW: 'Baja', MEDIUM: 'Media', HIGH: 'Alta', CRITICAL: 'Crítica',
  ACKNOWLEDGED: 'Reconocida', RESOLVED: 'Resuelta',
  SCHEDULED: 'Programado', IN_PROGRESS: 'En Progreso', COMPLETED: 'Completado', CANCELLED: 'Cancelado',
  PREVENTIVE: 'Preventivo', CORRECTIVE: 'Correctivo', PREDICTIVE: 'Predictivo', EMERGENCY: 'Emergencia',
};

export function StatusBadge({ status }: { status: BadgeVariant }) {
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border uppercase tracking-wider', variants[status] || 'bg-gray-500/15 text-gray-400')}>
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5" />
      {labels[status] || status}
    </span>
  );
}
