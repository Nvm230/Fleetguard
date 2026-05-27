'use client';
import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wrench, Plus, RefreshCw, Filter, CheckCircle, Calendar } from 'lucide-react';
import { maintenanceService } from '@/services/maintenance.service';
import { vehiclesService } from '@/services/vehicles.service';
import api from '@/services/api';
import { Maintenance, MaintenanceStatus, MaintenanceType, Vehicle, User, AlertSeverity } from '@/types';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import toast from 'react-hot-toast';

const STATUS_FILTERS: { label: string; value: MaintenanceStatus | '' }[] = [
  { label: 'Todos', value: '' },
  { label: 'Programado', value: 'SCHEDULED' },
  { label: 'En Progreso', value: 'IN_PROGRESS' },
  { label: 'Completado', value: 'COMPLETED' },
  { label: 'Cancelado', value: 'CANCELLED' },
];

const TYPE_FILTERS: { label: string; value: MaintenanceType | '' }[] = [
  { label: 'Todos', value: '' },
  { label: 'Preventivo', value: 'PREVENTIVE' },
  { label: 'Correctivo', value: 'CORRECTIVE' },
  { label: 'Predictivo', value: 'PREDICTIVE' },
  { label: 'Emergencia', value: 'EMERGENCY' },
];

export default function MaintenancePage() {
  const [items, setItems] = useState<Maintenance[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<MaintenanceStatus | ''>('');
  const [typeFilter, setTypeFilter] = useState<MaintenanceType | ''>('');
  const [page, setPage] = useState(1);
  const limit = 12;

  const [selectedItem, setSelectedItem] = useState<Maintenance | null>(null);

  // Create Modal & Field States
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [vehiclesList, setVehiclesList] = useState<Vehicle[]>([]);
  const [usersList, setUsersList] = useState<User[]>([]);

  const [createVehicleId, setCreateVehicleId] = useState('');
  const [createUserId, setCreateUserId] = useState('');
  const [createType, setCreateType] = useState<MaintenanceType>('PREVENTIVE');
  const [createSeverity, setCreateSeverity] = useState<AlertSeverity>('LOW');
  const [createSystem, setCreateSystem] = useState('');
  const [createDescription, setCreateDescription] = useState('');
  const [createScheduledDate, setCreateScheduledDate] = useState('');
  const [createCost, setCreateCost] = useState('');
  const [createObservations, setCreateObservations] = useState('');
  const [createError, setCreateError] = useState('');
  const [createLoading, setCreateLoading] = useState(false);

  const handleOpenCreate = async () => {
    setCreateVehicleId('');
    setCreateUserId('');
    setCreateType('PREVENTIVE');
    setCreateSeverity('LOW');
    setCreateSystem('');
    setCreateDescription('');
    setCreateScheduledDate(new Date(Date.now() + 86400000).toISOString().slice(0, 16)); // Default to tomorrow
    setCreateCost('');
    setCreateObservations('');
    setCreateError('');
    setIsCreateOpen(true);

    try {
      const vRes = await vehiclesService.getAll({ limit: 100 });
      setVehiclesList(vRes.data);
      const uRes = await api.get('/users').then(r => r.data);
      setUsersList(uRes);
      
      if (vRes.data.length > 0) setCreateVehicleId(vRes.data[0].id);
      if (uRes.length > 0) setCreateUserId(uRes[0].id);
    } catch {
      // ignore
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateLoading(true);
    setCreateError('');
    try {
      const payload = {
        vehicleId: createVehicleId,
        userId: createUserId,
        type: createType,
        severity: createSeverity,
        system: createSystem,
        description: createDescription,
        scheduledDate: new Date(createScheduledDate).toISOString(),
        cost: createCost ? Number(createCost) : undefined,
        observations: createObservations || undefined,
      };

      await maintenanceService.create(payload);
      setIsCreateOpen(false);
      toast.success('Mantenimiento programado con éxito');
      fetchData();
    } catch (err: any) {
      setCreateError(err?.response?.data?.message || 'Error al programar mantenimiento. Verifica los campos.');
    } finally {
      setCreateLoading(false);
    }
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, unknown> = { page, limit };
      if (statusFilter) params.status = statusFilter;
      if (typeFilter) params.type = typeFilter;
      const res = await maintenanceService.getAll(params);
      setItems(res.data);
      setTotal(res.total);
    } catch {
      // handle
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, typeFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleComplete = async (id: string) => {
    try {
      await maintenanceService.complete(id);
      toast.success('Mantenimiento completado');
      fetchData();
    } catch {
      toast.error('Error al completar mantenimiento');
    }
  };

  const totalPages = Math.ceil(total / limit);

  const typeIcon = (type: MaintenanceType) => ({
    PREVENTIVE: '🔧', CORRECTIVE: '🔨', PREDICTIVE: '📊', EMERGENCY: '🚨'
  }[type] || '🔧');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Gestión de Mantenimiento</h1>
          <p className="text-muted-foreground text-sm">{total} registros de mantenimiento</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchData} className="p-2 glass rounded-lg border border-white/5 text-muted-foreground hover:text-white transition-all">
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-600 to-amber-600 rounded-lg text-white text-sm font-medium hover:from-orange-500 hover:to-amber-500 transition-all glow-orange"
          >
            <Plus size={16} />
            Nuevo Mantenimiento
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-muted-foreground" />
          <span className="text-xs text-muted-foreground">Estado:</span>
          <div className="flex gap-1 flex-wrap">
            {STATUS_FILTERS.map(f => (
              <button
                key={f.value}
                onClick={() => { setStatusFilter(f.value); setPage(1); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  statusFilter === f.value ? 'bg-orange-600 text-white' : 'glass text-muted-foreground hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Tipo:</span>
          <div className="flex gap-1 flex-wrap">
            {TYPE_FILTERS.map(f => (
              <button
                key={f.value}
                onClick={() => { setTypeFilter(f.value); setPage(1); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  typeFilter === f.value ? 'bg-blue-600 text-white' : 'glass text-muted-foreground hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="glass rounded-xl p-5 border border-white/5 animate-pulse">
              <div className="space-y-3">
                <div className="h-5 bg-white/10 rounded w-3/4" />
                <div className="h-4 bg-white/10 rounded w-1/2" />
                <div className="h-3 bg-white/10 rounded w-full" />
                <div className="h-3 bg-white/10 rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="glass rounded-xl p-12 border border-white/5 text-center">
          <Wrench size={40} className="text-muted-foreground mx-auto mb-3 opacity-30" />
          <p className="text-muted-foreground text-sm">No se encontraron registros</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => setSelectedItem(item)}
              className="glass rounded-xl p-5 border border-white/5 hover:border-orange-500/20 hover:bg-orange-500/[0.02] transition-all group cursor-pointer"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{typeIcon(item.type)}</span>
                  <div>
                    <p className="text-sm font-semibold text-white">{item.vehicle?.code || item.vehicleId}</p>
                    <p className="text-[10px] text-muted-foreground">{item.vehicle?.plate}</p>
                  </div>
                </div>
                <StatusBadge status={item.status} />
              </div>

              <p className="text-xs text-white mb-1 font-medium">{item.system}</p>
              <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{item.description}</p>

              <div className="flex items-center gap-2 mb-3">
                <StatusBadge status={item.type} />
                <StatusBadge status={item.severity} />
              </div>

              <div className="flex items-center justify-between text-[10px] text-muted-foreground border-t border-white/5 pt-3">
                <div className="flex items-center gap-1">
                  <Calendar size={10} />
                  {format(new Date(item.scheduledDate), 'dd MMM yyyy', { locale: es })}
                </div>
                {item.user && <span>{item.user.name}</span>}
                {item.cost !== undefined && item.cost !== null && (
                  <span className="text-emerald-400 font-mono">${item.cost.toLocaleString()}</span>
                )}
              </div>

              {item.status === 'IN_PROGRESS' && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleComplete(item.id);
                  }}
                  className="mt-3 w-full flex items-center justify-center gap-1.5 py-1.5 text-xs bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-lg hover:bg-emerald-500/20 transition-all opacity-0 group-hover:opacity-100"
                >
                  <CheckCircle size={12} />
                  Completar
                </button>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2 border-t border-white/5">
          <p className="text-xs text-muted-foreground">
            Mostrando {((page - 1) * limit) + 1}–{Math.min(page * limit, total)} de {total}
          </p>
          <div className="flex gap-1">
            <button
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
              className="px-3 py-1.5 glass rounded-lg text-xs text-muted-foreground hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              Anterior
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const p = Math.max(1, Math.min(page - 2, totalPages - 4)) + i;
              if (p < 1 || p > totalPages) return null;
              return (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs transition-all ${
                    p === page ? 'bg-orange-600 text-white' : 'glass text-muted-foreground hover:text-white'
                  }`}
                >
                  {p}
                </button>
              );
            })}
            <button
              disabled={page === totalPages}
              onClick={() => setPage(p => p + 1)}
              className="px-3 py-1.5 glass rounded-lg text-xs text-muted-foreground hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              Siguiente
            </button>
          </div>
        </div>
      )}

      {/* Maintenance Details Modal */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 bg-[#02040a]/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="glass max-w-lg w-full rounded-2xl border border-white/10 bg-[#0a0f1e]/95 p-6 shadow-2xl space-y-6 relative overflow-hidden"
            >
              {/* Top accent line */}
              <div className="absolute top-0 left-0 right-0 h-[3px] bg-orange-500 glow-orange" />

              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-orange-500/15 text-orange-400 flex items-center justify-center text-xl">
                    🔧
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white uppercase tracking-wider">Orden de Mantenimiento</h3>
                    <p className="text-xs text-muted-foreground">Detalles del servicio técnico</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedItem(null)}
                  className="text-muted-foreground hover:text-white transition-colors text-sm font-semibold p-1 bg-white/5 rounded-lg border border-white/5"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                {/* Main status and code box */}
                <div className="flex items-center justify-between glass rounded-xl p-4 border border-white/5 bg-white/[0.01]">
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-semibold">Sistema afectado</p>
                    <p className="text-base font-bold text-white mt-0.5">{selectedItem.system}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-muted-foreground uppercase font-semibold mb-1">Estatus</p>
                    <StatusBadge status={selectedItem.status} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-semibold">Código de Unidad</p>
                    <p className="text-sm font-bold text-white mt-0.5">{selectedItem.vehicle?.code || selectedItem.vehicleId}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-semibold">Placa Vehicular</p>
                    <p className="text-sm font-bold text-white font-mono mt-0.5">{selectedItem.vehicle?.plate || '—'}</p>
                  </div>

                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-semibold">Tipo de Servicio</p>
                    <div className="mt-0.5"><StatusBadge status={selectedItem.type} /></div>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-semibold">Criticidad</p>
                    <div className="mt-0.5"><StatusBadge status={selectedItem.severity} /></div>
                  </div>

                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-semibold">Fecha Programada</p>
                    <p className="text-sm font-semibold text-white mt-0.5">
                      {format(new Date(selectedItem.scheduledDate), 'dd MMMM yyyy, HH:mm', { locale: es })}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-semibold">Costo Estimado</p>
                    <p className="text-sm font-bold text-emerald-400 font-mono mt-0.5">
                      {selectedItem.cost !== undefined && selectedItem.cost !== null ? `$${selectedItem.cost.toLocaleString()}` : '—'}
                    </p>
                  </div>

                  {selectedItem.completedDate && (
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase font-semibold">Fecha Completado</p>
                      <p className="text-sm font-semibold text-white mt-0.5">
                        {format(new Date(selectedItem.completedDate), 'dd MMMM yyyy, HH:mm', { locale: es })}
                      </p>
                    </div>
                  )}
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-semibold">Técnico Asignado</p>
                    <p className="text-sm font-semibold text-white mt-0.5">{selectedItem.user?.name || 'No asignado'}</p>
                  </div>
                </div>

                <div className="border-t border-white/5 pt-4 space-y-3">
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-semibold">Descripción del Trabajo</p>
                    <p className="text-xs text-gray-300 mt-1 bg-white/[0.02] p-3 rounded-lg border border-white/5 leading-relaxed font-normal">
                      {selectedItem.description}
                    </p>
                  </div>
                  {selectedItem.observations && (
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase font-semibold">Observaciones / Notas adicionales</p>
                      <p className="text-xs text-gray-400 mt-1 italic font-light">
                        {selectedItem.observations}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Action buttons inside the modal */}
              <div className="flex gap-3 pt-4 border-t border-white/5 justify-end">
                <button
                  onClick={() => setSelectedItem(null)}
                  className="py-2.5 px-4 rounded-lg bg-white/5 border border-white/10 text-white hover:bg-white/10 text-xs font-bold transition-all"
                >
                  Cerrar
                </button>
                {selectedItem.status === 'IN_PROGRESS' && (
                  <button
                    onClick={() => {
                      handleComplete(selectedItem.id);
                      setSelectedItem(null);
                    }}
                    className="py-2.5 px-5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all glow-emerald flex items-center gap-2"
                  >
                    Completar Mantenimiento
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Create Maintenance Modal */}
      <AnimatePresence>
        {isCreateOpen && (
          <div className="fixed inset-0 bg-[#02040a]/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="glass max-w-xl w-full rounded-2xl border border-white/10 bg-[#0a0f1e]/95 p-6 shadow-2xl space-y-6 relative overflow-hidden"
            >
              {/* Top accent line */}
              <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-orange-500 to-amber-500 glow-orange" />

              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-orange-500/15 text-orange-400 flex items-center justify-center text-xl">
                    🔧
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white uppercase tracking-wider">Programar Mantenimiento</h3>
                    <p className="text-xs text-muted-foreground">Registrar orden de taller para la flota</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsCreateOpen(false)}
                  className="text-muted-foreground hover:text-white transition-colors text-sm font-semibold p-1 bg-white/5 rounded-lg border border-white/5"
                >
                  ✕
                </button>
              </div>

              {createError && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                  {createError}
                </div>
              )}

              <form onSubmit={handleCreateSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] text-muted-foreground uppercase font-semibold">Camión / Unidad</label>
                    {vehiclesList.length === 0 ? (
                      <div className="text-xs text-muted-foreground py-2 text-white">Cargando unidades...</div>
                    ) : (
                      <select
                        required
                        value={createVehicleId}
                        onChange={(e) => setCreateVehicleId(e.target.value)}
                        className="w-full mt-1 p-2 bg-[#0d1326] border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500/50"
                      >
                        {vehiclesList.map(v => (
                          <option key={v.id} value={v.id}>{v.code} - {v.brand} {v.model} ({v.plate})</option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div>
                    <label className="text-[10px] text-muted-foreground uppercase font-semibold">Técnico Responsable</label>
                    {usersList.length === 0 ? (
                      <div className="text-xs text-muted-foreground py-2 text-white">Cargando técnicos...</div>
                    ) : (
                      <select
                        required
                        value={createUserId}
                        onChange={(e) => setCreateUserId(e.target.value)}
                        className="w-full mt-1 p-2 bg-[#0d1326] border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500/50"
                      >
                        {usersList.map(u => (
                          <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div>
                    <label className="text-[10px] text-muted-foreground uppercase font-semibold">Sistema Afectado</label>
                    <input
                      required
                      value={createSystem}
                      onChange={(e) => setCreateSystem(e.target.value)}
                      placeholder="e.g. Transmisión, Frenos, Motor"
                      className="w-full mt-1 p-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500/50"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-muted-foreground uppercase font-semibold">Costo Estimado (USD)</label>
                    <input
                      type="number"
                      min={0}
                      value={createCost}
                      onChange={(e) => setCreateCost(e.target.value)}
                      placeholder="e.g. 500"
                      className="w-full mt-1 p-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500/50 font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-muted-foreground uppercase font-semibold">Tipo de Servicio</label>
                    <select
                      value={createType}
                      onChange={(e) => setCreateType(e.target.value as MaintenanceType)}
                      className="w-full mt-1 p-2 bg-[#0d1326] border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500/50"
                    >
                      <option value="PREVENTIVE">Preventivo</option>
                      <option value="CORRECTIVE">Correctivo</option>
                      <option value="PREDICTIVE">Predictivo</option>
                      <option value="EMERGENCY">Emergencia</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] text-muted-foreground uppercase font-semibold">Criticidad</label>
                    <select
                      value={createSeverity}
                      onChange={(e) => setCreateSeverity(e.target.value as AlertSeverity)}
                      className="w-full mt-1 p-2 bg-[#0d1326] border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500/50"
                    >
                      <option value="LOW">Baja</option>
                      <option value="MEDIUM">Media</option>
                      <option value="HIGH">Alta</option>
                      <option value="CRITICAL">Crítica</option>
                    </select>
                  </div>

                  <div className="col-span-2">
                    <label className="text-[10px] text-muted-foreground uppercase font-semibold">Fecha Programada</label>
                    <input
                      required
                      type="datetime-local"
                      value={createScheduledDate}
                      onChange={(e) => setCreateScheduledDate(e.target.value)}
                      className="w-full mt-1 p-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500/50 font-mono"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="text-[10px] text-muted-foreground uppercase font-semibold">Descripción de la Tarea</label>
                    <textarea
                      required
                      value={createDescription}
                      onChange={(e) => setCreateDescription(e.target.value)}
                      placeholder="Detalles sobre el trabajo técnico a realizar..."
                      rows={3}
                      className="w-full mt-1 p-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500/50"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="text-[10px] text-muted-foreground uppercase font-semibold">Observaciones Adicionales</label>
                    <textarea
                      value={createObservations}
                      onChange={(e) => setCreateObservations(e.target.value)}
                      placeholder="Notas iniciales, recomendaciones mecánicas..."
                      rows={2}
                      className="w-full mt-1 p-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500/50"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t border-white/5 justify-end">
                  <button
                    type="button"
                    onClick={() => setIsCreateOpen(false)}
                    className="py-2.5 px-4 rounded-lg bg-white/5 border border-white/10 text-white hover:bg-white/10 text-xs font-bold transition-all"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={createLoading}
                    className="py-2.5 px-5 rounded-lg bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-xs font-bold transition-all glow-orange flex items-center gap-2"
                  >
                    {createLoading && <RefreshCw size={12} className="animate-spin" />}
                    Programar Orden
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
