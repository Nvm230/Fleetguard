'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Truck, AlertTriangle, Wrench, WifiOff, Fuel, Activity, TrendingUp } from 'lucide-react';
import { KpiCard } from '@/components/ui/KpiCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { vehiclesService } from '@/services/vehicles.service';
import { alertsService } from '@/services/alerts.service';
import { telemetryService } from '@/services/telemetry.service';
import { maintenanceService } from '@/services/maintenance.service';
import { VehicleStats, AlertStats, TelemetryStats, Alert, Maintenance } from '@/types';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import { formatDistanceToNow, format } from 'date-fns';
import { es } from 'date-fns/locale';
import Link from 'next/link';

const COLORS = ['#22d3ee', '#f97316', '#ef4444', '#6b7280'];

export default function DashboardPage() {
  const [vehicleStats, setVehicleStats] = useState<VehicleStats | null>(null);
  const [alertStats, setAlertStats] = useState<AlertStats | null>(null);
  const [telemetryStats, setTelemetryStats] = useState<TelemetryStats | null>(null);
  const [alertsByDay, setAlertsByDay] = useState<{ date: string; count: number }[]>([]);
  const [recentAlerts, setRecentAlerts] = useState<Alert[]>([]);
  const [recentMaintenance, setRecentMaintenance] = useState<Maintenance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      vehiclesService.getStats(),
      alertsService.getStats(),
      telemetryService.getDashboardStats(),
      alertsService.getByDay(7),
      alertsService.getAll({ limit: 5, status: 'ACTIVE' }),
      maintenanceService.getAll({ limit: 5 }),
    ]).then(([vs, as_, ts, aByDay, alerts, maint]) => {
      setVehicleStats(vs);
      setAlertStats(as_);
      setTelemetryStats(ts);
      setAlertsByDay(aByDay);
      setRecentAlerts(alerts.data);
      setRecentMaintenance(maint.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const pieData = vehicleStats ? [
    { name: 'Activos', value: vehicleStats.active },
    { name: 'Mantenimiento', value: vehicleStats.maintenance },
    { name: 'Alerta', value: vehicleStats.alert },
    { name: 'Offline', value: vehicleStats.offline },
  ].filter(d => d.value > 0) : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard General</h1>
        <p className="text-muted-foreground text-sm">Monitoreo en tiempo real de la flota minera</p>
      </div>

      {/* KPI Cards Row 1 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard href="/vehicles?status=ACTIVE" title="Unidades Activas" value={vehicleStats?.active ?? '—'} subtitle={`de ${vehicleStats?.total ?? '—'} total`} icon={Truck} color="blue" loading={loading} />
        <KpiCard href="/alerts?severity=CRITICAL" title="Alertas Críticas" value={alertStats?.critical ?? '—'} subtitle={`${alertStats?.active ?? '—'} activas`} icon={AlertTriangle} color="red" loading={loading} />
        <KpiCard href="/maintenance" title="En Mantenimiento" value={vehicleStats?.maintenance ?? '—'} subtitle="unidades en taller" icon={Wrench} color="orange" loading={loading} />
        <KpiCard href="/vehicles?status=OFFLINE" title="Offline" value={vehicleStats?.offline ?? '—'} subtitle="sin señal" icon={WifiOff} color="purple" loading={loading} />
      </div>

      {/* KPI Cards Row 2 */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <KpiCard href="/telemetry" title="Consumo Promedio" value={telemetryStats ? `${telemetryStats.avgFuelConsumption.toFixed(1)} L/h` : '—'} subtitle="últimas 24 horas" icon={Fuel} color="cyan" loading={loading} />
        <KpiCard href="/telemetry" title="Temperatura Media" value={telemetryStats ? `${telemetryStats.avgTemperature.toFixed(1)}°C` : '—'} subtitle="promedio de flota" icon={Activity} color="green" loading={loading} />
        <KpiCard href="/telemetry" title="Velocidad Media" value={telemetryStats ? `${telemetryStats.avgSpeed.toFixed(1)} km/h` : '—'} subtitle="promedio activos" icon={TrendingUp} color="blue" loading={loading} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Alerts by day */}
        <div className="lg:col-span-2 glass rounded-xl p-5 border border-white/5">
          <h3 className="text-sm font-semibold text-white mb-4">Alertas por Día (últimos 7 días)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={alertsByDay}>
              <defs>
                <linearGradient id="alertGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: '#0a0f1e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}
                labelStyle={{ color: '#fff' }}
                itemStyle={{ color: '#ef4444' }}
              />
              <Area type="monotone" dataKey="count" stroke="#ef4444" fill="url(#alertGrad)" strokeWidth={2} name="Alertas" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Fleet Status Pie */}
        <div className="glass rounded-xl p-5 border border-white/5">
          <h3 className="text-sm font-semibold text-white mb-4">Estado de Flota</h3>
          {loading ? (
            <div className="h-[200px] flex items-center justify-center">
              <div className="w-32 h-32 rounded-full border-4 border-white/10 border-t-blue-500 animate-spin" />
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {pieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#0a0f1e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}
                  itemStyle={{ color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
          <div className="grid grid-cols-2 gap-1 mt-2">
            {['Activos', 'Mant.', 'Alerta', 'Offline'].map((label, i) => (
              <div key={label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="w-2 h-2 rounded-full" style={{ background: COLORS[i] }} />
                {label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Alerts */}
        <div className="glass rounded-xl border border-white/5 overflow-hidden">
          <div className="p-4 border-b border-white/5">
            <h3 className="text-sm font-semibold text-white">Alertas Activas Recientes</h3>
          </div>
          <div className="divide-y divide-white/5">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="p-4 animate-pulse flex gap-3">
                  <div className="w-2 h-2 rounded-full bg-white/10 mt-1.5" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 bg-white/10 rounded w-3/4" />
                    <div className="h-2.5 bg-white/10 rounded w-1/2" />
                  </div>
                </div>
              ))
            ) : recentAlerts.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground text-sm">Sin alertas activas</div>
            ) : (
              recentAlerts.map((alert) => (
                <Link key={alert.id} href={`/vehicles/${alert.vehicleId}`} className="block">
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-4 flex items-start gap-3 hover:bg-white/5 border-b border-white/5 last:border-0 transition-colors cursor-pointer"
                  >
                    <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 status-pulse ${
                      alert.severity === 'CRITICAL' ? 'bg-red-500' :
                      alert.severity === 'HIGH' ? 'bg-orange-500' :
                      alert.severity === 'MEDIUM' ? 'bg-yellow-500' : 'bg-blue-500'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-white font-medium truncate hover:text-blue-400 transition-colors">{alert.message}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-muted-foreground">{alert.vehicle?.code || alert.vehicleId}</span>
                        <StatusBadge status={alert.severity} />
                      </div>
                    </div>
                    <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                      {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true, locale: es })}
                    </span>
                  </motion.div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Recent Maintenance */}
        <div className="glass rounded-xl border border-white/5 overflow-hidden">
          <div className="p-4 border-b border-white/5">
            <h3 className="text-sm font-semibold text-white">Mantenimientos Recientes</h3>
          </div>
          <div className="divide-y divide-white/5">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="p-4 animate-pulse flex gap-3">
                  <div className="w-8 h-8 rounded bg-white/10" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 bg-white/10 rounded w-3/4" />
                    <div className="h-2.5 bg-white/10 rounded w-1/2" />
                  </div>
                </div>
              ))
            ) : recentMaintenance.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground text-sm">Sin mantenimientos registrados</div>
            ) : (
              recentMaintenance.map((m) => (
                <Link key={m.id} href={`/vehicles/${m.vehicleId}`} className="block">
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-4 flex items-start gap-3 hover:bg-white/5 border-b border-white/5 last:border-0 transition-colors cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center flex-shrink-0">
                      <Wrench size={14} className="text-orange-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-white font-medium truncate hover:text-orange-400 transition-colors">{m.description}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-muted-foreground">{m.vehicle?.code || m.vehicleId}</span>
                        <StatusBadge status={m.status} />
                      </div>
                    </div>
                    <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                      {format(new Date(m.scheduledDate), 'dd MMM', { locale: es })}
                    </span>
                  </motion.div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
