import { useState, useEffect } from 'react';
import { Bell, AlertTriangle, CheckCircle, Clock, Camera, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function SupervisorDashboard({ user }: { user: any }) {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAlerts = async () => {
    try {
      const res = await fetch('/api/alerts');
      const data = await res.json();
      setAlerts(data);
    } catch (err) {
      console.error('Failed to poll supervisor alerts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleResolve = async (id: string) => {
    await fetch(`/api/alerts/${id}/action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'resolve' })
    });
    fetchAlerts();
  };

  if (loading && alerts.length === 0) return <div className="text-white">Loading Supervisor Feed...</div>;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 max-w-4xl mx-auto"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            Supervisor Terminal
            <span className="text-xs bg-orange-500/20 text-orange-500 border border-orange-500/20 px-2 py-0.5 rounded ml-2">
              High Priority Only
            </span>
          </h2>
          <p className="text-gray-500 text-sm">Escalated alerts pending on-site verification</p>
        </div>
        <div className="w-10 h-10 bg-orange-500/10 rounded-xl flex items-center justify-center border border-orange-500/20">
          <Bell className="w-5 h-5 text-orange-500" />
        </div>
      </div>

      <div className="space-y-4">
        <AnimatePresence initial={false}>
          {alerts.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-20 bg-[#0d121f] rounded-3xl border border-dashed border-white/5"
            >
              <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="text-lg font-bold text-white mb-1">Clear Horizon</h3>
              <p className="text-gray-500 text-sm">No escalated violations reported at this time.</p>
            </motion.div>
          ) : (
            alerts.map(alert => (
              <motion.div 
                key={alert.alert_id} 
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#0d121f] rounded-2xl border border-orange-500/30 overflow-hidden shadow-lg shadow-orange-950/20"
              >
                <div className="bg-orange-500/10 px-4 py-2 border-b border-orange-500/20 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-orange-500 text-xs font-bold uppercase tracking-wider">
                    <AlertTriangle className="w-3 h-3" />
                    Manager Not Responding • Auto-Escalated
                  </div>
                  <div className="text-[10px] text-orange-400 font-medium">
                    {new Date(alert.escalated_at || alert.created_at).toLocaleTimeString()}
                  </div>
                </div>

                <div className="p-6 flex flex-col md:flex-row gap-6">
                  {/* Snapshot Simulation */}
                  <div className="w-full md:w-64 aspect-video bg-black rounded-xl overflow-hidden relative border border-white/5">
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center opacity-40">
                      <Camera className="w-8 h-8 mb-2" />
                      <p className="text-[10px] font-mono leading-tight">{alert.snapshot_path || 'Evidence Pending'}</p>
                    </div>
                    {/* In a real app img src here */}
                    <div className="absolute top-2 left-2 bg-red-600 px-2 py-0.5 rounded text-[10px] font-bold">
                      VIOLATION
                    </div>
                  </div>

                  <div className="flex-1 space-y-4">
                    <div>
                      <h4 className="text-xl font-bold text-white mb-2 leading-tight">
                        {alert.violation_type.replace('_', ' ').toUpperCase()} Detected
                      </h4>
                      <div className="grid grid-cols-2 gap-y-2 text-sm text-gray-400">
                        <div className="flex items-center gap-2">
                          <Camera className="w-4 h-4 text-gray-600" />
                          <span className="font-medium text-gray-300">Camera:</span> {alert.camera_id}
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-gray-600" />
                          <span className="font-medium text-gray-300">Time:</span> {new Date(alert.created_at).toLocaleTimeString()}
                        </div>
                        <div className="flex items-center gap-2">
                          <Shield className="w-4 h-4 text-gray-600" />
                          <span className="font-medium text-gray-300">Track ID:</span> #{alert.track_id}
                        </div>
                        <div className="flex items-center gap-2 text-orange-400">
                          <Clock className="w-4 h-4" />
                          <span className="font-medium">Escalated:</span> {new Date(alert.escalated_at).getMinutes()}m ago
                        </div>
                      </div>
                    </div>

                    <button 
                      onClick={() => handleResolve(alert.alert_id)}
                      className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-green-900/20"
                    >
                      <CheckCircle className="w-5 h-5" />
                      Mark as Resolved on Site
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
