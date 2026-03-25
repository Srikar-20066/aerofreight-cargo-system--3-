import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Package, 
  MapPin, 
  Clock, 
  CheckCircle2, 
  Truck, 
  AlertCircle, 
  ArrowRight,
  ChevronRight,
  Info,
  DollarSign,
  Navigation
} from 'lucide-react';
import RouteMap from './RouteMap';

interface Checkpoint {
  id: string;
  location: string;
  status: 'Booked' | 'In Transit' | 'Delivered' | 'Delayed' | 'Cancelled';
  timestamp: string;
  description: string;
  isCompleted: boolean;
}

interface Shipment {
  awb: string;
  origin: string;
  destination: string;
  status: 'Booked' | 'In Transit' | 'Delivered' | 'Delayed' | 'Cancelled';
  distance: string;
  price: string;
  eta: string;
  weight: string;
  service: string;
  progress: number; // 0 to 100
  timeline: Checkpoint[];
}

const MOCK_SHIPMENTS: Record<string, Shipment> = {
  'AWB-2026-DEL-MUM-001': {
    awb: 'AWB-2026-DEL-MUM-001',
    origin: 'DEL',
    destination: 'BOM',
    status: 'In Transit',
    distance: '1,400 km',
    price: '₹2,600',
    eta: '6 hours',
    weight: '450 kg',
    service: 'Express Cargo',
    progress: 65,
    timeline: [
      { id: '1', location: 'Delhi (DEL)', status: 'Booked', timestamp: '2026-03-24 09:00 AM', description: 'Shipment booked and confirmed.', isCompleted: true },
      { id: '2', location: 'Delhi Hub', status: 'In Transit', timestamp: '2026-03-24 11:30 AM', description: 'Dispatched from Delhi origin hub.', isCompleted: true },
      { id: '3', location: 'Mumbai Hub', status: 'In Transit', timestamp: '2026-03-25 02:00 AM', description: 'Arrived at Mumbai transit facility.', isCompleted: true },
      { id: '4', location: 'Mumbai (BOM)', status: 'In Transit', timestamp: 'Ongoing', description: 'Out for final delivery.', isCompleted: false },
      { id: '5', location: 'Destination', status: 'Delivered', timestamp: 'Pending', description: 'Final delivery to consignee.', isCompleted: false },
    ]
  },
  'AWB-2026-HYD-DXB-002': {
    awb: 'AWB-2026-HYD-DXB-002',
    origin: 'HYD',
    destination: 'DXB',
    status: 'Booked',
    distance: '2,200 km',
    price: '₹4,500',
    eta: '2 days',
    weight: '120 kg',
    service: 'Premium Air',
    progress: 10,
    timeline: [
      { id: '1', location: 'Hyderabad (HYD)', status: 'Booked', timestamp: '2026-03-25 08:00 AM', description: 'Shipment received at origin.', isCompleted: true },
      { id: '2', location: 'Hyderabad Hub', status: 'Booked', timestamp: 'Pending', description: 'Processing at origin hub.', isCompleted: false },
      { id: '3', location: 'Dubai (DXB)', status: 'In Transit', timestamp: 'Pending', description: 'International transit.', isCompleted: false },
      { id: '4', location: 'Destination', status: 'Delivered', timestamp: 'Pending', description: 'Delivered to Dubai address.', isCompleted: false },
    ]
  }
};

const ShipmentTracking: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeShipment, setActiveShipment] = useState<Shipment | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState('');
  const [isSimulating, setIsSimulating] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  // Simulation effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isSimulating && activeShipment && activeShipment.progress < 100) {
      interval = setInterval(() => {
        setActiveShipment(prev => {
          if (!prev) return null;
          const nextProgress = Math.min(prev.progress + 0.5, 100);
          return { ...prev, progress: nextProgress };
        });
      }, 100);
    } else if (activeShipment?.progress === 100) {
      setIsSimulating(false);
    }
    return () => clearInterval(interval);
  }, [isSimulating, activeShipment?.progress]);

  const handleTrack = () => {
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    setError('');
    
    // Simulate API fetch
    setTimeout(() => {
      const shipment = MOCK_SHIPMENTS[searchQuery.toUpperCase()];
      if (shipment) {
        setActiveShipment(shipment);
      } else {
        setError('AWB Number not found. Please check and try again.');
        setActiveShipment(null);
      }
      setIsSearching(false);
    }, 800);
  };

  const handleCancelShipment = () => {
    if (!activeShipment) return;
    
    setIsCancelling(true);
    
    // Simulate backend validation and update
    setTimeout(() => {
      const cancellationCheckpoint: Checkpoint = {
        id: `cancel-${Date.now()}`,
        location: 'System',
        status: 'Cancelled',
        timestamp: new Date().toLocaleString(),
        description: 'Shipment cancelled by user request.',
        isCompleted: true
      };

      setActiveShipment(prev => {
        if (!prev) return null;
        return {
          ...prev,
          status: 'Cancelled',
          timeline: [...prev.timeline, cancellationCheckpoint]
        };
      });
      
      setIsCancelling(false);
      setIsCancelModalOpen(false);
      setIsSimulating(false);
    }, 1500);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Booked': return '#f59e0b';
      case 'In Transit': return '#3b82f6';
      case 'Delivered': return '#10b981';
      case 'Delayed': return '#ef4444';
      case 'Cancelled': return '#64748b';
      default: return '#94a3b8';
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#0d1117] p-6 rounded-2xl border border-white/5">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Navigation className="text-orange-500" size={24} />
            Shipment Tracking
          </h1>
          <p className="text-slate-400 text-sm mt-1">Real-time visibility into your global logistics</p>
        </div>
        
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input 
              type="text" 
              placeholder="Enter AWB Number..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleTrack()}
              className="bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white w-full md:w-64 focus:outline-none focus:border-orange-500/50 transition-all"
            />
          </div>
          <button 
            onClick={handleTrack}
            disabled={isSearching}
            className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2"
          >
            {isSearching ? 'TRACKING...' : 'TRACK'}
          </button>
        </div>
      </div>

      {error && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl text-red-400 text-sm flex items-center gap-3"
        >
          <AlertCircle size={18} />
          {error}
        </motion.div>
      )}

      <AnimatePresence mode="wait">
        {activeShipment ? (
          <motion.div 
            key={activeShipment.awb}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* Map Section - Main Highlight */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-[#0d1117] rounded-2xl border border-white/5 overflow-hidden relative" style={{ height: '500px' }}>
                <RouteMap 
                  activeShipment={{
                    awb: activeShipment.awb,
                    from: activeShipment.origin,
                    to: activeShipment.destination,
                    progress: activeShipment.progress,
                    status: activeShipment.status,
                    timeline: activeShipment.timeline
                  }} 
                />
                
                {/* Floating Map Overlay Info */}
                <div className="absolute top-4 left-4 z-[1000] bg-[#0d1117]/90 backdrop-blur-md border border-white/10 p-4 rounded-xl shadow-2xl min-w-[200px]">
                  <div className="flex justify-between items-start mb-2">
                    <div className="text-[10px] text-orange-500 font-bold tracking-widest uppercase">Live Tracking</div>
                    <button 
                      onClick={() => setIsSimulating(!isSimulating)}
                      className={`text-[9px] px-2 py-0.5 rounded border transition-all ${
                        isSimulating 
                          ? 'bg-orange-500/20 border-orange-500 text-orange-500' 
                          : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      {isSimulating ? 'SIMULATING...' : 'SIMULATE'}
                    </button>
                  </div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-white font-bold">{activeShipment.origin}</span>
                    <ArrowRight size={14} className="text-slate-500" />
                    <span className="text-white font-bold">{activeShipment.destination}</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Status</span>
                      <span style={{ color: getStatusColor(activeShipment.status) }} className="font-semibold">{activeShipment.status}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">ETA</span>
                      <span className="text-white font-semibold">{activeShipment.eta}</span>
                    </div>
                    <div className="w-full bg-white/5 h-1.5 rounded-full mt-2 overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${activeShipment.progress}%` }}
                        className="h-full bg-orange-500"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Status Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-[#0d1117] p-5 rounded-2xl border border-white/5">
                  <div className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Current Status</div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center bg-blue-500/10 text-blue-500">
                      <Truck size={20} />
                    </div>
                    <div>
                      <div className="text-white font-bold">{activeShipment.status}</div>
                      <div className="text-slate-500 text-xs">Updated 2h ago</div>
                    </div>
                  </div>
                </div>
                <div className="bg-[#0d1117] p-5 rounded-2xl border border-white/5">
                  <div className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Last Location</div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center bg-orange-500/10 text-orange-500">
                      <MapPin size={20} />
                    </div>
                    <div>
                      <div className="text-white font-bold">Mumbai Transit Hub</div>
                      <div className="text-slate-500 text-xs">Maharashtra, IN</div>
                    </div>
                  </div>
                </div>
                <div className="bg-[#0d1117] p-5 rounded-2xl border border-white/5">
                  <div className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Next Step</div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center bg-green-500/10 text-green-500">
                      <CheckCircle2 size={20} />
                    </div>
                    <div>
                      <div className="text-white font-bold">Final Delivery</div>
                      <div className="text-slate-500 text-xs">Expected by 8 PM</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Side Panel - Info & Timeline */}
            <div className="space-y-6">
              {/* Shipment Details Card */}
              <div className="bg-[#0d1117] p-6 rounded-2xl border border-white/5">
                <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                  <Info size={18} className="text-orange-500" />
                  Shipment Details
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-slate-400 text-sm">AWB Number</span>
                    <span className="text-white font-mono font-bold">{activeShipment.awb}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-slate-400 text-sm">Service Type</span>
                    <span className="text-white font-semibold">{activeShipment.service}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-slate-400 text-sm">Total Weight</span>
                    <span className="text-white font-semibold">{activeShipment.weight}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-slate-400 text-sm">Distance</span>
                    <span className="text-white font-semibold">{activeShipment.distance}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-slate-400 text-sm">Total Price</span>
                    <span className="text-orange-500 font-bold text-lg">{activeShipment.price}</span>
                  </div>
                </div>
              </div>

              {/* Manage Shipment Section */}
              <div className="bg-[#0d1117] p-6 rounded-2xl border border-white/5">
                <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                  <AlertCircle size={18} className="text-red-500" />
                  Manage Shipment
                </h3>
                <p className="text-xs text-slate-500 mb-4">
                  Cancellation is only permitted while the shipment is in 'Booked' status. Once in transit, please contact support for modifications.
                </p>
                
                {activeShipment.status === 'Booked' ? (
                  <button 
                    onClick={() => setIsCancelModalOpen(true)}
                    className="w-full py-3 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 transition-all font-bold text-sm flex items-center justify-center gap-2"
                  >
                    <AlertCircle size={16} />
                    CANCEL SHIPMENT
                  </button>
                ) : activeShipment.status === 'Cancelled' ? (
                  <div className="w-full py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 font-bold text-sm flex items-center justify-center gap-2">
                    <AlertCircle size={16} />
                    SHIPMENT CANCELLED
                  </div>
                ) : (
                  <div className="w-full py-3 rounded-xl bg-white/5 border border-white/10 text-slate-500 font-bold text-xs flex items-center justify-center gap-2 italic">
                    Cancellation unavailable for {activeShipment.status}
                  </div>
                )}
              </div>

              {/* Timeline Card */}
              <div className="bg-[#0d1117] p-6 rounded-2xl border border-white/5">
                <h3 className="text-white font-bold mb-6 flex items-center gap-2">
                  <Clock size={18} className="text-orange-500" />
                  Tracking History
                </h3>
                <div className="relative space-y-8 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-white/5">
                  {activeShipment.timeline.map((step, idx) => {
                    const isCurrent = !step.isCompleted && (idx === 0 || activeShipment.timeline[idx - 1].isCompleted);
                    
                    return (
                      <div key={step.id} className="relative pl-10">
                        <div 
                          className={`absolute left-0 top-1 w-6 h-6 rounded-full flex items-center justify-center z-10 transition-all duration-500 ${
                            step.isCompleted 
                              ? 'bg-green-500 text-white shadow-[0_0_10px_rgba(16,185,129,0.3)]' 
                              : isCurrent 
                                ? 'bg-orange-500 text-white shadow-[0_0_15px_rgba(245,158,11,0.5)]' 
                                : 'bg-[#1a1f26] text-slate-600 border border-white/10'
                          }`}
                        >
                          {step.isCompleted ? (
                            <CheckCircle2 size={14} />
                          ) : isCurrent ? (
                            <motion.div 
                              animate={{ scale: [1, 1.4, 1], opacity: [1, 0.6, 1] }}
                              transition={{ repeat: Infinity, duration: 2 }}
                              className="w-2 h-2 rounded-full bg-white" 
                            />
                          ) : (
                            <div className="w-1.5 h-1.5 rounded-full bg-current" />
                          )}
                        </div>
                        
                        {/* Connecting line highlight for completed steps */}
                        {idx < activeShipment.timeline.length - 1 && step.isCompleted && (
                          <div className="absolute left-[11px] top-7 w-[2px] h-8 bg-green-500/50 z-0" />
                        )}

                        <div className={`${isCurrent ? 'bg-white/5 p-3 -m-3 rounded-xl border border-white/5' : ''}`}>
                          <div className="flex items-center justify-between mb-1">
                            <span className={`font-bold text-sm ${step.isCompleted ? 'text-white' : isCurrent ? 'text-orange-500' : 'text-slate-500'}`}>
                              {step.location}
                              {isCurrent && <span className="ml-2 text-[8px] bg-orange-500 text-white px-1.5 py-0.5 rounded-full uppercase tracking-tighter">Current</span>}
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono">{step.timestamp}</span>
                          </div>
                          <p className={`text-xs leading-relaxed ${isCurrent ? 'text-slate-300' : 'text-slate-400'}`}>
                            {step.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20 bg-[#0d1117] rounded-3xl border border-white/5 border-dashed"
          >
            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
              <Package size={40} className="text-slate-600" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Ready to Track</h2>
            <p className="text-slate-500 max-w-sm text-center">
              Enter an AWB number above to see real-time movement and detailed shipment status.
            </p>
            <div className="mt-8 flex gap-4">
              <button 
                onClick={() => { setSearchQuery('AWB-2026-DEL-MUM-001'); handleTrack(); }}
                className="text-xs text-orange-500 hover:underline"
              >
                Try: AWB-2026-DEL-MUM-001
              </button>
              <button 
                onClick={() => { setSearchQuery('AWB-2026-HYD-DXB-002'); handleTrack(); }}
                className="text-xs text-orange-500 hover:underline"
              >
                Try: AWB-2026-HYD-DXB-002
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cancellation Confirmation Modal */}
      <AnimatePresence>
        {isCancelModalOpen && (
          <div className="fixed inset-0 z-[5000] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isCancelling && setIsCancelModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-[#0d1117] border border-white/10 p-8 rounded-3xl shadow-2xl max-w-md w-full"
            >
              <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-6 mx-auto text-red-500">
                <AlertCircle size={32} />
              </div>
              <h2 className="text-2xl font-bold text-white text-center mb-2">Cancel Shipment?</h2>
              <p className="text-slate-400 text-center mb-8">
                Are you sure you want to cancel shipment <span className="text-white font-mono font-bold">{activeShipment?.awb}</span>? 
                This action cannot be undone and will be recorded in the tracking history.
              </p>
              
              <div className="flex gap-4">
                <button 
                  disabled={isCancelling}
                  onClick={() => setIsCancelModalOpen(false)}
                  className="flex-1 py-3 rounded-xl bg-white/5 border border-white/10 text-white font-bold hover:bg-white/10 transition-all disabled:opacity-50"
                >
                  KEEP SHIPMENT
                </button>
                <button 
                  disabled={isCancelling}
                  onClick={handleCancelShipment}
                  className="flex-1 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isCancelling ? (
                    <>
                      <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                        className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                      />
                      CANCELLING...
                    </>
                  ) : (
                    'CONFIRM CANCEL'
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ShipmentTracking;
