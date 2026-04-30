import { useState, useEffect } from 'react';
import { Camera, Shield, Check, ArrowRight, ArrowLeft, PlayCircle } from 'lucide-react';
import { motion } from 'motion/react';

export default function ManualSetup({ onBack, onStarted }: { onBack: () => void, onStarted: () => void }) {
  const [step, setStep] = useState(1);
  const [cameras, setCameras] = useState<any[]>([]);
  const [selectedCameras, setSelectedCameras] = useState<string[]>([]);
  const [selectedClasses, setSelectedClasses] = useState<string[]>(['helmet', 'vest', 'shoes']);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/cameras')
      .then(res => res.json())
      .then(data => {
        setCameras(data);
        setLoading(false);
      });
  }, []);

  const toggleCamera = (id: string) => {
    setSelectedCameras(prev => 
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const toggleClass = (id: string) => {
    setSelectedClasses(prev => 
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const handleStart = async () => {
    await fetch('/api/monitoring/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cameras: selectedCameras,
        classes: selectedClasses,
        mode: 'manual'
      })
    });
    onStarted();
  };

  if (loading) return <div className="text-white">Loading configuration...</div>;

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="max-w-2xl mx-auto"
    >
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-gray-500 hover:text-white transition-colors mb-6 text-sm group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Cancel Setup
      </button>

      <div className="bg-[#0d121f] rounded-3xl border border-white/10 p-8 shadow-2xl relative overflow-hidden">
        {/* Step Indicator */}
        <div className="flex items-center gap-4 mb-10">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${step >= 1 ? 'bg-blue-600' : 'bg-gray-800 text-gray-500'}`}>1</div>
          <div className={`h-0.5 flex-1 rounded-full transition-colors ${step >= 2 ? 'bg-blue-600' : 'bg-gray-800'}`} />
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${step >= 2 ? 'bg-blue-600' : 'bg-gray-800 text-gray-500'}`}>2</div>
        </div>

        {step === 1 ? (
          <div className="space-y-6">
            <div>
              <h3 className="text-2xl font-bold mb-2">Select Cameras</h3>
              <p className="text-gray-500 text-sm">Choose which area streams to monitor for violations.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button 
                onClick={() => setSelectedCameras(cameras.map(c => c.cam_id))}
                className="col-span-full border border-white/5 bg-white/5 hover:bg-white/10 p-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-colors mb-2"
              >
                Select All Cameras
              </button>

              {cameras.map(cam => (
                <button
                  key={cam.cam_id}
                  onClick={() => toggleCamera(cam.cam_id)}
                  className={`flex items-center justify-between p-4 rounded-2xl border transition-all text-left group ${
                    selectedCameras.includes(cam.cam_id)
                      ? 'bg-blue-600/10 border-blue-600 text-white'
                      : 'bg-white/5 border-white/5 text-gray-500 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg transition-colors ${selectedCameras.includes(cam.cam_id) ? 'bg-blue-600/20 text-blue-500' : 'bg-white/5'}`}>
                      <Camera className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold leading-tight">{cam.location_name}</p>
                      <p className="text-[10px] uppercase font-mono opacity-60">{cam.cam_id}</p>
                    </div>
                  </div>
                  {selectedCameras.includes(cam.cam_id) && <Check className="w-4 h-4 text-blue-500" />}
                </button>
              ))}
            </div>

            <button
              disabled={selectedCameras.length === 0}
              onClick={() => setStep(2)}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:pointer-events-none text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2 group mt-8"
            >
              Configure PPE Classes
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        ) : (
          <div className="space-y-6 text-white">
            <div>
              <h3 className="text-2xl font-bold mb-2">PPE Compliance Definition</h3>
              <p className="text-gray-500 text-sm">Select the protective equipment mandatory for the selected zones.</p>
            </div>

            <div className="space-y-3">
              <button 
                onClick={() => setSelectedClasses(['helmet', 'vest', 'shoes', 'gloves'])}
                className="w-full border border-white/5 bg-white/5 hover:bg-white/10 p-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-colors mb-2"
              >
                All Safety Classes
              </button>

              {[
                { id: 'helmet', label: 'Safety Helmet', desc: 'Mandatory head protection' },
                { id: 'vest', label: 'Hi-Viz Vest', desc: 'High-visibility reflective wear' },
                { id: 'shoes', label: 'Safety Shoes', desc: 'Steel-toe or non-slip footwear' },
                { id: 'gloves', label: 'Work Gloves', desc: 'Hand protection for physical labor' }
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => toggleClass(item.id)}
                  className={`w-full flex items-start gap-4 p-5 rounded-2xl border transition-all text-left ${
                    selectedClasses.includes(item.id)
                      ? 'bg-blue-600/10 border-blue-600'
                      : 'bg-white/5 border-white/5 text-gray-500 hover:border-white/20'
                  }`}
                >
                  <div className={`p-3 rounded-xl transition-colors shrink-0 ${selectedClasses.includes(item.id) ? 'bg-blue-600/20 text-blue-500' : 'bg-white/5'}`}>
                    <Shield className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <p className={`font-bold transition-colors ${selectedClasses.includes(item.id) ? 'text-white' : 'text-gray-500'}`}>{item.label}</p>
                    <p className="text-xs text-gray-600 mt-0.5">{item.desc}</p>
                  </div>
                  {selectedClasses.includes(item.id) && <Check className="w-5 h-5 text-blue-500 self-center" />}
                </button>
              ))}
            </div>

            <div className="flex gap-4 mt-10">
              <button
                onClick={() => setStep(1)}
                className="flex-1 bg-white/5 hover:bg-white/10 text-white font-bold py-4 rounded-2xl transition-all border border-white/5"
              >
                Back
              </button>
              <button
                disabled={selectedClasses.length === 0}
                onClick={handleStart}
                className="flex-[2] bg-green-600 hover:bg-green-500 disabled:opacity-50 disabled:pointer-events-none text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-green-900/40 flex items-center justify-center gap-2"
              >
                <PlayCircle className="w-5 h-5" />
                Initialize Monitoring
              </button>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
