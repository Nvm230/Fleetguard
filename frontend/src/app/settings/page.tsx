'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Settings, Play, Square, Info, Shield, User, Database, Server, Loader2, Gauge } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import api from '@/services/api';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { user } = useAuthStore();
  const [simulatorRunning, setSimulatorRunning] = useState(false);
  const [loadingSimulator, setLoadingSimulator] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    // Fetch simulator status
    api.get('/simulator/status')
      .then((res) => {
        setSimulatorRunning(res.data.running);
        setLoadingSimulator(false);
      })
      .catch((err) => {
        console.error('Error fetching simulator status:', err);
        setLoadingSimulator(false);
      });
  }, []);

  const handleToggleSimulator = async (action: 'start' | 'stop') => {
    setActionLoading(true);
    try {
      const res = await api.post(`/simulator/${action}`);
      setSimulatorRunning(res.data.running);
      toast.success(action === 'start' ? 'Generador de telemetría INICIADO' : 'Generador de telemetría DETENIDO');
    } catch (error) {
      console.error('Error toggling simulator:', error);
      toast.error('No se pudo cambiar el estado del simulador.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Configuración del Sistema</h1>
        <p className="text-muted-foreground text-sm">Gestiona el simulador de telemetría, visualiza datos del sistema y revise su perfil.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-1 glass rounded-2xl p-6 border border-white/5 bg-gradient-to-br from-white/3 to-transparent flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center gap-2 mb-4">
              <User size={16} className="text-blue-400" />
              <h3 className="text-sm font-semibold text-white">Perfil de Usuario</h3>
            </div>

            <div className="flex items-center gap-4 py-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-xl font-bold text-white shadow-xl glow-blue">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <div className="min-w-0">
                <p className="font-bold text-white text-base truncate">{user?.name}</p>
                <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-white/5 space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-muted-foreground">Rol de Acceso</span>
                <span className="px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 font-semibold uppercase tracking-wider text-[9px]">
                  {user?.role}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-muted-foreground">Estado de Cuenta</span>
                <span className="text-emerald-400 font-medium">Activa</span>
              </div>
            </div>
          </div>

          <div className="mt-6 p-3 bg-blue-500/5 border border-blue-500/15 rounded-lg flex gap-2">
            <Shield className="text-blue-400 flex-shrink-0 mt-0.5" size={14} />
            <p className="text-[10px] text-muted-foreground leading-relaxed">
              Su rol determina las capacidades de control operacional y descargas en la plataforma FleetGuard Pro.
            </p>
          </div>
        </motion.div>

        {/* Simulator Control */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2 glass rounded-2xl p-6 border border-white/5 bg-gradient-to-br from-white/3 to-transparent flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Gauge size={16} className="text-cyan-400" />
              <h3 className="text-sm font-semibold text-white">Simulador de Telemetría (Cron)</h3>
            </div>

            <p className="text-sm text-muted-foreground leading-relaxed">
              FleetGuard Pro incluye un simulador de telemetría que inyecta lecturas de sensores (RPM, Temperatura, Velocidad, Nivel de Combustible, Presión) en tiempo real para todos los camiones activos cada 5 segundos.
            </p>

            <div className="mt-6 p-4 glass rounded-xl border border-white/5 bg-white/1 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-widest">Estado del Generador</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`w-2.5 h-2.5 rounded-full ${simulatorRunning ? 'bg-emerald-500 status-pulse shadow-lg shadow-emerald-500/50' : 'bg-red-500'}`} />
                  <span className="text-sm font-semibold text-white uppercase font-mono">
                    {loadingSimulator ? 'Verificando...' : simulatorRunning ? 'RUNNING / INYECTANDO' : 'DETENIDO / PAUSADO'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {simulatorRunning ? (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    disabled={actionLoading || loadingSimulator}
                    onClick={() => handleToggleSimulator('stop')}
                    className="px-4 py-2 bg-red-600/20 hover:bg-red-600/30 border border-red-500/30 rounded-lg text-red-400 font-semibold text-xs flex items-center gap-2 transition-all cursor-pointer"
                  >
                    {actionLoading ? <Loader2 size={13} className="animate-spin" /> : <Square size={12} />}
                    Detener
                  </motion.button>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    disabled={actionLoading || loadingSimulator}
                    onClick={() => handleToggleSimulator('start')}
                    className="px-4 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 rounded-lg text-emerald-400 font-semibold text-xs flex items-center gap-2 transition-all cursor-pointer glow-green"
                  >
                    {actionLoading ? <Loader2 size={13} className="animate-spin" /> : <Play size={12} />}
                    Iniciar
                  </motion.button>
                )}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/5 flex gap-2">
            <Info size={14} className="text-muted-foreground flex-shrink-0 mt-0.5" />
            <p className="text-[10px] text-muted-foreground leading-relaxed">
              Nota: Detener el simulador pausará las transmisiones de WebSockets en tiempo real del dashboard y gráficos. Los camiones permanecerán con sus últimas lecturas conocidas.
            </p>
          </div>
        </motion.div>
      </div>

      {/* System info */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass rounded-2xl p-6 border border-white/5"
      >
        <div className="flex items-center gap-2 mb-4">
          <Database size={16} className="text-purple-400" />
          <h3 className="text-sm font-semibold text-white">Infraestructura del Sistema</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs mt-4">
          <div className="glass rounded-xl p-4 border border-white/5 flex items-center gap-3">
            <Server className="text-purple-400 flex-shrink-0" size={18} />
            <div>
              <p className="text-muted-foreground">API Server</p>
              <p className="font-semibold text-white font-mono mt-0.5">NestJS (Port 3001)</p>
            </div>
          </div>

          <div className="glass rounded-xl p-4 border border-white/5 flex items-center gap-3">
            <Database className="text-blue-400 flex-shrink-0" size={18} />
            <div>
              <p className="text-muted-foreground">Database Engine</p>
              <p className="font-semibold text-white font-mono mt-0.5">PostgreSQL 16 + Prisma</p>
            </div>
          </div>

          <div className="glass rounded-xl p-4 border border-white/5 flex items-center gap-3">
            <Settings className="text-cyan-400 flex-shrink-0" size={18} />
            <div>
              <p className="text-muted-foreground">WebSocket Transport</p>
              <p className="font-semibold text-white font-mono mt-0.5">Socket.io (Websockets)</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
