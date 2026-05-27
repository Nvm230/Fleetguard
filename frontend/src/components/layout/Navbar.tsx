'use client';
import { motion } from 'framer-motion';
import { Bell, Search, Wifi, WifiOff } from 'lucide-react';
import { useTelemetryStore } from '@/store/telemetry.store';
import { useAuthStore } from '@/store/auth.store';
import { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export function Navbar() {
  const router = useRouter();
  const [globalSearch, setGlobalSearch] = useState('');
  const { recentAlerts } = useTelemetryStore();
  const { user } = useAuthStore();
  const [connected, setConnected] = useState(false);
  const [showAlerts, setShowAlerts] = useState(false);
  const activeAlerts = recentAlerts.filter(a => a.status === 'ACTIVE').slice(0, 5);

  useEffect(() => {
    setConnected(true);
  }, []);

  return (
    <header className="h-16 bg-[#0a0f1e]/80 backdrop-blur-md border-b border-white/5 flex items-center px-6 gap-4 relative z-40">
      {/* Search */}
      <form onSubmit={(e) => {
        e.preventDefault();
        if (globalSearch.trim()) {
          router.push(`/vehicles?search=${encodeURIComponent(globalSearch.trim())}`);
        }
      }} className="flex-1 max-w-md">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Buscar unidades (e.g. CAM-001)..."
            className="w-full pl-9 pr-4 py-2 text-sm bg-white/5 border border-white/5 rounded-lg text-white placeholder:text-muted-foreground focus:outline-none focus:border-blue-500/50 transition-all"
          />
        </div>
      </form>

      <div className="flex items-center gap-4 ml-auto">
        {/* Connection status */}
        <motion.div
          animate={{ opacity: [1, 0.5, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className={`flex items-center gap-1.5 text-xs ${connected ? 'text-emerald-400' : 'text-red-400'}`}
        >
          {connected ? <Wifi size={13} /> : <WifiOff size={13} />}
          <span>{connected ? 'EN LÍNEA' : 'OFFLINE'}</span>
        </motion.div>

        {/* Alerts bell */}
        <div className="relative">
          <button
            onClick={() => setShowAlerts(!showAlerts)}
            className="relative w-9 h-9 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center text-muted-foreground hover:text-white hover:bg-white/10 transition-all"
          >
            <Bell size={16} />
            {activeAlerts.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[9px] text-white flex items-center justify-center font-bold">
                {activeAlerts.length}
              </span>
            )}
          </button>
          {showAlerts && (
            <div className="absolute right-0 top-12 w-80 bg-[#0a0f1e]/98 backdrop-blur-md border border-white/10 rounded-xl p-3 z-50 shadow-2xl">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Alertas Recientes</p>
                <Link href="/alerts" onClick={() => setShowAlerts(false)} className="text-[10px] text-blue-400 hover:underline">
                  Ver todas
                </Link>
              </div>
              {activeAlerts.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-4">Sin alertas activas</p>
              ) : (
                activeAlerts.map(alert => (
                  <Link
                    key={alert.id}
                    href={`/vehicles/${alert.vehicleId}`}
                    onClick={() => setShowAlerts(false)}
                    className="flex items-start gap-2 py-2 border-b border-white/5 last:border-0 hover:bg-white/5 px-2 rounded-lg transition-colors cursor-pointer"
                  >
                    <div className={`w-2 h-2 rounded-full mt-1 flex-shrink-0 ${
                      alert.severity === 'CRITICAL' ? 'bg-red-500' :
                      alert.severity === 'HIGH' ? 'bg-orange-500' :
                      alert.severity === 'MEDIUM' ? 'bg-yellow-500' : 'bg-blue-500'
                    }`} />
                    <div>
                      <p className="text-xs text-white hover:text-blue-300 transition-colors">{alert.message}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true, locale: es })}
                      </p>
                    </div>
                  </Link>
                ))
              )}
            </div>
          )}
        </div>

        {/* User avatar */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-xs font-bold text-white">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <span className="text-sm text-muted-foreground hidden md:block">{user?.name}</span>
        </div>
      </div>
    </header>
  );
}
