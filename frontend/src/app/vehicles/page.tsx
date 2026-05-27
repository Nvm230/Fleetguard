'use client';
import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Truck, Plus, Search, Filter, RefreshCw, Eye, Edit, Trash2, Calendar, MapPin, Clock } from 'lucide-react';
import { vehiclesService } from '@/services/vehicles.service';
import { Vehicle, VehicleStatus } from '@/types';
import { StatusBadge } from '@/components/ui/StatusBadge';
import Link from 'next/link';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const STATUS_FILTERS: { label: string; value: VehicleStatus | '' }[] = [
  { label: 'Todos', value: '' },
  { label: 'Activos', value: 'ACTIVE' },
  { label: 'Mantenimiento', value: 'MAINTENANCE' },
  { label: 'Alerta', value: 'ALERT' },
  { label: 'Offline', value: 'OFFLINE' },
];

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<VehicleStatus | ''>('');
  const [page, setPage] = useState(1);
  const limit = 10;

  // Form & Action States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [deletingVehicle, setDeletingVehicle] = useState<Vehicle | null>(null);

  // Form Fields
  const [formCode, setFormCode] = useState('');
  const [formPlate, setFormPlate] = useState('');
  const [formSite, setFormSite] = useState('');
  const [formModel, setFormModel] = useState('');
  const [formBrand, setFormBrand] = useState('');
  const [formYear, setFormYear] = useState(new Date().getFullYear());
  const [formHorometer, setFormHorometer] = useState('0');
  const [formMileage, setFormMileage] = useState('0');
  const [formStatus, setFormStatus] = useState<VehicleStatus>('ACTIVE');
  const [formObservations, setFormObservations] = useState('');
  const [formError, setFormError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const handleOpenCreate = () => {
    setEditingVehicle(null);
    setFormCode('');
    setFormPlate('');
    setFormSite('');
    setFormModel('');
    setFormBrand('');
    setFormYear(new Date().getFullYear());
    setFormHorometer('0');
    setFormMileage('0');
    setFormStatus('ACTIVE');
    setFormObservations('');
    setFormError('');
    setIsFormOpen(true);
  };

  const handleOpenEdit = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle);
    setFormCode(vehicle.code);
    setFormPlate(vehicle.plate);
    setFormSite(vehicle.site);
    setFormModel(vehicle.model);
    setFormBrand(vehicle.brand);
    setFormYear(vehicle.year);
    setFormHorometer(vehicle.horometer.toString());
    setFormMileage(vehicle.mileage.toString());
    setFormStatus(vehicle.status);
    setFormObservations(vehicle.observations || '');
    setFormError('');
    setIsFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setFormError('');
    try {
      const payload = {
        code: formCode,
        plate: formPlate,
        site: formSite,
        model: formModel,
        brand: formBrand,
        year: Number(formYear),
        horometer: Number(formHorometer) || 0,
        mileage: Number(formMileage) || 0,
        status: formStatus,
        observations: formObservations || undefined,
      };

      if (editingVehicle) {
        await vehiclesService.update(editingVehicle.id, payload);
      } else {
        await vehiclesService.create(payload);
      }
      setIsFormOpen(false);
      fetchVehicles();
    } catch (err: any) {
      setFormError(err?.response?.data?.message || 'Error al guardar el vehículo. Verifica los campos.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingVehicle) return;
    setActionLoading(true);
    try {
      await vehiclesService.delete(deletingVehicle.id);
      setDeletingVehicle(null);
      fetchVehicles();
    } catch {
      // handle error
    } finally {
      setActionLoading(false);
    }
  };

  const fetchVehicles = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, unknown> = { page, limit };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const res = await vehiclesService.getAll(params);
      setVehicles(res.data);
      setTotal(res.total);
    } catch {
      // handle error
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const statusParam = params.get('status') as VehicleStatus || '';
      const searchParam = params.get('search') || '';
      if (statusParam) {
        setStatusFilter(statusParam);
      }
      if (searchParam) {
        setSearch(searchParam);
      }
      if (statusParam || searchParam) {
        setPage(1);
      }
    }
  }, []);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Gestión de Vehículos</h1>
          <p className="text-muted-foreground text-sm">{total} unidades registradas</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchVehicles}
            className="p-2 glass rounded-lg border border-white/5 text-muted-foreground hover:text-white transition-all"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg text-white text-sm font-medium hover:from-blue-500 hover:to-cyan-500 transition-all glow-blue"
          >
            <Plus size={16} />
            Nuevo Vehículo
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Buscar por código, placa, sitio..."
            className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/5 rounded-lg text-white text-sm placeholder:text-muted-foreground focus:outline-none focus:border-blue-500/50 transition-all"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-muted-foreground" />
          <div className="flex gap-1">
            {STATUS_FILTERS.map(f => (
              <button
                key={f.value}
                onClick={() => { setStatusFilter(f.value); setPage(1); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  statusFilter === f.value
                    ? 'bg-blue-600 text-white'
                    : 'glass text-muted-foreground hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="glass rounded-xl border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left p-4 text-xs text-muted-foreground font-medium uppercase tracking-wider">Unidad</th>
                <th className="text-left p-4 text-xs text-muted-foreground font-medium uppercase tracking-wider">Placa</th>
                <th className="text-left p-4 text-xs text-muted-foreground font-medium uppercase tracking-wider">Sitio</th>
                <th className="text-left p-4 text-xs text-muted-foreground font-medium uppercase tracking-wider">Marca/Modelo</th>
                <th className="text-left p-4 text-xs text-muted-foreground font-medium uppercase tracking-wider">Horómetro</th>
                <th className="text-left p-4 text-xs text-muted-foreground font-medium uppercase tracking-wider">Estado</th>
                <th className="text-left p-4 text-xs text-muted-foreground font-medium uppercase tracking-wider">Actualizado</th>
                <th className="text-right p-4 text-xs text-muted-foreground font-medium uppercase tracking-wider">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {Array.from({ length: 8 }).map((__, j) => (
                      <td key={j} className="p-4">
                        <div className="h-4 bg-white/10 rounded w-3/4" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                vehicles.map((vehicle, i) => (
                  <motion.tr
                    key={vehicle.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => setSelectedVehicle(vehicle)}
                    className="hover:bg-white/[0.03] transition-colors group cursor-pointer"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                          <Truck size={14} className="text-blue-400" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white group-hover:text-blue-400 transition-colors">{vehicle.code}</p>
                          <p className="text-[10px] text-muted-foreground">{vehicle.year}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-sm text-muted-foreground font-mono">{vehicle.plate}</td>
                    <td className="p-4 text-sm text-muted-foreground">{vehicle.site}</td>
                    <td className="p-4">
                      <p className="text-sm text-white">{vehicle.brand}</p>
                      <p className="text-[10px] text-muted-foreground">{vehicle.model}</p>
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">{vehicle.horometer.toFixed(1)} h</td>
                    <td className="p-4"><StatusBadge status={vehicle.status} /></td>
                    <td className="p-4 text-xs text-muted-foreground">
                      {format(new Date(vehicle.updatedAt), 'dd MMM HH:mm', { locale: es })}
                    </td>
                    <td className="p-4" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => setSelectedVehicle(vehicle)}
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-blue-400 hover:bg-blue-500/10 transition-all"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(vehicle)}
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-yellow-400 hover:bg-yellow-500/10 transition-all"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => setDeletingVehicle(vehicle)}
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-all"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-white/5 flex items-center justify-between">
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
                return (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`px-3 py-1.5 rounded-lg text-xs transition-all ${
                      p === page ? 'bg-blue-600 text-white' : 'glass text-muted-foreground hover:text-white'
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
      </div>

      {/* Vehicle Spec Modal */}
      <AnimatePresence>
        {selectedVehicle && (
          <div className="fixed inset-0 bg-[#02040a]/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="glass max-w-lg w-full rounded-2xl border border-white/10 bg-[#0a0f1e]/95 p-6 shadow-2xl space-y-6 relative overflow-hidden"
            >
              {/* Top accent line */}
              <div className={`absolute top-0 left-0 right-0 h-[3px] bg-blue-500 glow-blue`} />

              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center">
                    <Truck size={24} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white uppercase tracking-wider">Ficha Técnica de Unidad</h3>
                    <p className="text-xs text-muted-foreground">{selectedVehicle.brand} {selectedVehicle.model}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedVehicle(null)}
                  className="text-muted-foreground hover:text-white transition-colors text-sm font-semibold p-1 bg-white/5 rounded-lg border border-white/5"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                {/* Main status and code box */}
                <div className="flex items-center justify-between glass rounded-xl p-4 border border-white/5 bg-white/[0.01]">
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-semibold">Código de Unidad</p>
                    <p className="text-lg font-bold text-white mt-0.5">{selectedVehicle.code}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-muted-foreground uppercase font-semibold mb-1">Estado de Operación</p>
                    <StatusBadge status={selectedVehicle.status} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-semibold flex items-center gap-1"><Clock size={10} /> Horómetro Acumulado</p>
                    <p className="text-sm font-bold text-white font-mono mt-0.5">{selectedVehicle.horometer.toFixed(1)} h</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-semibold flex items-center gap-1"><MapPin size={10} /> Kilometraje</p>
                    <p className="text-sm font-bold text-white font-mono mt-0.5">{selectedVehicle.mileage.toLocaleString()} km</p>
                  </div>

                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-semibold">Placa Vehicular</p>
                    <p className="text-sm font-bold text-white font-mono mt-0.5">{selectedVehicle.plate}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-semibold">Año de Fabricación</p>
                    <p className="text-sm font-bold text-white mt-0.5">{selectedVehicle.year}</p>
                  </div>

                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-semibold">Sitio / Zona Minera</p>
                    <p className="text-sm font-bold text-white mt-0.5">{selectedVehicle.site}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase font-semibold flex items-center gap-1"><Calendar size={10} /> Última Actualización</p>
                    <p className="text-sm font-bold text-white mt-0.5">
                      {new Date(selectedVehicle.updatedAt).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' })}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action buttons inside the modal */}
              <div className="flex gap-3 pt-4 border-t border-white/5">
                <Link href={`/vehicles/${selectedVehicle.id}`} className="flex-1" onClick={() => setSelectedVehicle(null)}>
                  <button className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all glow-blue">
                    Ver Telemetría en Tiempo Real
                  </button>
                </Link>
                <button
                  onClick={() => setSelectedVehicle(null)}
                  className="flex-1 py-2.5 px-4 rounded-lg bg-white/5 border border-white/10 text-white hover:bg-white/10 text-xs font-bold transition-all"
                >
                  Cerrar Ficha
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Create/Edit Vehicle Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 bg-[#02040a]/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="glass max-w-xl w-full rounded-2xl border border-white/10 bg-[#0a0f1e]/95 p-6 shadow-2xl space-y-6 relative overflow-hidden"
            >
              {/* Top accent line */}
              <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-blue-500 to-cyan-500 glow-blue" />

              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center">
                    <Truck size={24} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white uppercase tracking-wider">
                      {editingVehicle ? 'Editar Unidad' : 'Registrar Nueva Unidad'}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {editingVehicle ? `Modificando unidad: ${editingVehicle.code}` : 'Introduce las especificaciones de la flota'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsFormOpen(false)}
                  className="text-muted-foreground hover:text-white transition-colors text-sm font-semibold p-1 bg-white/5 rounded-lg border border-white/5"
                >
                  ✕
                </button>
              </div>

              {formError && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                  {formError}
                </div>
              )}

              <form onSubmit={handleSave} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] text-muted-foreground uppercase font-semibold">Código de Unidad</label>
                    <input
                      required
                      value={formCode}
                      onChange={(e) => setFormCode(e.target.value)}
                      placeholder="e.g. TR-105"
                      className="w-full mt-1 p-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-muted-foreground uppercase font-semibold">Placa Vehicular</label>
                    <input
                      required
                      value={formPlate}
                      onChange={(e) => setFormPlate(e.target.value)}
                      placeholder="e.g. ABC-1234"
                      className="w-full mt-1 p-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500/50 font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-muted-foreground uppercase font-semibold">Marca</label>
                    <input
                      required
                      value={formBrand}
                      onChange={(e) => setFormBrand(e.target.value)}
                      placeholder="e.g. Caterpillar"
                      className="w-full mt-1 p-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-muted-foreground uppercase font-semibold">Modelo</label>
                    <input
                      required
                      value={formModel}
                      onChange={(e) => setFormModel(e.target.value)}
                      placeholder="e.g. 797F"
                      className="w-full mt-1 p-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500/50"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-muted-foreground uppercase font-semibold">Año de Fabricación</label>
                    <input
                      required
                      type="number"
                      min={2000}
                      max={2035}
                      value={formYear}
                      onChange={(e) => setFormYear(Number(e.target.value))}
                      className="w-full mt-1 p-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-muted-foreground uppercase font-semibold">Sitio / Zona Minera</label>
                    <input
                      required
                      value={formSite}
                      onChange={(e) => setFormSite(e.target.value)}
                      placeholder="e.g. Tajo Abierto Norte"
                      className="w-full mt-1 p-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500/50"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-muted-foreground uppercase font-semibold">Horómetro Acumulado (h)</label>
                    <input
                      type="number"
                      step="0.1"
                      min={0}
                      value={formHorometer}
                      onChange={(e) => setFormHorometer(e.target.value)}
                      placeholder="0.0"
                      className="w-full mt-1 p-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500/50 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-muted-foreground uppercase font-semibold">Kilometraje (km)</label>
                    <input
                      type="number"
                      min={0}
                      value={formMileage}
                      onChange={(e) => setFormMileage(e.target.value)}
                      placeholder="0"
                      className="w-full mt-1 p-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500/50 font-mono"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="text-[10px] text-muted-foreground uppercase font-semibold">Estado de Operación</label>
                    <select
                      value={formStatus}
                      onChange={(e) => setFormStatus(e.target.value as VehicleStatus)}
                      className="w-full mt-1 p-2 bg-[#0d1326] border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500/50"
                    >
                      <option value="ACTIVE">Activo (Operación normal)</option>
                      <option value="MAINTENANCE">En Mantenimiento (Taller)</option>
                      <option value="ALERT">Alerta (Requiere atención)</option>
                      <option value="OFFLINE">Offline (Sin conexión)</option>
                    </select>
                  </div>

                  <div className="col-span-2">
                    <label className="text-[10px] text-muted-foreground uppercase font-semibold">Observaciones / Notas</label>
                    <textarea
                      value={formObservations}
                      onChange={(e) => setFormObservations(e.target.value)}
                      placeholder="Detalles sobre el estado actual, fallos reportados, etc..."
                      rows={2}
                      className="w-full mt-1 p-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500/50"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t border-white/5 justify-end">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="py-2.5 px-4 rounded-lg bg-white/5 border border-white/10 text-white hover:bg-white/10 text-xs font-bold transition-all"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="py-2.5 px-5 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold transition-all glow-blue flex items-center gap-2"
                  >
                    {actionLoading && <RefreshCw size={12} className="animate-spin" />}
                    {editingVehicle ? 'Actualizar Unidad' : 'Registrar Unidad'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deletingVehicle && (
          <div className="fixed inset-0 bg-[#02040a]/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="glass max-w-sm w-full rounded-2xl border border-white/10 bg-[#0a0f1e]/95 p-6 shadow-2xl space-y-6 relative overflow-hidden"
            >
              {/* Danger line accent */}
              <div className="absolute top-0 left-0 right-0 h-[3px] bg-red-500 glow-red" />

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-red-500/15 text-red-400 flex items-center justify-center">
                  <Trash2 size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white uppercase tracking-wider">Confirmar Eliminación</h3>
                  <p className="text-xs text-muted-foreground">Esta acción es irreversible</p>
                </div>
              </div>

              <div className="text-sm text-gray-300">
                ¿Estás seguro de que deseas eliminar permanentemente la unidad <span className="font-semibold text-white">{deletingVehicle.code}</span> (Placa: <span className="font-mono text-white">{deletingVehicle.plate}</span>)?
              </div>

              <div className="flex gap-3 pt-2 justify-end">
                <button
                  type="button"
                  onClick={() => setDeletingVehicle(null)}
                  className="py-2 px-3 rounded-lg bg-white/5 border border-white/10 text-white hover:bg-white/10 text-xs font-semibold transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={actionLoading}
                  className="py-2 px-4 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-all glow-red flex items-center gap-1.5"
                >
                  {actionLoading && <RefreshCw size={12} className="animate-spin" />}
                  Eliminar Unidad
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
