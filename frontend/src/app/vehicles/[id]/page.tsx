'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Truck, Activity, Thermometer, Gauge, Fuel, Zap, MapPin, Clock } from 'lucide-react';
import { vehiclesService } from '@/services/vehicles.service';
import { Vehicle } from '@/types';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { GaugeChart } from '@/components/ui/GaugeChart';
import { useVehicleTelemetry } from '@/hooks/useVehicleTelemetry';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function VehicleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loadingVehicle, setLoadingVehicle] = useState(true);
  const { latest, history, loading: telLoading } = useVehicleTelemetry(id);

  useEffect(() => {
    vehiclesService.getOne(id).then(v => {
      setVehicle(v);
      setLoadingVehicle(false);
    }).catch(() => setLoadingVehicle(false));
  }, [id]);

  const chartData = history.map(t => ({
    time: format(new Date(t.timestamp), 'HH:mm', { locale: es }),
    rpm: t.rpm,
    temp: t.temperature,
    speed: t.speed,
    fuel: t.fuelLevel,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.back()}
          className="p-2 glass rounded-lg border border-white/5 text-muted-foreground hover:text-white transition-all"
        >
          <ArrowLeft size={16} />
        </button>
        <div className="flex-1">
          {loadingVehicle ? (
            <div className="space-y-1 animate-pulse">
              <div className="h-6 bg-white/10 rounded w-48" />
              <div className="h-4 bg-white/10 rounded w-32" />
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-white">{vehicle?.code}</h1>
                {vehicle && <StatusBadge status={vehicle.status} />}
              </div>
              <p className="text-muted-foreground text-sm">{vehicle?.brand} {vehicle?.model} · {vehicle?.plate} · {vehicle?.site}</p>
            </>
          )}
        </div>
      </div>

      {/* Vehicle Info Cards */}
      {!loadingVehicle && vehicle && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Año', value: vehicle.year, icon: Truck, color: 'text-blue-400' },
            { label: 'Horómetro', value: `${vehicle.horometer.toFixed(1)} h`, icon: Clock, color: 'text-cyan-400' },
            { label: 'Kilometraje', value: `${vehicle.mileage.toLocaleString()} km`, icon: MapPin, color: 'text-emerald-400' },
            { label: 'Sitio', value: vehicle.site, icon: MapPin, color: 'text-purple-400' },
          ].map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-xl p-4 border border-white/5"
            >
              <div className="flex items-center gap-2 mb-2">
                <item.icon size={14} className={item.color} />
                <span className="text-xs text-muted-foreground uppercase tracking-wider">{item.label}</span>
              </div>
              <p className="text-lg font-bold text-white">{item.value}</p>
            </motion.div>
          ))}
        </div>
      )}

      {/* Real-time Gauges */}
      <div className="glass rounded-xl p-6 border border-white/5">
        <div className="flex items-center gap-2 mb-6">
          <Activity size={16} className="text-emerald-400" />
          <h3 className="text-sm font-semibold text-white">Telemetría en Tiempo Real</h3>
          {!telLoading && latest && (
            <span className="ml-auto text-[10px] text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 status-pulse" />
              LIVE
            </span>
          )}
        </div>
        {telLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="w-12 h-12 rounded-full border-2 border-blue-500/30 border-t-blue-500 animate-spin" />
          </div>
        ) : latest ? (
          <div className="grid grid-cols-3 md:grid-cols-6 gap-6 justify-items-center">
            <GaugeChart value={latest.rpm} max={3000} label="RPM" unit="rpm" warningThreshold={2200} dangerThreshold={2700} size={110} />
            <GaugeChart value={latest.temperature} max={120} label="Temperatura" unit="°C" warningThreshold={85} dangerThreshold={100} size={110} />
            <GaugeChart value={latest.speed} max={80} label="Velocidad" unit="km/h" warningThreshold={60} dangerThreshold={75} size={110} />
            <GaugeChart value={latest.fuelLevel} max={100} label="Combustible" unit="%" size={110} />
            <GaugeChart value={latest.pressure} max={10} label="Presión" unit="bar" warningThreshold={7} dangerThreshold={9} size={110} />
            <GaugeChart value={latest.fuelConsumption} max={50} label="Consumo" unit="L/h" warningThreshold={35} dangerThreshold={45} size={110} />
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground text-sm">Sin datos de telemetría</div>
        )}
      </div>

      {/* Fault Codes */}
      {latest && latest.faultCodes && latest.faultCodes.length > 0 && (
        <div className="glass rounded-xl p-5 border border-red-500/20 bg-red-500/5">
          <div className="flex items-center gap-2 mb-3">
            <Zap size={14} className="text-red-400" />
            <h3 className="text-sm font-semibold text-red-400">Códigos de Falla Activos</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {latest.faultCodes.map(code => (
              <span key={code} className="px-3 py-1 bg-red-500/10 border border-red-500/30 rounded-lg text-xs text-red-400 font-mono">
                {code}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Historical Charts */}
      {chartData.length > 0 && (
        <div className="glass rounded-xl p-5 border border-white/5">
          <h3 className="text-sm font-semibold text-white mb-4">Histórico de Telemetría</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="time" tick={{ fill: '#6b7280', fontSize: 10 }} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} />
              <Tooltip
                contentStyle={{ background: '#0a0f1e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}
                labelStyle={{ color: '#fff' }}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line type="monotone" dataKey="rpm" stroke="#22d3ee" strokeWidth={1.5} dot={false} name="RPM" />
              <Line type="monotone" dataKey="temp" stroke="#ef4444" strokeWidth={1.5} dot={false} name="Temp °C" />
              <Line type="monotone" dataKey="speed" stroke="#22c55e" strokeWidth={1.5} dot={false} name="Vel km/h" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
