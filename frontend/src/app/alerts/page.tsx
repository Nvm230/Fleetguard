'use client';
import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, CheckCircle, Eye, RefreshCw, Filter } from 'lucide-react';
import { alertsService } from '@/services/alerts.service';
import { Alert, AlertSeverity, AlertStatus } from '@/types';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { KpiCard } from '@/components/ui/KpiCard';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import toast from 'react-hot-toast';
import Link from 'next/link';

const SEVERITY_FILTERS: { label: string; value: AlertSeverity | '' }[] = [
  { label: 'Todas', value: '' },
  { label: 'Crítica', value: 'CRITICAL' },
  { label: 'Alta', value: 'HIGH' },
  { label: 'Media', value: 'MEDIUM' },
  { label: 'Baja', value: 'LOW' },
];

const STATUS_FILTERS: { label: string; value: AlertStatus | '' }[] = [
  { label: 'Todas', value: '' },
  { label: 'Activas', value: 'ACTIVE' },
  { label: 'Reconocidas', value: 'ACKNOWLEDGED' },
  { label: 'Resueltas', value: 'RESOLVED' },
];

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [stats, setStats] = useState<{ total: number; active: number; critical: number; high: number } | null>(null);
  const [severityFilter, setSeverityFilter] = useState<AlertSeverity | ''>('');
  const [statusFilter, setStatusFilter] = useState<AlertStatus | ''>('ACTIVE');
  const [page, setPage] = useState(1);
  const limit = 15;

  const fetchAlerts = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, unknown> = { page, limit };
      if (severityFilter) params.severity = severityFilter;
      if (statusFilter) params.status = statusFilter;
      const [res, statsRes] = await Promise.all([
        alertsService.getAll(params),
        alertsService.getStats(),
      ]);
      setAlerts(res.data);
      setTotal(res.total);
      setStats(statsRes);
    } catch {
      // handle error
    } finally {
      setLoading(false);
    }
  }, [page, severityFilter, statusFilter]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const sevParam = params.get('severity') as AlertSeverity || '';
      const statParam = params.get('status') as AlertStatus || '';
      if (sevParam) setSeverityFilter(sevParam);
      if (statParam) setStatusFilter(statParam);
      if (sevParam || statParam) setPage(1);
    }
  }, []);

  useEffect(() => { fetchAlerts(); }, [fetchAlerts]);

  const handleAcknowledge = async (id: string) => {
    try {
      await alertsService.acknowledge(id);
      toast.success('Alerta reconocida');
      fetchAlerts();
    } catch {
      toast.error('Error al reconocer alerta');
    }
  };

  const handleResolve = async (id: string) => {
    try {
      await alertsService.resolve(id);
      toast.success('Alerta resuelta');
      fetchAlerts();
    } catch {
      toast.error('Error al resolver alerta');
    }
  };

  const totalPages = Math.ceil(total / limit);

  const severityColor = (s: AlertSeverity) => ({
    CRITICAL: 'border-l-red-500 bg-red-500/5',
    HIGH: 'border-l-orange-500 bg-orange-500/5',
    MEDIUM: 'border-l-yellow-500 bg-yellow-500/5',
    LOW: 'border-l-blue-500 bg-blue-500/5',
  }[s] || '');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Centro de Alertas</h1>
          <p className="text-muted-foreground text-sm">Monitoreo y gestión de alertas de flota</p>
        </div>
        <button onClick={fetchAlerts} className="p-2 glass rounded-lg border border-white/5 text-muted-foreground hover:text-white transition-all">
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Total" value={stats?.total ?? '—'} icon={AlertTriangle} color="blue" loading={loading} />
        <KpiCard title="Activas" value={stats?.active ?? '—'} icon={AlertTriangle} color="orange" loading={loading} />
        <KpiCard title="Críticas" value={stats?.critical ?? '—'} icon={AlertTriangle} color="red" loading={loading} />
        <KpiCard title="Alta Severidad" value={stats?.high ?? '—'} icon={AlertTriangle} color="orange" loading={loading} />
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-muted-foreground" />
          <span className="text-xs text-muted-foreground">Severidad:</span>
          <div className="flex gap-1">
            {SEVERITY_FILTERS.map(f => (
              <button
                key={f.value}
                onClick={() => { setSeverityFilter(f.value); setPage(1); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  severityFilter === f.value ? 'bg-red-600 text-white' : 'glass text-muted-foreground hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Estado:</span>
          <div className="flex gap-1">
            {STATUS_FILTERS.map(f => (
              <button
                key={f.value}
                onClick={() => { setStatusFilter(f.value); setPage(1); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  statusFilter === f.value ? 'bg-blue-600 text-white' : 'glass text-muted-foreground hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Alerts List */}
      <div className="space-y-2">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="glass rounded-xl p-4 border border-white/5 animate-pulse">
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded-lg bg-white/10" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-white/10 rounded w-3/4" />
                  <div className="h-3 bg-white/10 rounded w-1/2" />
                </div>
              </div>
            </div>
          ))
        ) : alerts.length === 0 ? (
          <div className="glass rounded-xl p-12 border border-white/5 text-center">
            <CheckCircle size={40} className="text-emerald-400 mx-auto mb-3 opacity-50" />
            <p className="text-muted-foreground text-sm">No hay alertas con los filtros seleccionados</p>
          </div>
        ) : (
          alerts.map((alert, i) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              onClick={() => setSelectedAlert(alert)}
              className={`glass rounded-xl p-4 border-l-4 border border-white/5 ${severityColor(alert.severity)} group cursor-pointer hover:border-white/20 hover:scale-[1.01] transition-all`}
            >
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  alert.severity === 'CRITICAL' ? 'bg-red-500/15' :
                  alert.severity === 'HIGH' ? 'bg-orange-500/15' :
                  alert.severity === 'MEDIUM' ? 'bg-yellow-500/15' : 'bg-blue-500/15'
                }`}>
                  <AlertTriangle size={16} className={
                    alert.severity === 'CRITICAL' ? 'text-red-400' :
                    alert.severity === 'HIGH' ? 'text-orange-400' :
                    alert.severity === 'MEDIUM' ? 'text-yellow-400' : 'text-blue-400'
                  } />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-white group-hover:text-blue-400 transition-colors">{alert.message}</p>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <StatusBadge status={alert.severity} />
                      <StatusBadge status={alert.status} />
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-muted-foreground">Unidad: <span className="text-white">{alert.vehicle?.code || alert.vehicleId}</span></span>
                    <span className="text-xs text-muted-foreground">Tipo: <span className="text-white">{alert.type}</span></span>
                    {alert.value !== undefined && (
                      <span className="text-xs text-muted-foreground">
                        Valor: <span className="text-white">{alert.value}</span>
                        {alert.threshold !== undefined && <span> / Umbral: <span className="text-white">{alert.threshold}</span></span>}
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground ml-auto">
                      {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true, locale: es })}
                    </span>
                  </div>
                </div>
                {/* Actions */}
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {alert.status === 'ACTIVE' && (
                    <button
                      onClick={(e) => { e.stopPropagation(); handleAcknowledge(alert.id); }}
                      className="px-2 py-1 text-xs bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 rounded-lg hover:bg-yellow-500/20 transition-all font-semibold"
                    >
                      Reconocer
                    </button>
                  )}
                  {alert.status !== 'RESOLVED' && (
                    <button
                      onClick={(e) => { e.stopPropagation(); handleResolve(alert.id); }}
                      className="px-2 py-1 text-xs bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-lg hover:bg-emerald-500/20 transition-all font-semibold"
                    >
                      Resolver
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-muted-foreground">
            {((page - 1) * limit) + 1}–{Math.min(page * limit, total)} de {total} alertas
          </p>
          <div className="flex gap-1">
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1.5 glass rounded-lg text-xs text-muted-foreground hover:text-white disabled:opacity-40 transition-all">Anterior</button>
            <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="px-3 py-1.5 glass rounded-lg text-xs text-muted-foreground hover:text-white disabled:opacity-40 transition-all">Siguiente</button>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedAlert && (
          <div className="fixed inset-0 bg-[#02040a]/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="glass max-w-lg w-full rounded-2xl border border-white/10 bg-[#0a0f1e]/95 p-6 shadow-2xl space-y-6 relative overflow-hidden"
            >
              {/* Top glow decoration based on severity */}
              <div className={`absolute top-0 left-0 right-0 h-[3px] ${
                selectedAlert.severity === 'CRITICAL' ? 'bg-red-500 glow-red' :
                selectedAlert.severity === 'HIGH' ? 'bg-orange-500 glow-orange' :
                selectedAlert.severity === 'MEDIUM' ? 'bg-yellow-500' : 'bg-blue-500'
              }`} />

              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    selectedAlert.severity === 'CRITICAL' ? 'bg-red-500/15 text-red-400' :
                    selectedAlert.severity === 'HIGH' ? 'bg-orange-500/15 text-orange-400' :
                    selectedAlert.severity === 'MEDIUM' ? 'bg-yellow-500/15 text-yellow-400' : 'bg-blue-500/15 text-blue-400'
                  }`}>
                    <AlertTriangle size={24} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white uppercase tracking-wider">Detalle de Alerta</h3>
                    <p className="text-xs text-muted-foreground">ID: {selectedAlert.id}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedAlert(null)}
                  className="text-muted-foreground hover:text-white transition-colors text-sm font-semibold p-1 bg-white/5 rounded-lg border border-white/5"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                <div className="glass rounded-xl p-4 border border-white/5 bg-white/[0.01]">
                  <p className="text-xs text-muted-foreground uppercase font-semibold tracking-wider">Mensaje de Diagnóstico</p>
                  <p className="text-sm font-bold text-white mt-1">{selectedAlert.message}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-semibold">Unidad Vehicular</p>
                    <p className="text-xs font-bold text-white mt-0.5">{selectedAlert.vehicle?.code || selectedAlert.vehicleId}</p>
                    {selectedAlert.vehicle && (
                      <p className="text-[10px] text-muted-foreground mt-0.5">Placa: {selectedAlert.vehicle.plate}</p>
                    )}
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-semibold">Sitio de Operación</p>
                    <p className="text-xs font-bold text-white mt-0.5">{selectedAlert.vehicle?.site || '—'}</p>
                  </div>

                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-semibold">Parámetro</p>
                    <p className="text-xs font-bold text-white mt-0.5">{selectedAlert.type}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-semibold">Lectura / Límite</p>
                    <p className="text-xs font-bold text-white mt-0.5">
                      {selectedAlert.value !== undefined ? selectedAlert.value : '—'} 
                      {selectedAlert.threshold !== undefined ? ` / ${selectedAlert.threshold}` : ''}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-semibold">Severidad</p>
                    <div className="mt-1"><StatusBadge status={selectedAlert.severity} /></div>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-semibold">Estado Actual</p>
                    <div className="mt-1"><StatusBadge status={selectedAlert.status} /></div>
                  </div>
                </div>

                <div className="pt-2">
                  <p className="text-[10px] text-muted-foreground uppercase font-semibold">Generado</p>
                  <p className="text-xs text-white font-mono mt-0.5">
                    {new Date(selectedAlert.createdAt).toLocaleString('es-ES', { dateStyle: 'long', timeStyle: 'medium' })}
                  </p>
                </div>
              </div>

              {/* Action row in modal */}
              <div className="flex gap-2 pt-4 border-t border-white/5">
                {selectedAlert.status === 'ACTIVE' && (
                  <button
                    onClick={() => {
                      handleAcknowledge(selectedAlert.id);
                      setSelectedAlert(prev => prev ? { ...prev, status: 'ACKNOWLEDGED' } : null);
                    }}
                    className="flex-1 py-2 px-4 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/20 text-xs font-bold transition-all"
                  >
                    Reconocer Alerta
                  </button>
                )}
                {selectedAlert.status !== 'RESOLVED' && (
                  <button
                    onClick={() => {
                      handleResolve(selectedAlert.id);
                      setSelectedAlert(null);
                    }}
                    className="flex-1 py-2 px-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 text-xs font-bold transition-all"
                  >
                    Resolver Alerta
                  </button>
                )}
                <Link href={`/vehicles/${selectedAlert.vehicleId}`} className="flex-1" onClick={() => setSelectedAlert(null)}>
                  <button
                    className="w-full py-2 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all"
                  >
                    Ver Telemetría en Vivo
                  </button>
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
