'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { FileSpreadsheet, Download, AlertTriangle, Wrench, Shield, Loader2, Calendar } from 'lucide-react';
import api from '@/services/api';
import toast from 'react-hot-toast';

export default function ReportsPage() {
  const [downloadingAlerts, setDownloadingAlerts] = useState(false);
  const [downloadingMaint, setDownloadingMaint] = useState(false);

  const handleDownload = async (type: 'alerts' | 'maintenance') => {
    const isAlerts = type === 'alerts';
    if (isAlerts) setDownloadingAlerts(true);
    else setDownloadingMaint(true);

    try {
      const response = await api.get(`/reports/${type}/excel`, {
        responseType: 'blob',
      });

      // Create a blob link to download the file
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      
      const fileName = isAlerts 
        ? `Reporte_Alertas_${new Date().toISOString().slice(0, 10)}.xlsx`
        : `Reporte_Mantenimiento_${new Date().toISOString().slice(0, 10)}.xlsx`;

      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      
      // Clean up
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success('Reporte descargado con éxito');
    } catch (error) {
      console.error('Error downloading report:', error);
      toast.error('No se pudo descargar el reporte. Verifique sus permisos.');
    } finally {
      if (isAlerts) setDownloadingAlerts(false);
      else setDownloadingMaint(false);
    }
  };

  const reports = [
    {
      title: 'Reporte de Alertas de Telemetría',
      description: 'Exporta el historial completo de alertas detectadas en la flota, incluyendo criticidad, vehículo, fecha y valores de sensor que causaron la transgresión de umbrales.',
      icon: AlertTriangle,
      color: 'text-red-400',
      borderColor: 'border-red-500/20',
      glowColor: 'glow-red',
      bgColor: 'from-red-500/10 to-red-600/5',
      downloading: downloadingAlerts,
      onClick: () => handleDownload('alerts'),
    },
    {
      title: 'Reporte de Mantenimiento de Flota',
      description: 'Descarga el registro completo de mantenimientos correctivos y preventivos. Detalla el sistema afectado, técnico responsable, fecha programada, costos e historial de observaciones.',
      icon: Wrench,
      color: 'text-orange-400',
      borderColor: 'border-orange-500/20',
      glowColor: 'glow-orange',
      bgColor: 'from-orange-500/10 to-orange-600/5',
      downloading: downloadingMaint,
      onClick: () => handleDownload('maintenance'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Centro de Reportes y Exportación</h1>
        <p className="text-muted-foreground text-sm">Descarga reportes analíticos de la flota en formato Microsoft Excel (XLSX) con estilos optimizados.</p>
      </div>

      {/* Info Alert */}
      <div className="glass rounded-xl p-4 border border-blue-500/20 bg-blue-500/5 flex items-start gap-3">
        <Shield className="text-blue-400 mt-0.5 flex-shrink-0" size={18} />
        <div>
          <p className="text-xs font-semibold text-white uppercase tracking-wider">Acceso Restringido</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Las exportaciones de datos están limitadas a usuarios con roles de <strong>ADMINISTRADOR</strong> o <strong>SUPERVISOR</strong>. Los registros incluyen firmas de auditoría de descarga.
          </p>
        </div>
      </div>

      {/* Report Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reports.map((report, idx) => {
          const Icon = report.icon;
          return (
            <motion.div
              key={report.title}
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
              whileHover={{ y: -4 }}
              className={`glass rounded-2xl p-6 border ${report.borderColor} bg-gradient-to-br ${report.bgColor} flex flex-col justify-between h-72`}
            >
              <div>
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl bg-white/5 ${report.glowColor}`}>
                    <Icon size={20} className={report.color} />
                  </div>
                  <h3 className="text-base font-bold text-white">{report.title}</h3>
                </div>
                <p className="text-sm text-muted-foreground mt-4 leading-relaxed">
                  {report.description}
                </p>
              </div>

              <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                <span className="text-[10px] text-muted-foreground uppercase tracking-widest flex items-center gap-1.5 font-mono">
                  <Calendar size={12} />
                  Formato: EXCEL (XLSX)
                </span>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={report.downloading}
                  onClick={report.onClick}
                  className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white font-medium text-xs flex items-center gap-2 hover:bg-white/10 hover:border-white/20 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {report.downloading ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <Download size={13} />
                  )}
                  {report.downloading ? 'Generando...' : 'Descargar'}
                </motion.button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Extra Cards - Placeholder for future PDF Reports */}
      <div className="glass rounded-2xl p-6 border border-white/5 opacity-60">
        <h3 className="text-sm font-semibold text-white mb-2">📊 Próximos Módulos Analíticos</h3>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Estamos preparando reportes ejecutivos en PDF automatizados con análisis predictivo de fallas de horómetro, consumo acumulado por camión, y dashboards ejecutivos imprimibles.
        </p>
      </div>
    </div>
  );
}
