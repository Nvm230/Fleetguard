'use client';
import { useEffect, useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity, Search, Filter, RefreshCw, Truck, Gauge,
  Thermometer, Fuel, Zap, Eye, Compass, Clock, MapPin
} from 'lucide-react';
import { vehiclesService } from '@/services/vehicles.service';
import { useTelemetryStore } from '@/store/telemetry.store';
import { useSocket } from '@/hooks/useSocket';
import { Vehicle, VehicleStatus, Telemetry } from '@/types';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { GaugeChart } from '@/components/ui/GaugeChart';
import Link from 'next/link';

const STATUS_FILTERS: { label: string; value: VehicleStatus | '' }[] = [
  { label: 'Todos', value: '' },
  { label: 'Activos', value: 'ACTIVE' },
  { label: 'Alerta', value: 'ALERT' },
  { label: 'Mantenimiento', value: 'MAINTENANCE' },
  { label: 'Offline', value: 'OFFLINE' },
];

export default function TelemetryDashboardPage() {
  useSocket(); // Hook up WebSocket events
  const latestByVehicle = useTelemetryStore(state => state.latestByVehicle);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<VehicleStatus | ''>('');

  // Server-side pagination states
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 9;

  // Background state to hold all vehicles for global KPI counts
  const [allVehicles, setAllVehicles] = useState<Vehicle[]>([]);

  const liveSelected = selectedVehicle ? latestByVehicle[selectedVehicle.id] : null;
  const isSelectedAlerting = liveSelected && (liveSelected.rpm > 2700 || liveSelected.temperature > 100 || (liveSelected.faultCodes && liveSelected.faultCodes.length > 0));

  const fetchVehicles = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, unknown> = { page, limit };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      
      const res = await vehiclesService.getAll(params);
      setVehicles(res.data);
      setTotal(res.total);
    } catch (err) {
      console.error('Error fetching vehicles for telemetry dashboard:', err);
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  // Load all vehicles once on mount for accurate global counts
  useEffect(() => {
    vehiclesService.getAll({ limit: 200 }).then(res => {
      setAllVehicles(res.data);
    }).catch(() => {});
  }, []);

  // Global states for summary KPI widgets (running on allVehicles)
  const onlineCount = useMemo(() => {
    return allVehicles.filter(v => latestByVehicle[v.id] || v.status === 'ACTIVE').length;
  }, [allVehicles, latestByVehicle]);

  const alertCount = useMemo(() => {
    return allVehicles.filter(v => {
      const tel = latestByVehicle[v.id];
      if (tel) {
        return tel.rpm > 2700 || tel.temperature > 100 || (tel.faultCodes && tel.faultCodes.length > 0);
      }
      return v.status === 'ALERT';
    }).length;
  }, [allVehicles, latestByVehicle]);

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <Activity className="text-emerald-400 animate-pulse" size={24} />
            Centro de Telemetría Real-Time
          </h1>
          <p className="text-muted-foreground text-sm">Monitoreo continuo de telemetría y diagnóstico activo de la flota minera</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold px-2 py-1 rounded flex items-center gap-1.5 status-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            LIVE WEBSOCKET
          </span>
          <button
            onClick={fetchVehicles}
            className="p-2 glass rounded-lg border border-white/5 text-muted-foreground hover:text-white transition-all"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Mini KPIs Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Unidades Conectadas', value: `${onlineCount} / ${vehicles.length}`, icon: Truck, color: 'text-cyan-400', bg: 'from-cyan-500/10 to-cyan-600/5', border: 'border-cyan-500/20' },
          { label: 'Vehículos en Alerta', value: alertCount, icon: Zap, color: 'text-red-400', bg: 'from-red-500/10 to-red-600/5', border: 'border-red-500/20' },
          { label: 'Mantenimiento Activo', value: vehicles.filter(v => v.status === 'MAINTENANCE').length, icon: Gauge, color: 'text-orange-400', bg: 'from-orange-500/10 to-orange-600/5', border: 'border-orange-500/20' },
          { label: 'Mina Principal (Tajo)', value: vehicles.filter(v => v.site.toLowerCase().includes('tajo') || v.site.toLowerCase().includes('abierto')).length, icon: Compass, color: 'text-purple-400', bg: 'from-purple-500/10 to-purple-600/5', border: 'border-purple-500/20' },
        ].map((kpi) => (
          <div key={kpi.label} className={`glass rounded-xl p-4 border ${kpi.border} bg-gradient-to-br ${kpi.bg}`}>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">{kpi.label}</p>
            <div className="flex items-center justify-between mt-2">
              <p className="text-xl font-bold text-white">{kpi.value}</p>
              <kpi.icon size={18} className={kpi.color} />
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Buscar por código, placa, mina, marca..."
            className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/5 rounded-lg text-white text-sm placeholder:text-muted-foreground focus:outline-none focus:border-emerald-500/40 transition-all"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-muted-foreground" />
          <div className="flex gap-1 flex-wrap">
            {STATUS_FILTERS.map(f => (
              <button
                key={f.value}
                onClick={() => { setStatusFilter(f.value); setPage(1); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  statusFilter === f.value
                    ? 'bg-emerald-600 text-white'
                    : 'glass text-muted-foreground hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid of Vehicles Telemetry */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="glass rounded-xl p-5 border border-white/5 animate-pulse h-64" />
          ))}
        </div>
      ) : vehicles.length === 0 ? (
        <div className="glass rounded-xl p-12 border border-white/5 text-center">
          <Activity size={40} className="text-muted-foreground mx-auto mb-3 opacity-30" />
          <p className="text-muted-foreground text-sm">No se encontraron vehículos activos con telemetría en este momento</p>
        </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <AnimatePresence mode="popLayout">
                {vehicles.map((vehicle) => {
                const live = latestByVehicle[vehicle.id];
                const isAlerting = live && (live.rpm > 2700 || live.temperature > 100 || (live.faultCodes && live.faultCodes.length > 0));
                
                // Calculate status
                const currentStatus: VehicleStatus = isAlerting 
                  ? 'ALERT' 
                  : live 
                    ? 'ACTIVE' 
                    : vehicle.status;

                return (
                  <motion.div
                    key={vehicle.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    onClick={() => setSelectedVehicle(vehicle)}
                    className={`glass rounded-xl p-5 border transition-all duration-300 relative overflow-hidden group cursor-pointer hover:scale-[1.01] ${
                      isAlerting 
                        ? 'border-red-500/30 bg-red-500/[0.01] hover:border-red-500/50' 
                        : live 
                          ? 'border-emerald-500/20 bg-emerald-500/[0.005] hover:border-emerald-500/40' 
                          : 'border-white/5 hover:border-white/10'
                    }`}
                  >
                    {/* Decorative live pulse bar */}
                    {live && (
                      <div className={`absolute top-0 left-0 right-0 h-[2px] ${
                        isAlerting ? 'bg-gradient-to-r from-red-500 to-orange-500' : 'bg-gradient-to-r from-emerald-500 to-cyan-500'
                      }`} />
                    )}

                    {/* Header info */}
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-white tracking-tight">{vehicle.code}</span>
                          <StatusBadge status={currentStatus} />
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-0.5">{vehicle.brand} {vehicle.model} · {vehicle.site}</p>
                      </div>
                      <div onClick={(e) => e.stopPropagation()}>
                        <Link href={`/vehicles/${vehicle.id}`}>
                          <button className="p-2 glass rounded-lg border border-white/5 text-muted-foreground hover:text-white group-hover:border-emerald-500/30 transition-all">
                            <Eye size={14} />
                          </button>
                        </Link>
                      </div>
                    </div>

                    {/* Live indicators */}
                    {live ? (
                      <div className="space-y-4">
                        {/* Grid metrics */}
                        <div className="grid grid-cols-2 gap-3.5">
                          {/* Speed */}
                          <div className="glass rounded-lg p-2.5 border border-white/[0.03] flex items-center gap-2.5">
                            <Gauge size={16} className="text-cyan-400" />
                            <div>
                              <p className="text-[9px] text-muted-foreground uppercase font-semibold">Velocidad</p>
                              <p className="text-sm font-bold text-white font-mono">{live.speed.toFixed(1)} <span className="text-[10px] text-muted-foreground">km/h</span></p>
                            </div>
                          </div>

                          {/* RPM */}
                          <div className={`glass rounded-lg p-2.5 border flex items-center gap-2.5 ${
                            live.rpm > 2700 
                              ? 'border-red-500/20 bg-red-500/5' 
                              : live.rpm > 2200 
                                ? 'border-orange-500/20 bg-orange-500/5' 
                                : 'border-white/[0.03]'
                          }`}>
                            <Activity size={16} className={live.rpm > 2200 ? 'text-orange-400' : 'text-emerald-400'} />
                            <div>
                              <p className="text-[9px] text-muted-foreground uppercase font-semibold">Motor RPM</p>
                              <p className={`text-sm font-bold font-mono ${live.rpm > 2200 ? 'text-orange-400' : 'text-white'}`}>{live.rpm.toFixed(0)} <span className="text-[10px] text-muted-foreground">rpm</span></p>
                            </div>
                          </div>

                          {/* Temp */}
                          <div className={`glass rounded-lg p-2.5 border flex items-center gap-2.5 ${
                            live.temperature > 100 
                              ? 'border-red-500/20 bg-red-500/5' 
                              : live.temperature > 85 
                                ? 'border-orange-500/20 bg-orange-500/5' 
                                : 'border-white/[0.03]'
                          }`}>
                            <Thermometer size={16} className={live.temperature > 85 ? 'text-red-400 animate-pulse' : 'text-cyan-400'} />
                            <div>
                              <p className="text-[9px] text-muted-foreground uppercase font-semibold">Temp. Motor</p>
                              <p className={`text-sm font-bold font-mono ${live.temperature > 85 ? 'text-red-400' : 'text-white'}`}>{live.temperature.toFixed(1)} <span className="text-[10px] text-muted-foreground">°C</span></p>
                            </div>
                          </div>

                          {/* Pressure */}
                          <div className="glass rounded-lg p-2.5 border border-white/[0.03] flex items-center gap-2.5">
                            <Activity size={16} className="text-purple-400" />
                            <div>
                              <p className="text-[9px] text-muted-foreground uppercase font-semibold">Presión Aceite</p>
                              <p className="text-sm font-bold text-white font-mono">{live.pressure.toFixed(1)} <span className="text-[10px] text-muted-foreground">bar</span></p>
                            </div>
                          </div>
                        </div>

                        {/* Fuel level progress bar */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="text-muted-foreground flex items-center gap-1">
                              <Fuel size={10} className="text-amber-400" /> Combustible
                            </span>
                            <span className="font-bold text-white">{live.fuelLevel.toFixed(0)}%</span>
                          </div>
                          <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${live.fuelLevel}%` }}
                              transition={{ duration: 0.5 }}
                              className={`h-full rounded-full ${
                                live.fuelLevel < 20 
                                  ? 'bg-red-500' 
                                  : live.fuelLevel < 50 
                                    ? 'bg-amber-500' 
                                    : 'bg-emerald-500'
                              }`}
                            />
                          </div>
                        </div>

                        {/* Fault Codes */}
                        {live.faultCodes && live.faultCodes.length > 0 && (
                          <div className="pt-2 border-t border-white/5 space-y-1">
                            <p className="text-[9px] text-red-400 font-semibold uppercase flex items-center gap-1">
                              <Zap size={10} /> Códigos de Falla:
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {live.faultCodes.map(code => (
                                <span key={code} className="px-2 py-0.5 bg-red-500/10 border border-red-500/30 rounded text-[9px] text-red-400 font-mono font-bold">
                                  {code}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="py-6 flex flex-col items-center justify-center border border-dashed border-white/5 rounded-xl bg-white/[0.005]">
                        <Activity size={24} className="text-muted-foreground/30 mb-2" />
                        <p className="text-xs text-muted-foreground">Esperando telemetría en tiempo real...</p>
                        <p className="text-[10px] text-muted-foreground/50 mt-1">El camión está offline o cargando</p>
                      </div>
                    )}

                    {/* Footwear info */}
                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/5 text-[10px] text-muted-foreground">
                      <span>Horas: <span className="text-white">{vehicle.horometer.toFixed(1)} h</span></span>
                      <span>Km: <span className="text-white">{vehicle.mileage.toLocaleString()} km</span></span>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t border-white/5 mt-6">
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
                        p === page ? 'bg-emerald-600 text-white' : 'glass text-muted-foreground hover:text-white'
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
        </>
      )}

      {/* Real-time Telemetry Modal */}
      <AnimatePresence>
        {selectedVehicle && (
          <div className="fixed inset-0 bg-[#02040a]/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="glass max-w-2xl w-full rounded-2xl border border-white/10 bg-[#0a0f1e]/95 p-6 shadow-2xl space-y-6 relative overflow-hidden"
            >
              {/* Top border glow based on alert status */}
              {isSelectedAlerting ? (
                <div className="absolute top-0 left-0 right-0 h-[3px] bg-red-500 glow-red" />
              ) : (
                <div className="absolute top-0 left-0 right-0 h-[3px] bg-emerald-500 glow-green" />
              )}

              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center flex-shrink-0">
                    <Activity size={24} className="animate-pulse" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-white tracking-tight">{selectedVehicle.code}</h3>
                      <span className="text-[10px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold status-pulse">
                        TELEMETRÍA EN VIVO
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">{selectedVehicle.brand} {selectedVehicle.model} · {selectedVehicle.site}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedVehicle(null)}
                  className="text-muted-foreground hover:text-white transition-colors text-sm font-semibold p-1 bg-white/5 rounded-lg border border-white/5"
                >
                  ✕
                </button>
              </div>

              {liveSelected ? (
                <div className="space-y-6">
                  {/* Detailed Large Gauges */}
                  <div className="glass rounded-xl p-5 border border-white/5 bg-white/[0.01]">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold mb-4 tracking-wider text-center">Instrumentos de Cabina en Tiempo Real (Vista Ampliada)</p>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-6 justify-items-center">
                      <GaugeChart value={liveSelected.rpm} max={3000} label="RPM" unit="rpm" warningThreshold={2200} dangerThreshold={2700} size={120} />
                      <GaugeChart value={liveSelected.temperature} max={120} label="Temp. Motor" unit="°C" warningThreshold={85} dangerThreshold={100} size={120} />
                      <GaugeChart value={liveSelected.speed} max={80} label="Velocidad" unit="km/h" warningThreshold={60} dangerThreshold={75} size={120} />
                      <GaugeChart value={liveSelected.fuelLevel} max={100} label="Combustible" unit="%" size={120} />
                      <GaugeChart value={liveSelected.pressure} max={10} label="Presión Aceite" unit="bar" warningThreshold={7} dangerThreshold={9} size={120} />
                      <GaugeChart value={liveSelected.fuelConsumption} max={50} label="Consumo Diésel" unit="L/h" warningThreshold={35} dangerThreshold={45} size={120} />
                    </div>
                  </div>

                  {/* Fault Codes and Meta details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Specs info */}
                    <div className="glass rounded-xl p-4 border border-white/5 flex flex-col justify-between">
                      <p className="text-xs text-muted-foreground uppercase font-semibold mb-2">Ficha Operativa</p>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground flex items-center gap-1"><Clock size={11} /> Horómetro</span>
                          <span className="font-bold text-white font-mono">{selectedVehicle.horometer.toFixed(1)} h</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground flex items-center gap-1"><MapPin size={11} /> Kilometraje</span>
                          <span className="font-bold text-white font-mono">{selectedVehicle.mileage.toLocaleString()} km</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground flex items-center gap-1">Placa</span>
                          <span className="font-bold text-white font-mono">{selectedVehicle.plate}</span>
                        </div>
                      </div>
                    </div>

                    {/* Alarm diagnostics */}
                    <div className="glass rounded-xl p-4 border border-white/5">
                      <p className="text-xs text-muted-foreground uppercase font-semibold mb-2">Estado del Autodiagnóstico</p>
                      {liveSelected.faultCodes && liveSelected.faultCodes.length > 0 ? (
                        <div className="space-y-2">
                          <p className="text-[10px] text-red-400 font-bold uppercase flex items-center gap-1">
                            🚨 Códigos de Falla Activos:
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {liveSelected.faultCodes.map(code => (
                              <span key={code} className="px-2.5 py-1 bg-red-500/10 border border-red-500/30 rounded text-xs text-red-400 font-mono font-bold">
                                {code}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center py-4 text-emerald-400 text-xs gap-1">
                          <span className="text-base font-bold">✓</span>
                          <p className="font-semibold uppercase tracking-wider">Flujo de Sistemas Estable</p>
                          <p className="text-[10px] text-muted-foreground">Sin fallas mecánicas ni códigos de error</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-12 flex flex-col items-center justify-center border border-dashed border-white/5 rounded-xl bg-white/[0.005]">
                  <Activity size={32} className="text-muted-foreground/30 mb-3 animate-pulse" />
                  <p className="text-sm font-semibold text-muted-foreground">Esperando paquete de telemetría...</p>
                  <p className="text-xs text-muted-foreground/50 mt-1">El simulador está inyectando lecturas de forma periódica.</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-white/5">
                <Link href={`/vehicles/${selectedVehicle.id}`} className="flex-1" onClick={() => setSelectedVehicle(null)}>
                  <button className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all glow-blue">
                    Ver Histórico Completo de Gráficos
                  </button>
                </Link>
                <button
                  onClick={() => setSelectedVehicle(null)}
                  className="flex-1 py-2.5 px-4 rounded-lg bg-white/5 border border-white/10 text-white hover:bg-white/10 text-xs font-bold transition-all"
                >
                  Cerrar Detalles
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
