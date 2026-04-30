import { useState, useEffect } from 'react';
import { Camera, Bell, Play, Square, AlertCircle, CheckCircle, Clock, Settings, AlertTriangle, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function ManagerDashboard({ user, onStartSetup }: { user: any, onStartSetup: () => void }) {
  const [stats, setStats] = useState<any>(null);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [cameras, setCameras] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Poll stats and alerts
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, alertsRes, camsRes] = await Promise.all([
          fetch('/api/stats'),
          fetch('/api/alerts'),
          fetch('/api/cameras')
        ]);
        setStats(await statsRes.json());
        setAlerts(await alertsRes.json());
        setCameras(await camsRes.json());
      } catch (err) {
        console.error('Failed to poll dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleStop = async () => {
    await fetch('/api/monitoring/stop', { method: 'POST' });
  };

  const handleStartAuto = async () => {
    const camIds = cameras.filter(c => c.active).map(c => c.cam_id);
    await fetch('/api/monitoring/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cameras: camIds, mode: 'auto' })
    });
  };

  const handleAlertAction = async (id: string, action: string) => {
    await fetch(`/api/alerts/${id}/action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action })
    });
  };

  if (loading && !stats) return <div className="text-white">Loading Dashboard...</div>;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Manager Terminal</h2>
          <div className="flex items-center gap-2 mt-1">
            <div className={`w-2 h-2 rounded-full ${stats?.monitoring_active ? 'bg-green-500 animate-pulse' : 'bg-gray-600'}`} />
            <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
              {stats?.monitoring_active ? 'System Active' : 'System Standby'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {!stats?.monitoring_active ? (
            <>
              <button 
                onClick={handleStartAuto}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 px-4 py-2.5 rounded-xl font-bold transition-all text-xs uppercase tracking-wider shadow-lg shadow-blue-900/20 active:scale-95"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Start Auto Mode
              </button>
              <button 
                onClick={onStartSetup}
                className="flex items-center gap-2 bg-white/5 hover:bg-white/10 px-4 py-2.5 rounded-xl font-bold transition-all text-xs uppercase tracking-wider border border-white/5 active:scale-95"
              >
                <Settings className="w-3.5 h-3.5" />
                Manual Setup
              </button>
            </>
          ) : (
            <button 
              onClick={handleStop}
              className="flex items-center gap-2 bg-red-600/20 hover:bg-red-600/30 text-red-500 border border-red-500/20 px-5 py-2.5 rounded-xl font-bold transition-all text-xs uppercase tracking-wider active:scale-95"
            >
              <Square className="w-3.5 h-3.5 fill-red-500" />
              Stop Monitoring
            </button>
          )}
        </div>
      </div>

      {/* Mode Banner */}
      {stats?.monitoring_active && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`px-4 py-2.5 rounded-xl border flex items-center justify-center gap-3 text-xs font-bold uppercase tracking-widest ${
            stats?.live_violations > 0 
            ? 'bg-red-500/10 border-red-500/20 text-red-500' 
            : 'bg-green-500/10 border-green-500/20 text-green-500'
          }`}
        >
          <Shield className="w-4 h-4" />
          {stats?.live_violations > 0 ? 'CRITICAL VIOLATIONS DETECTED — SYSTEM MONITORING' : 'AUTO MODE RUNNING — SYSTEM CONTROLLED'}
        </motion.div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Active Streams" value={stats?.active_cameras} max={stats?.total_cameras} icon={<Camera className="text-blue-500" />} color="blue" />
        <StatCard title="Live Violations" value={stats?.live_violations} icon={<AlertTriangle className="text-red-500" />} color="red" />
        <StatCard title="Pending Alerts" value={stats?.pending_alerts} icon={<Bell className="text-orange-500" />} color="orange" />
        <StatCard title="System Mode" value={stats?.monitoring_active ? 'Auto' : 'Off'} icon={<Settings className="text-gray-500" />} color="gray" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Camera Grid */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-widest ml-1 flex items-center gap-2">
            <Camera className="w-4 h-4" />
            Live Feeds
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {cameras.map(cam => (
              <div key={cam.cam_id} className="bg-[#0d121f] rounded-2xl border border-white/10 overflow-hidden relative group">
                <div className="aspect-video bg-black relative">
                  {stats?.monitoring_active && cam.active ? (
                    <img 
                      src={`/video_feed/${cam.cam_id}`} 
                      alt={cam.location_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-700">
                      <Camera className="w-8 h-8 mb-2 opacity-20" />
                      <p className="text-xs font-medium uppercase tracking-tighter">Stream Offline</p>
                    </div>
                  )}
                  <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border border-white/10">
                    {cam.cam_id}
                  </div>
                  {stats?.monitoring_active && cam.active && (
                    <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-red-600/80 backdrop-blur-md px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider animate-pulse">
                      <div className="w-1.5 h-1.5 bg-white rounded-full" />
                      Live
                    </div>
                  )}
                </div>
                <div className="p-3 border-t border-white/5 bg-[#121829]">
                  <p className="text-xs font-semibold text-white">{cam.location_name}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Alert Feed */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-widest ml-1 flex items-center gap-2">
            <Bell className="w-4 h-4" />
            Alert History
          </h3>
          <div className="space-y-3 max-h-[600px] overflow-auto pr-2 custom-scrollbar">
            <AnimatePresence initial={false}>
              {alerts.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-white/5 rounded-2xl">
                  <Bell className="w-8 h-8 text-gray-700 mx-auto mb-2" />
                  <p className="text-gray-600 text-xs">No alerts detected</p>
                </div>
              ) : (
                alerts.map(alert => (
                  <motion.div 
                    key={alert.alert_id} 
                    layout
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`bg-[#0d121f] border-l-4 rounded-r-xl p-4 border border-white/5 ${
                      alert.status === 'PENDING' ? 'border-l-red-500' :
                      alert.status === 'ESCALATED' ? 'border-l-orange-500' :
                      alert.status === 'ACKNOWLEDGED' ? 'border-l-blue-500' :
                      'border-l-green-500'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="bg-white/5 rounded-md px-2 py-0.5 text-[10px] text-gray-400 font-mono">
                        #{alert.track_id}
                      </div>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                         alert.status === 'PENDING' ? 'text-red-500 border-red-500/20 bg-red-500/10' :
                         alert.status === 'ESCALATED' ? 'text-orange-500 border-orange-500/20 bg-orange-500/10' :
                         'text-green-500 border-green-500/20 bg-green-500/10'
                      }`}>
                        {alert.status}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-white mb-1">
                      {alert.violation_type.replace('_', ' ').toUpperCase()}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
                      <Camera className="w-3 h-3" />
                      {alert.camera_id} • {new Date(alert.created_at).toLocaleTimeString()}
                    </div>

                    {alert.status === 'PENDING' || alert.status === 'ESCALATED' ? (
                      <div className="grid grid-cols-2 gap-2">
                        <button 
                          onClick={() => handleAlertAction(alert.alert_id, 'acknowledge')}
                          className="bg-blue-600/10 hover:bg-blue-600/20 text-blue-500 text-[10px] font-bold uppercase py-2 rounded-lg transition-colors border border-blue-500/20"
                        >
                          Acknowledge
                        </button>
                        <button 
                          onClick={() => handleAlertAction(alert.alert_id, 'dismiss')}
                          className="bg-white/5 hover:bg-white/10 text-gray-400 text-[10px] font-bold uppercase py-2 rounded-lg transition-colors border border-white/10"
                        >
                          Dismiss
                        </button>
                      </div>
                    ) : alert.status === 'ACKNOWLEDGED' ? (
                      <button 
                        onClick={() => handleAlertAction(alert.alert_id, 'resolve')}
                        className="w-full bg-green-600/10 hover:bg-green-600/20 text-green-500 text-[10px] font-bold uppercase py-2 rounded-lg transition-colors border border-green-500/20 flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle className="w-3 h-3" />
                        Mark Resolved
                      </button>
                    ) : null}
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function StatCard({ title, value, max, icon, color }: any) {
  const colors: any = {
    blue: 'border-blue-500/20 bg-blue-500/5',
    red: 'border-red-500/20 bg-red-500/5',
    orange: 'border-orange-500/20 bg-orange-500/5',
    gray: 'border-gray-500/20 bg-gray-500/5',
  };

  return (
    <div className={`p-4 rounded-2xl border ${colors[color]} relative overflow-hidden group`}>
      <div className="flex items-center justify-between mb-3 relative z-10">
        <span className="text-gray-500 text-xs font-bold uppercase tracking-wider">{title}</span>
        <div className="p-2 bg-white/5 rounded-lg">{icon}</div>
      </div>
      <div className="flex items-baseline gap-1 relative z-10">
        <span className="text-3xl font-bold">{value ?? 0}</span>
        {max && <span className="text-gray-500 text-sm">/ {max}</span>}
      </div>
      <div className={`absolute bottom-0 right-0 w-24 h-24 translate-x-8 translate-y-8 blur-3xl opacity-20 bg-${color}-500 group-hover:opacity-30 transition-opacity`} />
    </div>
  );
}

