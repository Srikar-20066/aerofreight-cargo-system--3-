import React, { useState, useEffect, useMemo, useCallback, useRef, lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, LineChart, Line, BarChart, Bar
} from 'recharts';
import { 
  Package, TrendingUp, Clock, AlertTriangle, Search, 
  Plus, Download, Eye, Edit, MoreVertical, CheckCircle, 
  Truck, Plane, MapPin, X, ChevronRight, ChevronLeft, 
  Menu, User, LogOut, Lock, Info, ArrowRight, Clipboard,
  BarChart3, Settings, Shield, Activity, LayoutGrid,
  ClipboardList, Users, Edit3, Tag, HelpCircle, Archive, Globe, Terminal
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- CONSTANTS & MOCK DATA ---

const COLORS = {
  bgPrimary: '#070c14',
  bgSecondary: '#0d1523',
  bgCard: '#0f1e30',
  bgCard2: '#111d2e',
  border: '#1e3a5f',
  amber: '#f59e0b',
  amberLight: '#fbbf24',
  blue: '#3b82f6',
  blueLight: '#60a5fa',
  green: '#22c55e',
  red: '#ef4444',
  orange: '#f97316',
  textPrimary: '#e2eaf5',
  textSecondary: '#8ba3be',
  textMuted: '#4a6880',
};

const ROUTES = [
  {id:'R01', origin:'DEL', destination:'BOM', label:'Delhi → Mumbai',        distance:1148, rate:12, express:1.4},
  {id:'R02', origin:'BOM', destination:'BLR', label:'Mumbai → Bengaluru',    distance:981,  rate:11, express:1.4},
  {id:'R03', origin:'DEL', destination:'BLR', label:'Delhi → Bengaluru',     distance:2150, rate:14, express:1.4},
  {id:'R04', origin:'DEL', destination:'HYD', label:'Delhi → Hyderabad',     distance:1568, rate:13, express:1.4},
  {id:'R05', origin:'BOM', destination:'CCU', label:'Mumbai → Kolkata',      distance:1660, rate:13, express:1.4},
  {id:'R06', origin:'DEL', destination:'CCU', label:'Delhi → Kolkata',       distance:1305, rate:12, express:1.4},
  {id:'R07', origin:'BLR', destination:'HYD', label:'Bengaluru → Hyderabad', distance:570,  rate:10, express:1.4},
  {id:'R08', origin:'MAA', destination:'BOM', label:'Chennai → Mumbai',      distance:1033, rate:11, express:1.4},
];

const CHECKPOINTS = [
  'Shipment Booked', 'Pickup Scheduled', 'Picked Up', 'At Origin Warehouse',
  'Departed Origin Airport', 'In Transit', 'Arrived Destination Airport',
  'At Destination Warehouse', 'Out for Delivery', 'Delivered'
];

const STAFF_USERS = [
  {id:'S-12', name:'Amit Sharma',  location:'IGI Cargo Terminal, Delhi',   role:'Warehouse Supervisor'},
  {id:'S-07', name:'Priya Nair',   location:'CSIA Cargo Terminal, Mumbai', role:'Cargo Scanner'},
  {id:'D-41', name:'Rahul Verma',  location:'Delhi North Zone',            role:'Pickup Driver'}
];

const EXCEPTIONS_FEED = [
  {id:1, awb:'AWB394857123', type:'Delayed Pickup',          msg:'Driver unreachable — rescheduling',        time:'14 min ago', severity:'warning'},
  {id:2, awb:'AWB485967234', type:'Customs Hold',            msg:'Documentation incomplete at CCU terminal', time:'1 hr ago',   severity:'danger'},
  {id:3, awb:'AWB576078345', type:'Weather Delay',           msg:'Fog alert — DEL departures delayed 3hrs',  time:'2 hr ago',   severity:'warning'},
  {id:4, awb:'AWB667189456', type:'Delivery Attempt Failed', msg:'Recipient unavailable — 2nd attempt tmrw', time:'3 hr ago',   severity:'danger'}
];

const INITIAL_SHIPMENTS = [
  {
    awb:'AWB182736450', sender:'Rajesh Kumar', senderEmail:'rajesh@example.com',
    senderPhone:'+91 98765 43210', senderCity:'Delhi',
    receiver:'Priya Singh', receiverCity:'Mumbai',
    routeId:'R01', weight:25, dims:{l:60,w:40,h:30},
    cargoType:'Electronics', specialHandling:['Fragile'],
    quote:3444, status:5, createdAt:'2025-03-20',
    pickupDate:'2025-03-21', estDelivery:'2025-03-25',
    checkpointLog:[
      {cp:'Shipment Booked',        time:'2025-03-20 09:00', agent:'System',       location:'Delhi HQ'},
      {cp:'Pickup Scheduled',       time:'2025-03-20 11:30', agent:'Ops Team',     location:'Delhi HQ'},
      {cp:'Picked Up',              time:'2025-03-21 08:15', agent:'Rahul Verma',  location:'Delhi Warehouse'},
      {cp:'At Origin Warehouse',    time:'2025-03-21 14:00', agent:'Amit Sharma',  location:'IGI Cargo Terminal'},
      {cp:'Departed Origin Airport',time:'2025-03-22 06:30', agent:'Amit Sharma',  location:'IGI Airport'},
      {cp:'In Transit',             time:'2025-03-22 08:00', agent:'System',       location:'Airborne'}
    ]
  },
  {
    awb:'AWB293847561', sender:'TechCorp Pvt Ltd', senderEmail:'logistics@techcorp.in',
    senderPhone:'+91 11 4567 8900', senderCity:'Delhi',
    receiver:'Infosys Ltd', receiverCity:'Bengaluru',
    routeId:'R03', weight:80, dims:{l:120,w:80,h:60},
    cargoType:'Electronics', specialHandling:['Fragile','Oversized'],
    quote:24080, status:2, createdAt:'2025-03-23',
    pickupDate:'2025-03-24', estDelivery:'2025-03-28',
    checkpointLog:[
      {cp:'Shipment Booked',  time:'2025-03-23 10:00', agent:'System',      location:'Delhi HQ'},
      {cp:'Pickup Scheduled', time:'2025-03-23 14:00', agent:'Ops Team',    location:'Delhi HQ'},
      {cp:'Picked Up',        time:'2025-03-24 09:00', agent:'Rahul Verma', location:'Connaught Place'}
    ]
  },
  {
    awb:'AWB374958672', sender:'AgroFresh Exports', senderEmail:'ops@agrofresh.com',
    senderPhone:'+91 22 6789 0123', senderCity:'Mumbai',
    receiver:'Metro Retail', receiverCity:'Kolkata',
    routeId:'R05', weight:200, dims:{l:180,w:120,h:100},
    cargoType:'Perishables', specialHandling:['Temperature Control'],
    quote:43160, status:9, createdAt:'2025-03-15',
    pickupDate:'2025-03-16', estDelivery:'2025-03-22',
    checkpointLog: CHECKPOINTS.map((cp, i) => ({
      cp, 
      time: `2025-03-${15 + i} 10:00`, 
      agent: i % 2 === 0 ? 'Priya Nair' : 'Amit Sharma',
      location: i < 5 ? 'Mumbai Terminal' : 'Kolkata Terminal'
    }))
  }
];

// --- UTILS ---

const calculateQuote = (weight: number, dims: {l:number, w:number, h:number}, routeId: string, isExpress: boolean) => {
  const route = ROUTES.find(r => r.id === routeId) || ROUTES[0];
  const volumetricWeight = (dims.l * dims.w * dims.h) / 5000;
  const chargeableWeight = Math.max(weight, volumetricWeight);
  const basePrice = chargeableWeight * route.rate * (route.distance / 100);
  const expressPrice = isExpress ? basePrice * route.express : basePrice;
  const gst = expressPrice * 0.18;
  return {
    volumetricWeight,
    chargeableWeight,
    basePrice: expressPrice,
    gst,
    total: expressPrice + gst,
    distance: route.distance,
    rate: route.rate
  };
};

const generateAWB = () => `AWB${Math.floor(100000000 + Math.random() * 900000000)}`;

// --- COMPONENTS ---

const Badge = ({ children, type }: { children: React.ReactNode, type: string }) => {
  const styles: Record<string, any> = {
    delivered: { bg: '#052e16', color: '#22c55e', border: '#166534' },
    transit: { bg: '#1e3a5f', color: '#60a5fa', border: '#3b82f6' },
    pickup: { bg: '#2d1b00', color: '#f97316', border: '#c2410c' },
    booked: { bg: '#1a1a3e', color: '#a78bfa', border: '#7c3aed' },
    exception: { bg: '#2d0000', color: '#ef4444', border: '#991b1b' },
  };
  const s = styles[type] || styles.booked;
  return (
    <span style={{
      fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '20px',
      textTransform: 'uppercase', backgroundColor: s.bg, color: s.color, border: `1px solid ${s.border}`
    }}>
      {children}
    </span>
  );
};

const Card = ({ children, style = {}, ...props }: { children: React.ReactNode, style?: any, [key: string]: any }) => (
  <div {...props} style={{
    backgroundColor: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: '12px',
    padding: '24px', ...style
  }}>
    {children}
  </div>
);

const Input = ({ label, ...props }: { label?: string, [key: string]: any }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
    {label && <label style={{ fontSize: '11px', color: COLORS.textSecondary, fontWeight: 600, letterSpacing: '0.8px' }}>{label}</label>}
    <input {...props} style={{
      backgroundColor: COLORS.bgCard2, border: `1px solid ${COLORS.border}`, borderRadius: '8px',
      padding: '10px 14px', color: COLORS.textPrimary, outline: 'none', ...props.style
    }} />
  </div>
);

const Button = ({ children, variant = 'primary', ...props }: { children: React.ReactNode, variant?: 'primary' | 'secondary' | 'ghost', [key: string]: any }) => {
  const variants = {
    primary: { bg: COLORS.amber, color: COLORS.bgPrimary, border: 'none' },
    secondary: { bg: 'transparent', color: COLORS.blueLight, border: `1px solid ${COLORS.blue}` },
    ghost: { bg: 'transparent', color: COLORS.textSecondary, border: `1px solid ${COLORS.border}` },
  };
  const v = variants[variant];
  return (
    <button {...props} style={{
      backgroundColor: v.bg, color: v.color, border: v.border, borderRadius: '8px',
      padding: '11px 24px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
      transition: 'all 200ms', ...props.style
    }}>
      {children}
    </button>
  );
};

const LanguageSwitcher = () => {
  const { i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const languages = [
    { code: 'en', label: 'English', flag: '🇺🇸' },
    { code: 'hi', label: 'Hindi', flag: '🇮🇳' },
    { code: 'te', label: 'Telugu', flag: '🇮🇳' }
  ];

  return (
    <div style={{ position: 'relative' }} ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        style={{ 
          backgroundColor: COLORS.bgCard2, border: `1px solid ${COLORS.border}`, borderRadius: '8px', 
          padding: '6px 12px', color: COLORS.textPrimary, fontSize: '12px', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: '8px', outline: 'none'
        }}
      >
        <span>{languages.find(l => l.code === i18n.language)?.flag}</span>
        <span style={{ fontWeight: 600 }}>{languages.find(l => l.code === i18n.language)?.label}</span>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            style={{ 
              position: 'absolute', top: '40px', right: 0, width: '120px', 
              backgroundColor: COLORS.bgCard, border: `1px solid ${COLORS.border}`, 
              borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)', overflow: 'hidden', zIndex: 200
            }}
          >
            {languages.map(lang => (
              <div 
                key={lang.code} 
                onClick={() => { i18n.changeLanguage(lang.code); setIsOpen(false); }}
                style={{ 
                  padding: '10px 12px', fontSize: '13px', cursor: 'pointer',
                  backgroundColor: i18n.language === lang.code ? 'rgba(245,158,11,0.1)' : 'transparent',
                  color: i18n.language === lang.code ? COLORS.amber : COLORS.textSecondary,
                  display: 'flex', alignItems: 'center', gap: '8px'
                }}
              >
                <span>{lang.flag}</span> {lang.label}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- SCREENS ---

const Dashboard = ({ shipments }: { shipments: any[] }) => {
  const { t } = useTranslation();
  const [counts, setCounts] = useState({ total: 0, revenue: 0, onTime: 0, exceptions: 0 });
  const [logs, setLogs] = useState<any[]>([]);
  const [networkLoad, setNetworkLoad] = useState(72);

  const revenueData = [
    { name: 'Mon', revenue: 45000 },
    { name: 'Tue', revenue: 52000 },
    { name: 'Wed', revenue: 48000 },
    { name: 'Thu', revenue: 61000 },
    { name: 'Fri', revenue: 55000 },
    { name: 'Sat', revenue: 67000 },
    { name: 'Sun', revenue: 72000 },
  ];

  const trafficData = [
    { time: '00:00', load: 45 },
    { time: '04:00', load: 30 },
    { time: '08:00', load: 65 },
    { time: '12:00', load: 85 },
    { time: '16:00', load: 75 },
    { time: '20:00', load: 55 },
  ];

  useEffect(() => {
    const target = { total: 247, revenue: 184320, onTime: 94.2, exceptions: 3 };
    const duration = 1000;
    const start = Date.now();
    const timer = setInterval(() => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      setCounts({
        total: Math.floor(progress * target.total),
        revenue: Math.floor(progress * target.revenue),
        onTime: Number((progress * target.onTime).toFixed(1)),
        exceptions: Math.floor(progress * target.exceptions),
      });
      if (progress === 1) clearInterval(timer);
    }, 16);

    const liveTimer = setInterval(() => {
      setCounts(prev => ({
        ...prev,
        revenue: prev.revenue + Math.floor(Math.random() * 500),
        total: Math.random() > 0.9 ? prev.total + 1 : prev.total
      }));
      setNetworkLoad(prev => Math.min(Math.max(prev + (Math.random() * 10 - 5), 60), 95));
    }, 5000);

    // Simulate live logs
    const logInterval = setInterval(() => {
      const actions = [
        'Route Optimized: DEL-MUM',
        'Shipment AWB9283 arrived at BOM',
        'Weather Alert: CCU Sector',
        'New Booking: HYD → DXB',
        'System Scan Complete',
        'Agent Login: Priya Nair',
        'Load Balancing Active: DXB Hub'
      ];
      const newLog = {
        id: Date.now(),
        text: actions[Math.floor(Math.random() * actions.length)],
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        type: Math.random() > 0.8 ? 'warning' : 'info'
      };
      setLogs(prev => [newLog, ...prev].slice(0, 8));
    }, 3000);

    return () => { 
      clearInterval(timer); 
      clearInterval(liveTimer); 
      clearInterval(logInterval);
    };
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Header with System Status */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: 800, color: 'white', margin: 0, letterSpacing: '-0.02em' }}>
            Operations Command Center
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <motion.div 
                animate={{ scale: [1, 1.2, 1], opacity: [1, 0.7, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
                style={{ width: '6px', height: '6px', background: '#10b981', borderRadius: '50%', boxShadow: '0 0 8px #10b981' }}
              ></motion.div>
              <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', fontWeight: 600, textTransform: 'uppercase' }}>System Live</span>
            </div>
            <div style={{ width: '1px', height: '12px', background: 'rgba(255,255,255,0.1)' }}></div>
            <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>UTC: {new Date().toISOString().split('T')[1].split('.')[0]}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <Button variant="ghost" style={{ padding: '8px 16px', fontSize: '12px' }}>
            <Download size={16} /> Export Data
          </Button>
          <Button style={{ padding: '8px 16px', fontSize: '12px' }}>
            <Plus size={16} /> New Shipment
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px' }}>
        {[
          { label: 'Total Shipments', value: counts.total, icon: Package, color: '#3b82f6', trend: '+12%' },
          { label: 'Revenue (INR)', value: `₹${counts.revenue.toLocaleString()}`, icon: TrendingUp, color: '#10b981', trend: '+8.4%' },
          { label: 'On-Time Rate', value: `${counts.onTime}%`, icon: Clock, color: '#f59e0b', trend: '+2.1%' },
          { label: 'Active Exceptions', value: counts.exceptions, icon: AlertTriangle, color: '#ef4444', trend: '-1' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            style={{
              backgroundColor: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.05)',
              borderRadius: '20px',
              padding: '24px',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
            }}
          >
            <div style={{
              position: 'absolute',
              top: 0,
              right: 0,
              width: '100px',
              height: '100px',
              background: `radial-gradient(circle at top right, ${stat.color}15, transparent 70%)`,
              pointerEvents: 'none'
            }} />
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                backgroundColor: `${stat.color}15`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: stat.color,
                boxShadow: `0 0 15px ${stat.color}20`
              }}>
                <stat.icon size={22} />
              </div>
              <div style={{ 
                fontSize: '11px', 
                fontWeight: 700, 
                color: stat.trend.startsWith('+') ? '#10b981' : '#ef4444',
                backgroundColor: stat.trend.startsWith('+') ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                padding: '4px 8px',
                borderRadius: '6px'
              }}>
                {stat.trend}
              </div>
            </div>
            
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
              {stat.label}
            </div>
            <div style={{ fontSize: '28px', fontWeight: 800, color: 'white', fontFamily: 'Barlow Condensed', letterSpacing: '1px' }}>
              {stat.value}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '32px' }}>
        {/* Network Map Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            style={{
              backgroundColor: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.05)',
              borderRadius: '24px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              height: '500px',
              position: 'relative'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'white', margin: 0 }}>Global Network Live</h3>
                <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', margin: '4px 0 0' }}>Real-time cargo movement across 48 global hubs</p>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <div style={{ background: 'rgba(255,255,255,0.05)', padding: '4px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '6px', height: '6px', background: '#3b82f6', borderRadius: '50%' }}></div>
                  <span style={{ fontSize: '10px', color: 'white', fontWeight: 600 }}>18 Active Nodes</span>
                </div>
                <button 
                  onClick={() => window.dispatchEvent(new CustomEvent('change-screen', { detail: 'routemap' }))}
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '10px',
                    padding: '8px 16px',
                    color: 'white',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Expand Map
                </button>
              </div>
            </div>
            
            <div style={{ flex: 1, borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)', position: 'relative' }}>
              <Suspense fallback={<div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f59e0b' }}>Loading Map...</div>}>
                <RouteMap />
              </Suspense>
            </div>
          </motion.div>

          {/* Revenue Performance Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            style={{
              backgroundColor: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.05)',
              borderRadius: '24px',
              padding: '24px',
              height: '300px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'white', margin: 0 }}>Revenue Performance</h3>
              <div style={{ display: 'flex', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: '8px', height: '8px', background: '#f59e0b', borderRadius: '2px' }}></div>
                  <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>Daily Revenue</span>
                </div>
              </div>
            </div>
            <div style={{ width: '100%', height: '200px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value/1000}k`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0d1523', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }}
                    itemStyle={{ color: '#f59e0b' }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#f59e0b" fillOpacity={1} fill="url(#colorRev)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        {/* Sidebar Data Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {/* Live System Logs */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            style={{
              backgroundColor: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.05)',
              borderRadius: '24px',
              padding: '24px',
              height: '380px',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'white', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Terminal size={18} color="#f59e0b" />
              Live System Logs
            </h3>
            <div style={{ flex: 1, overflowY: 'hidden', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <AnimatePresence initial={false}>
                {logs.map((log) => (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    style={{ 
                      fontSize: '11px', 
                      fontFamily: 'JetBrains Mono, monospace',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      backgroundColor: log.type === 'warning' ? 'rgba(239,68,68,0.05)' : 'rgba(255,255,255,0.02)',
                      borderLeft: `2px solid ${log.type === 'warning' ? '#ef4444' : '#3b82f6'}`,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <span style={{ color: log.type === 'warning' ? '#ef4444' : 'rgba(255,255,255,0.7)' }}>{log.text}</span>
                    <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '9px' }}>{log.time}</span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Network Load Visualization */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
            style={{
              backgroundColor: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.05)',
              borderRadius: '24px',
              padding: '24px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'white', margin: 0 }}>Traffic Load</h3>
              <span style={{ fontSize: '14px', fontWeight: 800, color: networkLoad > 85 ? '#ef4444' : '#10b981' }}>{networkLoad.toFixed(1)}%</span>
            </div>
            <div style={{ height: '100px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trafficData}>
                  <Bar dataKey="load" fill={networkLoad > 85 ? '#ef4444' : '#3b82f6'} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden', marginBottom: '12px', marginTop: '12px' }}>
              <motion.div 
                animate={{ width: `${networkLoad}%` }}
                style={{ 
                  height: '100%', 
                  background: networkLoad > 85 ? 'linear-gradient(90deg, #ef4444, #b91c1c)' : 'linear-gradient(90deg, #3b82f6, #10b981)',
                  boxShadow: `0 0 15px ${networkLoad > 85 ? '#ef4444' : '#3b82f6'}50`
                }} 
              />
            </div>
          </motion.div>

          {/* Active Shipments */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.65 }}
            style={{
              backgroundColor: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.05)',
              borderRadius: '24px',
              padding: '24px'
            }}
          >
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'white', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Activity size={18} color="#3b82f6" />
              Active Shipments
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {shipments.slice(0, 3).map((s, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Package size={14} color="rgba(255,255,255,0.4)" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: 'white' }}>{s.awb}</div>
                    <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>{s.senderCity} → {s.receiverCity}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '10px', fontWeight: 700, color: '#f59e0b' }}>{CHECKPOINTS[s.status]}</div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* System Optimization */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.7 }}
            style={{
              backgroundColor: 'rgba(245,158,11,0.05)',
              border: '1px solid rgba(245,158,11,0.1)',
              borderRadius: '24px',
              padding: '24px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{ width: '4px', height: '24px', backgroundColor: '#f59e0b', borderRadius: '4px' }} />
              <div>
                <div style={{ fontSize: '14px', fontWeight: 800, color: 'white' }}>AI Optimization</div>
                <div style={{ fontSize: '11px', color: 'rgba(245,158,11,0.6)' }}>Active Route Efficiency</div>
              </div>
            </div>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', lineHeight: 1.6 }}>
              Current network efficiency is at 98.4%. Recommended route adjustment for DEL-MUM sector to avoid weather delay.
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

const BookingForm = ({ onComplete }: { onComplete: (awb: string) => void }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    senderName: 'Rajesh Kumar', senderPhone: '+91 98765 43210', senderEmail: 'rajesh@example.com', senderCity: 'Delhi',
    receiverName: '', receiverPhone: '', receiverEmail: '', receiverCity: '',
    weight: 25, l: 60, w: 40, h: 30, cargoType: 'Electronics', routeId: 'R01', isExpress: false
  });

  const quote = useMemo(() => calculateQuote(formData.weight, { l: formData.l, w: formData.w, h: formData.h }, formData.routeId, formData.isExpress), [formData]);

  const next = () => setStep(s => s + 1);
  const back = () => setStep(s => s - 1);

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '32px' }}>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '40px', position: 'relative' }}>
        {[1, 2, 3].map(s => (
          <div key={s} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', zIndex: 1 }}>
            <div style={{ 
              width: '32px', height: '32px', borderRadius: '50%', backgroundColor: step >= s ? COLORS.amber : COLORS.bgCard2,
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: step >= s ? COLORS.bgPrimary : COLORS.textMuted,
              fontWeight: 800, border: `2px solid ${step >= s ? COLORS.amber : COLORS.border}`
            }}>
              {step > s ? <CheckCircle size={18} /> : s}
            </div>
            <span style={{ fontSize: '11px', fontWeight: 600, color: step >= s ? COLORS.amber : COLORS.textMuted }}>
              {s === 1 ? t('booking.step1') : s === 2 ? t('booking.step2') : t('booking.step3')}
            </span>
          </div>
        ))}
        <div style={{ position: 'absolute', top: '16px', left: '25%', right: '25%', height: '2px', backgroundColor: COLORS.border, zIndex: 0 }} />
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: step === 1 ? '0%' : step === 2 ? '50%' : '100%' }}
          style={{ position: 'absolute', top: '16px', left: '25%', height: '2px', backgroundColor: COLORS.amber, zIndex: 0 }} 
        />
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div key="s1" initial={{ x: 100, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -100, opacity: 0 }} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
            <Card style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h4 style={{ margin: 0, fontSize: '12px', color: COLORS.amber, borderLeft: `2px solid ${COLORS.amber}`, paddingLeft: '12px' }}>{t('booking.sender_details')}</h4>
              <Input label={t('booking.full_name')} defaultValue={formData.senderName} />
              <Input label={t('booking.phone_number')} defaultValue={formData.senderPhone} />
              <Input label={t('booking.email')} defaultValue={formData.senderEmail} />
              <Input label={t('booking.city')} defaultValue={formData.senderCity} />
            </Card>
            <Card style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h4 style={{ margin: 0, fontSize: '12px', color: COLORS.amber, borderLeft: `2px solid ${COLORS.amber}`, paddingLeft: '12px' }}>{t('booking.receiver_details')}</h4>
              <Input label={t('booking.full_name')} placeholder="Enter receiver name" onChange={(e: any) => setFormData({...formData, receiverName: e.target.value})} />
              <Input label={t('booking.phone_number')} placeholder="Enter phone number" />
              <Input label={t('booking.email')} placeholder="Enter email address" />
              <Input label={t('booking.city')} placeholder="Enter city" onChange={(e: any) => setFormData({...formData, receiverCity: e.target.value})} />
            </Card>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="s2" initial={{ x: 100, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -100, opacity: 0 }}>
            <Card style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                <Input label={t('booking.weight')} type="number" value={formData.weight} onChange={(e: any) => setFormData({...formData, weight: Number(e.target.value)})} />
                <Input label={t('booking.length')} type="number" value={formData.l} onChange={(e: any) => setFormData({...formData, l: Number(e.target.value)})} />
                <Input label={t('booking.width')} type="number" value={formData.w} onChange={(e: any) => setFormData({...formData, w: Number(e.target.value)})} />
                <Input label={t('booking.height')} type="number" value={formData.h} onChange={(e: any) => setFormData({...formData, h: Number(e.target.value)})} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '11px', color: COLORS.textSecondary, fontWeight: 600 }}>{t('booking.cargo_type')}</label>
                  <select value={formData.cargoType} onChange={(e) => setFormData({...formData, cargoType: e.target.value})} style={{
                    backgroundColor: COLORS.bgCard2, border: `1px solid ${COLORS.border}`, borderRadius: '8px', padding: '10px 14px', color: COLORS.textPrimary, outline: 'none'
                  }}>
                    <option>General</option><option>Electronics</option><option>Perishables</option><option>Hazardous</option>
                  </select>
                </div>
                <Input label={t('booking.pieces')} type="number" defaultValue={1} />
              </div>
              <div style={{ backgroundColor: 'rgba(59,130,246,0.05)', padding: '12px', borderRadius: '8px', border: `1px dashed ${COLORS.blue}` }}>
                <div style={{ fontSize: '12px', color: COLORS.blueLight, fontWeight: 600 }}>{t('booking.volumetric_weight')}: {quote.volumetricWeight.toFixed(2)} kg</div>
              </div>
            </Card>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div key="s3" initial={{ x: 100, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -100, opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <Card style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '11px', color: COLORS.textSecondary, fontWeight: 600 }}>{t('booking.select_route')}</label>
                  <select value={formData.routeId} onChange={(e) => setFormData({...formData, routeId: e.target.value})} style={{
                    backgroundColor: COLORS.bgCard2, border: `1px solid ${COLORS.border}`, borderRadius: '8px', padding: '10px 14px', color: COLORS.textPrimary, outline: 'none'
                  }}>
                    {ROUTES.map(r => <option key={r.id} value={r.id}>{r.label}</option>)}
                  </select>
                </div>
                <Input label={t('booking.pickup_date')} type="date" defaultValue="2025-03-25" />
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <Button variant={!formData.isExpress ? 'secondary' : 'ghost'} onClick={() => setFormData({...formData, isExpress: false})} style={{ flex: 1 }}>{t('booking.standard')}</Button>
                <Button variant={formData.isExpress ? 'secondary' : 'ghost'} onClick={() => setFormData({...formData, isExpress: true})} style={{ flex: 1 }}>{t('booking.express')}</Button>
              </div>
            </Card>
            <Card style={{ borderLeft: `4px solid ${COLORS.amber}`, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                <span>{t('booking.base_price')} ({quote.chargeableWeight.toFixed(2)} kg)</span>
                <span style={{ fontFamily: 'IBM Plex Mono' }}>₹{quote.basePrice.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                <span>{t('booking.gst')}</span>
                <span style={{ fontFamily: 'IBM Plex Mono' }}>₹{quote.gst.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '24px', fontWeight: 800, color: COLORS.amber, marginTop: '8px' }}>
                <span>{t('booking.total_payable')}</span>
                <span style={{ fontFamily: 'IBM Plex Mono' }}>₹{quote.total.toLocaleString()}</span>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px' }}>
        {step > 1 ? <Button variant="ghost" onClick={back}>{t('booking.back')}</Button> : <div />}
        {step < 3 ? (
          <Button onClick={next}>{t('booking.next')} <ChevronRight size={18} /></Button>
        ) : (
          <Button onClick={() => onComplete(generateAWB())}>{t('booking.confirm')} <ArrowRight size={18} /></Button>
        )}
      </div>
    </div>
  );
};

const Tracking = ({ initialAwb = '' }: { initialAwb?: string }) => {
  const { t } = useTranslation();
  const [awb, setAwb] = useState(initialAwb);
  const [shipment, setShipment] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const handleTrack = () => {
    if (!awb) return;
    setLoading(true);
    setTimeout(() => {
      const found = INITIAL_SHIPMENTS.find(s => s.awb === awb) || {
        ...INITIAL_SHIPMENTS[0], awb, status: 4
      };
      setShipment(found);
      setLoading(false);
    }, 1000);
  };

  const handleCancel = () => {
    setIsCancelling(true);
    setTimeout(() => {
      setShipment({ ...shipment, status: -1, isCancelled: true });
      setIsCancelling(false);
      setShowCancelConfirm(false);
    }, 1500);
  };

  useEffect(() => { if (initialAwb) handleTrack(); }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', animation: 'fadeInUp 400ms ease' }}>
      <AnimatePresence>
        {showCancelConfirm && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.8)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              style={{ backgroundColor: COLORS.bgSecondary, border: `1px solid ${COLORS.border}`, borderRadius: '16px', padding: '32px', maxWidth: '400px', width: '90%', textAlign: 'center' }}
            >
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'rgba(239, 68, 68, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', color: COLORS.red }}>
                <AlertTriangle size={32} />
              </div>
              <h3 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '12px', color: COLORS.textPrimary }}>Cancel Shipment?</h3>
              <p style={{ color: COLORS.textSecondary, fontSize: '14px', lineHeight: 1.6, marginBottom: '32px' }}>
                Are you sure you want to cancel shipment <span style={{ color: COLORS.amber, fontWeight: 700 }}>{shipment.awb}</span>? This action cannot be undone.
              </p>
              <div style={{ display: 'flex', gap: '12px' }}>
                <Button variant="ghost" onClick={() => setShowCancelConfirm(false)} style={{ flex: 1 }}>No, Keep it</Button>
                <Button onClick={handleCancel} style={{ flex: 1, backgroundColor: COLORS.red }} disabled={isCancelling}>
                  {isCancelling ? 'Cancelling...' : 'Yes, Cancel'}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div style={{ display: 'flex', gap: '12px', maxWidth: '800px', margin: '0 auto', width: '100%' }}>
        <Input 
          placeholder={t('tracking.placeholder')} 
          value={awb} 
          onChange={(e: any) => setAwb(e.target.value)}
          style={{ height: '56px', fontSize: '18px', fontFamily: 'IBM Plex Mono' }}
        />
        <Button onClick={handleTrack} style={{ height: '56px', padding: '0 32px' }}>
          {loading ? t('tracking.tracking') : t('tracking.track_now')}
        </Button>
      </div>

      {shipment && !loading && (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <Card style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '12px', color: COLORS.textSecondary }}>{t('dashboard.awb_number')}</div>
                <div style={{ fontSize: '20px', fontWeight: 700, color: COLORS.amber, fontFamily: 'IBM Plex Mono' }}>{shipment.awb}</div>
              </div>
              <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                <div style={{ fontSize: '12px', color: COLORS.textSecondary }}>{t('tracking.status')}</div>
                <Badge type={shipment.isCancelled ? 'exception' : shipment.status === 9 ? 'delivered' : 'transit'}>
                  {shipment.isCancelled ? 'CANCELLED' : CHECKPOINTS[shipment.status]}
                </Badge>
                {!shipment.isCancelled && shipment.status < 2 && (
                  <button 
                    onClick={() => setShowCancelConfirm(true)}
                    style={{ 
                      background: 'none', border: 'none', color: COLORS.red, fontSize: '11px', fontWeight: 600, cursor: 'pointer', 
                      display: 'flex', alignItems: 'center', gap: '4px', padding: '4px 8px', borderRadius: '4px', transition: 'background 0.2s'
                    }}
                    onMouseEnter={(e: any) => e.target.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'}
                    onMouseLeave={(e: any) => e.target.style.backgroundColor = 'transparent'}
                  >
                    <X size={14} /> Cancel Shipment
                  </button>
                )}
              </div>
            </Card>

            <Card style={{ position: 'relative', paddingLeft: '60px' }}>
              <div style={{ position: 'absolute', left: '32px', top: '24px', bottom: '24px', width: '2px', backgroundColor: COLORS.border }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', opacity: shipment.isCancelled ? 0.5 : 1 }}>
                {shipment.isCancelled ? (
                  <div style={{ textAlign: 'center', padding: '40px 0' }}>
                    <div style={{ color: COLORS.red, marginBottom: '12px' }}><X size={48} /></div>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: COLORS.textPrimary }}>Shipment Cancelled</div>
                    <div style={{ fontSize: '14px', color: COLORS.textSecondary }}>This cargo shipment has been cancelled and is no longer being tracked.</div>
                  </div>
                ) : CHECKPOINTS.map((cp, i) => {
                  const isCompleted = i <= shipment.status;
                  const isCurrent = i === shipment.status;
                  return (
                    <div key={cp} style={{ position: 'relative', opacity: isCompleted ? 1 : 0.4 }}>
                      <div style={{ 
                        position: 'absolute', left: '-36px', top: '4px', width: isCurrent ? '16px' : '12px', height: isCurrent ? '16px' : '12px', 
                        borderRadius: '50%', backgroundColor: isCurrent ? COLORS.amber : isCompleted ? COLORS.green : COLORS.textMuted,
                        border: `4px solid ${COLORS.bgCard}`, zIndex: 1
                      }}>
                        {isCurrent && <motion.div animate={{ scale: [1, 1.5, 1], opacity: [1, 0, 1] }} transition={{ repeat: Infinity, duration: 1.5 }} style={{ position: 'absolute', inset: -8, border: `2px solid ${COLORS.amber}`, borderRadius: '50%' }} />}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <div style={{ fontWeight: 700, color: isCurrent ? COLORS.amber : COLORS.textPrimary, fontSize: '15px' }}>
                          {cp} {isCurrent && <span style={{ fontSize: '10px', backgroundColor: COLORS.amber, color: COLORS.bgPrimary, padding: '2px 6px', borderRadius: '4px', marginLeft: '8px' }}>LIVE</span>}
                        </div>
                        {isCompleted && (
                          <div style={{ fontSize: '12px', color: COLORS.textSecondary }}>
                            {shipment.checkpointLog?.[i]?.time || '2025-03-24 14:30'} · {shipment.checkpointLog?.[i]?.location || 'Terminal'}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <Card style={{ borderLeft: `4px solid ${COLORS.green}` }}>
              <div style={{ fontSize: '12px', color: COLORS.textSecondary, marginBottom: '8px' }}>{t('tracking.estimated_delivery')}</div>
              <div style={{ fontSize: '24px', fontWeight: 800, fontFamily: 'Barlow Condensed' }}>{shipment.status === 9 ? 'DELIVERED' : '25 MARCH 2025'}</div>
              <div style={{ fontSize: '12px', color: COLORS.textSecondary, marginTop: '12px' }}>{t('tracking.progress')}: {shipment.status + 1} of 10 stages</div>
              <div style={{ height: '6px', backgroundColor: COLORS.bgCard2, borderRadius: '3px', marginTop: '8px', overflow: 'hidden' }}>
                <motion.div initial={{ width: 0 }} animate={{ width: `${((shipment.status + 1) / 10) * 100}%` }} style={{ height: '100%', backgroundColor: COLORS.amber }} />
              </div>
            </Card>
            <Card style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h4 style={{ margin: 0, fontSize: '12px', color: COLORS.textSecondary }}>{t('tracking.get_updates')}</h4>
              <Input placeholder="Enter email for alerts" />
              <Button variant="secondary" style={{ width: '100%' }}>{t('tracking.subscribe')}</Button>
              <Button onClick={() => setShowDetails(true)} style={{ width: '100%', backgroundColor: 'rgba(245,158,11,0.1)', color: COLORS.amber, border: `1px solid ${COLORS.amber}` }}>
                {t('tracking.view_details')}
              </Button>
            </Card>
          </div>
          <AnimatePresence>
            {showDetails && <ShipmentDetailsModal shipment={shipment} onClose={() => setShowDetails(false)} />}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

const StaffPortal = () => {
  const { t } = useTranslation();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [awb, setAwb] = useState('');
  const [shipment, setShipment] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = () => {
    setLoading(true);
    setTimeout(() => { setIsLoggedIn(true); setLoading(false); }, 1000);
  };

  const handleLookup = () => {
    if (!awb) return;
    setLoading(true);
    setTimeout(() => {
      setShipment(INITIAL_SHIPMENTS.find(s => s.awb === awb) || INITIAL_SHIPMENTS[0]);
      setLoading(false);
    }, 800);
  };

  if (!isLoggedIn) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <Card style={{ width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ textAlign: 'center' }}>
            <Lock size={40} color={COLORS.amber} style={{ marginBottom: '16px' }} />
            <h2 style={{ margin: 0, fontFamily: 'Barlow Condensed' }}>{t('staff.title')}</h2>
            <p style={{ fontSize: '14px', color: COLORS.textSecondary }}>{t('staff.warehouse_access')}</p>
          </div>
          <Input label={t('staff.employee_id')} defaultValue="S-12" />
          <Input label={t('staff.password')} type="password" defaultValue="password123" />
          <Button onClick={handleLogin} style={{ width: '100%' }}>{loading ? t('staff.authenticating') : t('staff.login')}</Button>
        </Card>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', animation: 'fadeInUp 400ms ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ margin: 0, fontFamily: 'Barlow Condensed' }}>{t('staff.title')}</h2>
          <Badge type="transit">IGI Cargo Terminal, Delhi</Badge>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '14px', fontWeight: 600 }}>Amit Sharma</span>
          <Button variant="ghost" onClick={() => setIsLoggedIn(false)} style={{ padding: '4px 12px', fontSize: '12px' }}>{t('staff.logout')}</Button>
        </div>
      </div>

      <Card style={{ display: 'flex', gap: '12px' }}>
        <Input 
          placeholder={t('staff.lookup_placeholder')} 
          value={awb} 
          onChange={(e: any) => setAwb(e.target.value)}
          style={{ height: '56px', fontSize: '20px', fontFamily: 'IBM Plex Mono', border: `2px solid ${COLORS.amber}` }}
        />
        <Button onClick={handleLookup} style={{ height: '56px', padding: '0 32px' }}>{t('staff.lookup')}</Button>
      </Card>

      {shipment && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          <Card style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h4 style={{ margin: 0, fontSize: '12px', color: COLORS.textSecondary }}>{t('staff.shipment_info')}</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '14px' }}>
              <div>{t('dashboard.awb_number')}: <span style={{ color: COLORS.amber, fontFamily: 'IBM Plex Mono' }}>{shipment.awb}</span></div>
              <div>Type: {shipment.cargoType}</div>
              <div>{t('dashboard.route')}: {shipment.senderCity} → {shipment.receiverCity}</div>
              <div>Weight: {shipment.weight} kg</div>
            </div>
            <div style={{ padding: '12px', backgroundColor: 'rgba(245,158,11,0.1)', borderRadius: '8px', border: `1px solid ${COLORS.amber}` }}>
              <div style={{ fontSize: '12px', color: COLORS.amber, fontWeight: 700 }}>{t('staff.current_status')}</div>
              <div style={{ fontSize: '18px', fontWeight: 700 }}>{CHECKPOINTS[shipment.status]}</div>
            </div>
          </Card>

          <Card style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h4 style={{ margin: 0, fontSize: '12px', color: COLORS.textSecondary }}>{t('staff.update_checkpoint')}</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '11px', color: COLORS.textSecondary, fontWeight: 600 }}>{t('staff.select_next_stage')}</label>
              <select style={{
                backgroundColor: COLORS.bgCard2, border: `1px solid ${COLORS.border}`, borderRadius: '8px', padding: '10px 14px', color: COLORS.textPrimary, outline: 'none'
              }}>
                <option>{CHECKPOINTS[shipment.status + 1]}</option>
                <option>{CHECKPOINTS[shipment.status + 2]}</option>
              </select>
            </div>
            <Input label={t('staff.scan_notes')} placeholder="Optional notes..." />
            <Button style={{ height: '52px' }}>{t('staff.scan_update')}</Button>
          </Card>
        </div>
      )}
    </div>
  );
};

const QuoteCalculator = () => {
  const { t } = useTranslation();
  const [weight, setWeight] = useState(10);
  const [l, setL] = useState(30);
  const [w, setW] = useState(30);
  const [h, setH] = useState(30);
  const [routeId, setRouteId] = useState('R01');
  const [isExpress, setIsExpress] = useState(false);

  const quote = useMemo(() => calculateQuote(weight, { l, w, h }, routeId, isExpress), [weight, l, w, h, routeId, isExpress]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', animation: 'fadeInUp 400ms ease' }}>
      <h2 style={{ margin: 0, fontFamily: 'Barlow Condensed' }}>{t('calculator.title')}</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <Card style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Input label={t('calculator.weight')} type="number" value={weight} onChange={(e: any) => setWeight(Number(e.target.value))} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '11px', color: COLORS.textSecondary, fontWeight: 600 }}>{t('calculator.route')}</label>
              <select 
                value={routeId}
                onChange={(e) => setRouteId(e.target.value)}
                style={{ backgroundColor: COLORS.bgCard2, border: `1px solid ${COLORS.border}`, borderRadius: '8px', padding: '10px 14px', color: COLORS.textPrimary, outline: 'none' }}
              >
                {ROUTES.map(r => <option key={r.id} value={r.id}>{r.label}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
            <Input label={t('calculator.length')} type="number" value={l} onChange={(e: any) => setL(Number(e.target.value))} />
            <Input label={t('calculator.width')} type="number" value={w} onChange={(e: any) => setW(Number(e.target.value))} />
            <Input label={t('calculator.height')} type="number" value={h} onChange={(e: any) => setH(Number(e.target.value))} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', backgroundColor: COLORS.bgCard2, borderRadius: '8px', border: `1px solid ${COLORS.border}` }}>
            <input type="checkbox" checked={isExpress} onChange={(e) => setIsExpress(e.target.checked)} style={{ width: '18px', height: '18px', accentColor: COLORS.amber }} />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '14px', fontWeight: 700 }}>{t('calculator.express_delivery')}</span>
              <span style={{ fontSize: '11px', color: COLORS.textSecondary }}>{t('calculator.express_desc')}</span>
            </div>
          </div>
        </Card>

        <Card style={{ backgroundColor: COLORS.bgSecondary, border: `2px solid ${COLORS.amber}`, display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ margin: 0, fontSize: '14px', color: COLORS.amber, letterSpacing: '1px' }}>{t('calculator.estimated_quote')}</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
              <span style={{ color: COLORS.textSecondary }}>{t('calculator.chargeable_weight')}:</span>
              <span style={{ fontWeight: 700 }}>{quote.chargeableWeight.toFixed(2)} kg</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
              <span style={{ color: COLORS.textSecondary }}>Base Rate:</span>
              <span style={{ fontWeight: 700 }}>₹{quote.rate}/kg</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
              <span style={{ color: COLORS.textSecondary }}>Distance:</span>
              <span style={{ fontWeight: 700 }}>{quote.distance} km</span>
            </div>
            <div style={{ height: '1px', backgroundColor: COLORS.border, margin: '8px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
              <span style={{ color: COLORS.textSecondary }}>Subtotal:</span>
              <span style={{ fontWeight: 700 }}>₹{quote.basePrice.toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
              <span style={{ color: COLORS.textSecondary }}>GST (18%):</span>
              <span style={{ fontWeight: 700 }}>₹{quote.gst.toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '24px', marginTop: '12px' }}>
              <span style={{ fontWeight: 800, fontFamily: 'Barlow Condensed' }}>TOTAL AMOUNT:</span>
              <span style={{ fontWeight: 800, color: COLORS.amber, fontFamily: 'IBM Plex Mono' }}>₹{quote.total.toLocaleString()}</span>
            </div>
          </div>
          <Button style={{ marginTop: 'auto', width: '100%' }}>BOOK THIS SHIPMENT</Button>
        </Card>
      </div>
    </div>
  );
};

const Reports = () => {
  const { t } = useTranslation();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', animation: 'fadeInUp 400ms ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0, fontFamily: 'Barlow Condensed' }}>{t('reports.title')}</h2>
        <Button variant="secondary">{t('reports.download_report')}</Button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
        <Card>
          <h4 style={{ margin: '0 0 16px 0', fontSize: '12px', color: COLORS.textSecondary }}>{t('reports.volume_trend')}</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {ROUTES.slice(0, 5).map((r, i) => (
              <div key={r.id} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
                  <span>{r.label}</span>
                  <span style={{ fontWeight: 700 }}>{80 - i * 12}%</span>
                </div>
                <div style={{ height: '6px', backgroundColor: COLORS.bgCard2, borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ width: `${80 - i * 12}%`, height: '100%', backgroundColor: COLORS.blue }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <h4 style={{ margin: '0 0 16px 0', fontSize: '12px', color: COLORS.textSecondary }}>{t('reports.revenue_distribution')}</h4>
          <div style={{ display: 'center', justifyContent: 'center', padding: '20px' }}>
            <div style={{ width: '120px', height: '120px', borderRadius: '50%', border: `12px solid ${COLORS.amber}`, borderRightColor: COLORS.blue, borderBottomColor: COLORS.green, borderLeftColor: COLORS.orange, transform: 'rotate(45deg)' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '16px' }}>
            {['Electronics', 'Perishables', 'Pharma', 'General'].map((t, i) => (
              <div key={t} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '10px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '2px', backgroundColor: [COLORS.amber, COLORS.blue, COLORS.green, COLORS.orange][i] }} />
                <span>{t}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <h4 style={{ margin: '0 0 16px 0', fontSize: '12px', color: COLORS.textSecondary }}>{t('reports.performance_metrics')}</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
            <div style={{ fontSize: '48px', fontWeight: 800, color: COLORS.green, fontFamily: 'Barlow Condensed' }}>98.4%</div>
            <div style={{ fontSize: '12px', color: COLORS.textSecondary }}>ON-TIME PERFORMANCE</div>
            <div style={{ display: 'flex', gap: '4px' }}>
              {[1,2,3,4,5,6,7,8,9,10].map(i => <div key={i} style={{ width: '12px', height: '12px', backgroundColor: i < 10 ? COLORS.green : COLORS.red, borderRadius: '2px' }} />)}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

const SettingsScreen = () => {
  const { t } = useTranslation();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', animation: 'fadeInUp 400ms ease' }}>
      <h2 style={{ margin: 0, fontFamily: 'Barlow Condensed' }}>{t('settings.title')}</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: '24px' }}>
        <Card style={{ padding: '12px' }}>
          {[t('settings.profile'), t('settings.security'), t('settings.notifications'), 'API Keys', 'Users', 'Billing'].map((s, i) => (
            <div key={s} style={{ 
              padding: '12px 16px', borderRadius: '8px', fontSize: '14px', cursor: 'pointer',
              backgroundColor: i === 0 ? 'rgba(245,158,11,0.1)' : 'transparent',
              color: i === 0 ? COLORS.amber : COLORS.textSecondary,
              fontWeight: i === 0 ? 700 : 500
            }}>
              {s}
            </div>
          ))}
        </Card>
        <Card style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <h3 style={{ margin: 0, fontSize: '18px' }}>{t('settings.profile')}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <Input label="SYSTEM NAME" defaultValue="AEROFREIGHT CARGO SYSTEM" />
            <Input label="ADMIN EMAIL" defaultValue="admin@aerofreight.com" />
            <Input label="CURRENCY SYMBOL" defaultValue="₹" />
            <Input label="TIMEZONE" defaultValue="Asia/Kolkata (GMT+5:30)" />
          </div>
          <div style={{ height: '1px', backgroundColor: COLORS.border }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 700 }}>MAINTENANCE MODE</div>
              <div style={{ fontSize: '12px', color: COLORS.textSecondary }}>Disable public booking and tracking</div>
            </div>
            <div style={{ width: '44px', height: '24px', backgroundColor: COLORS.bgCard2, borderRadius: '12px', border: `1px solid ${COLORS.border}`, position: 'relative' }}>
              <div style={{ width: '18px', height: '18px', backgroundColor: COLORS.textMuted, borderRadius: '50%', position: 'absolute', left: '3px', top: '2px' }} />
            </div>
          </div>
          <Button style={{ width: 'fit-content', marginLeft: 'auto' }}>{t('settings.save_changes')}</Button>
        </Card>
      </div>
    </div>
  );
};

const HelpScreen = () => {
  const { t } = useTranslation();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', animation: 'fadeInUp 400ms ease' }}>
      <h2 style={{ margin: 0, fontFamily: 'Barlow Condensed' }}>{t('help.title')}</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ margin: 0, fontSize: '18px' }}>{t('help.faq')}</h3>
          {[
            { q: 'How do I track my shipment?', a: 'Enter your 12-digit Air Waybill (AWB) number in the tracking section.' },
            { q: 'What is volumetric weight?', a: 'It is a calculation that reflects the density of a package. (L x W x H) / 5000.' },
            { q: 'Can I cancel a booking?', a: 'Bookings can be cancelled within 2 hours of creation via the customer portal.' },
            { q: 'Do you handle dangerous goods?', a: 'Yes, but they require special documentation and pre-approval.' }
          ].map((faq, i) => (
            <Card key={i} style={{ padding: '16px' }}>
              <div style={{ fontWeight: 700, marginBottom: '8px', color: COLORS.amber }}>{faq.q}</div>
              <div style={{ fontSize: '14px', color: COLORS.textSecondary }}>{faq.a}</div>
            </Card>
          ))}
        </div>
        <Card style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ margin: 0, fontSize: '18px' }}>{t('help.contact')}</h3>
          <p style={{ fontSize: '14px', color: COLORS.textSecondary }}>Our support team is available 24/7 for enterprise customers.</p>
          <Input label="SUBJECT" placeholder="What do you need help with?" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '11px', color: COLORS.textSecondary, fontWeight: 600 }}>MESSAGE</label>
            <textarea style={{ 
              backgroundColor: COLORS.bgCard2, border: `1px solid ${COLORS.border}`, borderRadius: '8px', 
              padding: '10px 14px', color: COLORS.textPrimary, outline: 'none', minHeight: '120px', resize: 'none'
            }} placeholder="Describe your issue in detail..." />
          </div>
          <Button style={{ width: '100%' }}>SEND SUPPORT TICKET</Button>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginTop: '12px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '11px', color: COLORS.textMuted }}>PHONE</div>
              <div style={{ fontWeight: 700 }}>1800-AERO-CARGO</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '11px', color: COLORS.textMuted }}>EMAIL</div>
              <div style={{ fontWeight: 700 }}>support@aerofreight.com</div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

const GlobalSearch = ({ shipments, onSelect }: { shipments: any[], onSelect: (s: any) => void }) => {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    if (query.length < 2) return [];
    const q = query.toLowerCase();
    return shipments.filter(s => 
      s.awb.toLowerCase().includes(q) || 
      s.senderName.toLowerCase().includes(q) || 
      s.receiverName.toLowerCase().includes(q)
    ).slice(0, 5);
  }, [query, shipments]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div style={{ position: 'relative', width: '300px' }} ref={searchRef}>
      <div style={{ position: 'relative' }}>
        <Search size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: COLORS.textMuted }} />
        <input 
          type="text"
          placeholder={t('common.search')}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setIsOpen(true); }}
          onFocus={() => setIsOpen(true)}
          style={{ 
            width: '100%', backgroundColor: COLORS.bgCard2, border: `1px solid ${COLORS.border}`, 
            borderRadius: '20px', padding: '8px 12px 8px 36px', color: COLORS.textPrimary, 
            fontSize: '11px', fontWeight: 600, outline: 'none', transition: 'all 200ms',
            fontFamily: 'Barlow Condensed', letterSpacing: '0.5px'
          }}
        />
      </div>
      <AnimatePresence>
        {isOpen && results.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            style={{ 
              position: 'absolute', top: '42px', left: 0, width: '100%', 
              backgroundColor: COLORS.bgCard, border: `1px solid ${COLORS.border}`, 
              borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)', overflow: 'hidden', zIndex: 200
            }}
          >
            {results.map(s => (
              <div 
                key={s.awb}
                onClick={() => { onSelect(s); setQuery(''); setIsOpen(false); }}
                style={{ 
                  padding: '12px 16px', borderBottom: `1px solid ${COLORS.border}`, cursor: 'pointer',
                  transition: 'background 200ms'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 800, color: COLORS.amber, fontFamily: 'IBM Plex Mono' }}>{s.awb}</span>
                  <Badge type={s.status === 9 ? 'delivered' : s.status > 2 ? 'transit' : 'pickup'}>
                    {CHECKPOINTS[s.status]}
                  </Badge>
                </div>
                <div style={{ fontSize: '11px', color: COLORS.textSecondary }}>
                  {s.senderName} → {s.receiverName}
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ShipmentDetailsModal = ({ shipment, onClose }: { shipment: any, onClose: () => void }) => {
  const { t } = useTranslation();
  if (!shipment) return null;

  return (
    <div style={{
      position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)',
      display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '24px'
    }}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        style={{
          width: '100%', maxWidth: '900px', maxHeight: '90vh', backgroundColor: COLORS.bgSecondary,
          borderRadius: '16px', border: `1px solid ${COLORS.border}`, overflow: 'hidden',
          display: 'flex', flexDirection: 'column'
        }}
      >
        <div style={{ padding: '24px', borderBottom: `1px solid ${COLORS.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ backgroundColor: 'rgba(245,158,11,0.1)', padding: '12px', borderRadius: '12px' }}>
              <Package color={COLORS.amber} size={24} />
            </div>
            <div>
              <div style={{ fontSize: '12px', color: COLORS.textMuted, letterSpacing: '1px' }}>{t('staff.shipment_info')}</div>
              <div style={{ fontSize: '24px', fontWeight: 800, fontFamily: 'IBM Plex Mono', color: COLORS.amber }}>{shipment.awb}</div>
            </div>
          </div>
          <button onClick={onClose} style={{ backgroundColor: 'transparent', border: 'none', color: COLORS.textMuted, cursor: 'pointer' }}>
            <X size={24} />
          </button>
        </div>

        <div style={{ padding: '24px', overflowY: 'auto', display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <h4 style={{ margin: 0, fontSize: '12px', color: COLORS.textSecondary, letterSpacing: '1px' }}>{t('booking.sender_details')}</h4>
                <div style={{ backgroundColor: COLORS.bgCard2, padding: '16px', borderRadius: '12px', border: `1px solid ${COLORS.border}` }}>
                  <div style={{ fontWeight: 700, fontSize: '16px', marginBottom: '4px' }}>{shipment.sender}</div>
                  <div style={{ fontSize: '13px', color: COLORS.textSecondary }}>{shipment.senderEmail}</div>
                  <div style={{ fontSize: '13px', color: COLORS.textSecondary }}>{shipment.senderPhone}</div>
                  <div style={{ fontSize: '13px', color: COLORS.amber, marginTop: '8px', fontWeight: 600 }}>{shipment.senderCity}</div>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <h4 style={{ margin: 0, fontSize: '12px', color: COLORS.textSecondary, letterSpacing: '1px' }}>{t('booking.receiver_details')}</h4>
                <div style={{ backgroundColor: COLORS.bgCard2, padding: '16px', borderRadius: '12px', border: `1px solid ${COLORS.border}` }}>
                  <div style={{ fontWeight: 700, fontSize: '16px', marginBottom: '4px' }}>{shipment.receiver}</div>
                  <div style={{ fontSize: '13px', color: COLORS.textSecondary }}>{shipment.receiverCity}</div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <h4 style={{ margin: 0, fontSize: '12px', color: COLORS.textSecondary, letterSpacing: '1px' }}>{t('calculator.title')}</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                {[
                  { label: t('booking.cargo_type'), value: shipment.cargoType },
                  { label: t('booking.weight'), value: `${shipment.weight} kg` },
                  { label: t('calculator.dimensions'), value: `${shipment.dims.l}x${shipment.dims.w}x${shipment.dims.h} cm` },
                  { label: t('dashboard.revenue'), value: `₹${shipment.quote.toLocaleString()}` }
                ].map(spec => (
                  <div key={spec.label} style={{ backgroundColor: COLORS.bgCard2, padding: '12px', borderRadius: '8px', border: `1px solid ${COLORS.border}` }}>
                    <div style={{ fontSize: '10px', color: COLORS.textMuted, fontWeight: 700 }}>{spec.label}</div>
                    <div style={{ fontSize: '13px', fontWeight: 600 }}>{spec.value}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <h4 style={{ margin: 0, fontSize: '12px', color: COLORS.textSecondary, letterSpacing: '1px' }}>{t('booking.special_handling')}</h4>
              <div style={{ display: 'flex', gap: '8px' }}>
                {shipment.specialHandling.map((sh: string) => (
                  <span key={sh} style={{ backgroundColor: 'rgba(245,158,11,0.1)', color: COLORS.amber, border: `1px solid ${COLORS.amber}`, padding: '4px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: 700 }}>
                    {sh.toUpperCase()}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h4 style={{ margin: 0, fontSize: '12px', color: COLORS.textSecondary, letterSpacing: '1px' }}>{t('tracking.checkpoint_log')}</h4>
            <div style={{ backgroundColor: COLORS.bgCard2, padding: '20px', borderRadius: '12px', border: `1px solid ${COLORS.border}`, flex: 1, overflowY: 'auto' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', position: 'relative' }}>
                <div style={{ position: 'absolute', left: '7px', top: '8px', bottom: '8px', width: '2px', backgroundColor: COLORS.border }} />
                {(shipment.checkpointLog || []).map((log: any, i: number) => (
                  <div key={i} style={{ position: 'relative', paddingLeft: '24px' }}>
                    <div style={{ 
                      position: 'absolute', left: '0', top: '4px', width: '16px', height: '16px', 
                      borderRadius: '50%', backgroundColor: i === shipment.checkpointLog.length - 1 ? COLORS.amber : COLORS.green,
                      border: `4px solid ${COLORS.bgCard2}`, zIndex: 1
                    }} />
                    <div style={{ fontSize: '13px', fontWeight: 700 }}>{log.cp}</div>
                    <div style={{ fontSize: '11px', color: COLORS.textSecondary }}>{log.time} · {log.location}</div>
                    <div style={{ fontSize: '11px', color: COLORS.textMuted, fontStyle: 'italic' }}>Agent: {log.agent}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div style={{ padding: '20px 24px', borderTop: `1px solid ${COLORS.border}`, display: 'flex', justifyContent: 'flex-end', gap: '12px', backgroundColor: 'rgba(255,255,255,0.02)' }}>
          <Button variant="secondary" onClick={onClose}>{t('common.close')}</Button>
          <Button><Download size={16} /> {t('staff.download_manifest')}</Button>
        </div>
      </motion.div>
    </div>
  );
};

const ProfileDropdown = ({ role, setRole }: { role: string, setRole: (r: string) => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div style={{ position: 'relative' }} ref={dropdownRef}>
      <div 
        onClick={() => setIsOpen(!isOpen)}
        style={{ 
          width: '36px', height: '36px', borderRadius: '50%', backgroundColor: COLORS.bgCard, 
          border: `1px solid ${COLORS.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', 
          fontSize: '14px', fontWeight: 700, cursor: 'pointer', color: COLORS.amber, transition: 'all 200ms'
        }}
      >
        {role[0]}
      </div>
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            style={{ 
              position: 'absolute', top: '48px', right: 0, width: '220px', 
              backgroundColor: COLORS.bgCard, border: `1px solid ${COLORS.border}`, 
              borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)', overflow: 'hidden', zIndex: 200
            }}
          >
            <div style={{ padding: '16px', borderBottom: `1px solid ${COLORS.border}`, backgroundColor: 'rgba(255,255,255,0.02)' }}>
              <div style={{ fontSize: '14px', fontWeight: 700 }}>{role === 'Admin' ? 'Administrator' : role === 'Staff' ? 'Operations Staff' : 'Valued Customer'}</div>
              <div style={{ fontSize: '11px', color: COLORS.textMuted }}>{role.toLowerCase()}@aerofreight.com</div>
            </div>
            <div style={{ padding: '8px' }}>
              <div style={{ fontSize: '10px', color: COLORS.textMuted, padding: '4px 12px', fontWeight: 800 }}>SWITCH ROLE</div>
              {['Customer', 'Staff', 'Admin'].map(r => (
                <div 
                  key={r} 
                  onClick={() => { setRole(r); setIsOpen(false); }}
                  style={{ 
                    padding: '10px 12px', fontSize: '13px', borderRadius: '6px', cursor: 'pointer',
                    backgroundColor: role === r ? 'rgba(245,158,11,0.1)' : 'transparent',
                    color: role === r ? COLORS.amber : COLORS.textSecondary,
                    display: 'flex', alignItems: 'center', gap: '8px'
                  }}
                >
                  <User size={14} /> {r}
                </div>
              ))}
            </div>
            <div style={{ padding: '8px', borderTop: `1px solid ${COLORS.border}` }}>
              <div style={{ 
                padding: '10px 12px', fontSize: '13px', borderRadius: '6px', cursor: 'pointer',
                color: COLORS.red, display: 'flex', alignItems: 'center', gap: '8px'
              }}>
                <LogOut size={14} /> LOGOUT
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- MAIN APP COMPONENT ---

const SidebarSection: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
  <div style={{ marginTop: '24px' }}>
    <div style={{
      fontSize: '10px',
      color: 'rgba(255,255,255,0.2)',
      textTransform: 'uppercase',
      letterSpacing: '2px',
      padding: '0 24px 12px',
      fontWeight: 800
    }}>
      {title}
    </div>
    {children}
  </div>
);

const NavItem: React.FC<{ 
  link: any, 
  isActive: boolean, 
  onClick: () => void,
  badge?: React.ReactNode
}> = ({ link, isActive, onClick, badge }) => {
  const [isHovered, setIsHovered] = useState(false);
  const Icon = link.icon;

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        padding: '12px 24px',
        backgroundColor: isActive ? 'rgba(245,158,11,0.1)' : isHovered ? 'rgba(255,255,255,0.03)' : 'transparent',
        border: 'none',
        color: isActive ? '#f59e0b' : isHovered ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.4)',
        fontSize: '14px',
        fontWeight: 600,
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        textAlign: 'left',
        position: 'relative',
        gap: '12px',
        fontFamily: 'inherit',
        overflow: 'hidden'
      }}
    >
      {isActive && (
        <motion.div 
          layoutId="nav-active-indicator"
          style={{
            position: 'absolute',
            left: 0,
            top: '20%',
            height: '60%',
            width: '3px',
            backgroundColor: '#f59e0b',
            borderRadius: '0 4px 4px 0',
            boxShadow: '0 0 10px rgba(245,158,11,0.5)'
          }}
        />
      )}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.2s ease',
        transform: isHovered ? 'translateX(2px)' : 'translateX(0)',
      }}>
        <Icon 
          size={18} 
          strokeWidth={2} 
          style={{ 
            stroke: isActive ? '#f59e0b' : isHovered ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.4)',
            transition: 'stroke 0.2s ease'
          }} 
        />
      </div>
      <span style={{ flex: 1 }}>{link.label}</span>
      {badge}
    </button>
  );
};

const RouteMap = lazy(() => import('./components/RouteMap'));

const LandingPage: React.FC<{ onEnter: () => void }> = ({ onEnter }) => {
  return (
    <motion.div
      key="landing"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 9999,
        backgroundColor: '#111111',
        overflowY: 'auto',
        overflowX: 'hidden'
      }}
    >
      {/* Hero Section */}
      <div style={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        backgroundImage: 'url("https://images.unsplash.com/photo-1569154941061-e231b4725ef1?q=80&w=2070&auto=format&fit=crop")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}>
        {/* Dark Overlay for Readability */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'linear-gradient(to bottom, rgba(5,5,5,0.4) 0%, rgba(5,5,5,0.8) 100%)',
          pointerEvents: 'none'
        }} />

        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', padding: '0 20px' }}>
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          >
            <h1 style={{
              fontSize: 'clamp(48px, 10vw, 140px)',
              fontWeight: 900,
              color: 'white',
              lineHeight: 0.8,
              margin: '0 0 10px 0',
              fontFamily: 'Barlow Condensed',
              textTransform: 'uppercase',
              letterSpacing: '-2px'
            }}>
              GLOBAL CARGO
            </h1>
            
            <h1 style={{
              fontSize: 'clamp(52px, 11vw, 160px)',
              fontWeight: 900,
              color: '#f97316',
              lineHeight: 0.8,
              margin: '0 0 32px 0',
              fontFamily: 'Barlow Condensed',
              textTransform: 'uppercase',
              letterSpacing: '-2px'
            }}>
              SIMPLIFIED
            </h1>

            <p style={{
              maxWidth: '800px',
              fontSize: 'clamp(16px, 2vw, 24px)',
              color: 'rgba(255,255,255,0.8)',
              lineHeight: 1.4,
              marginBottom: '48px',
              margin: '0 auto 48px',
              fontWeight: 500
            }}>
              Book, track, and manage your air cargo shipments with precision and speed
            </p>

            <motion.button
              whileHover={{ scale: 1.05, backgroundColor: '#ea6c0a' }}
              whileTap={{ scale: 0.95 }}
              onClick={onEnter}
              style={{
                padding: '20px 64px',
                backgroundColor: '#f97316',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                fontSize: '18px',
                fontWeight: 800,
                cursor: 'pointer',
                textTransform: 'uppercase',
                letterSpacing: '2px',
                fontFamily: 'Barlow Condensed'
              }}
            >
              Get Started
            </motion.button>
          </motion.div>
        </div>

        {/* Footer Info */}
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          padding: '40px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          zIndex: 1
        }}>
          <div style={{ display: 'flex', gap: '40px' }}>
            <div>
              <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '8px' }}>Active Hubs</div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: 'white', fontFamily: 'Barlow Condensed' }}>48</div>
            </div>
            <div>
              <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '8px' }}>Daily Cargo</div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: 'white', fontFamily: 'Barlow Condensed' }}>1.2M Tons</div>
            </div>
          </div>
          
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '8px' }}>System Status</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981', fontSize: '14px', fontWeight: 700 }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981', boxShadow: '0 0 10px #10b981' }} />
              OPERATIONAL
            </div>
          </div>
        </div>
      </div>

      {/* Map Section */}
      <div style={{ 
        padding: '100px 40px', 
        backgroundColor: '#070c14',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{ maxWidth: '1200px', width: '100%' }}>
          <Suspense fallback={
            <div style={{ color: '#f59e0b', fontFamily: 'Barlow Condensed', fontSize: '24px' }}>
              LOADING GLOBAL NETWORK...
            </div>
          }>
            <RouteMap />
          </Suspense>
        </div>
      </div>
    </motion.div>
  );
};


export default function CargoSystem() {
  const { t } = useTranslation();
  const [showLanding, setShowLanding] = useState(true);
  const [role, setRole] = useState('Admin');
  const [screen, setScreen] = useState('Dashboard');
  const [shipments, setShipments] = useState(INITIAL_SHIPMENTS);
  const [lastAwb, setLastAwb] = useState('');
  const [selectedShipment, setSelectedShipment] = useState<any>(null);
  const [selectedAwbs, setSelectedAwbs] = useState<string[]>([]);

  const [adminStatusFilter, setAdminStatusFilter] = useState('All');
  const [adminSenderFilter, setAdminSenderFilter] = useState('All');
  const [adminReceiverFilter, setAdminReceiverFilter] = useState('All');

  const filteredAdminShipments = useMemo(() => {
    return shipments.filter(s => {
      const statusMatch = adminStatusFilter === 'All' || CHECKPOINTS[s.status] === adminStatusFilter;
      const senderMatch = adminSenderFilter === 'All' || s.senderCity === adminSenderFilter;
      const receiverMatch = adminReceiverFilter === 'All' || s.receiverCity === adminReceiverFilter;
      return statusMatch && senderMatch && receiverMatch;
    });
  }, [shipments, adminStatusFilter, adminSenderFilter, adminReceiverFilter]);

  const adminSenderCities = useMemo(() => ['All', ...new Set(shipments.map(s => s.senderCity))], [shipments]);
  const adminReceiverCities = useMemo(() => ['All', ...new Set(shipments.map(s => s.receiverCity))], [shipments]);
  const adminStatusOptions = ['All', ...CHECKPOINTS];

  useEffect(() => {
    if (role === 'Staff') {
      setScreen('Staff');
    } else {
      setScreen('Dashboard');
    }
  }, [role]);

  const navLinks = useMemo(() => {
    const all = [
      { id: 'Dashboard', label: t('nav.dashboard'), icon: LayoutGrid, roles: ['Admin'], section: 'Main' },
      { id: 'Book', label: t('nav.booking'), icon: Package, roles: ['Customer', 'Admin'], section: 'Main' },
      { id: 'Quote', label: t('nav.calculator'), icon: ClipboardList, roles: ['Customer', 'Admin'], section: 'Main' },
      { id: 'Confirmation', label: t('confirmation.title'), roles: ['Customer', 'Admin'], hidden: true },
      { id: 'Track', label: t('nav.tracking'), icon: Search, roles: ['Customer', 'Staff', 'Admin'], section: 'Main' },
      { id: 'routemap', label: 'Route Map', icon: Globe, roles: ['Customer', 'Staff', 'Admin'], section: 'Network' },
      { id: 'Reports', label: t('reports.title'), icon: BarChart3, roles: ['Admin'], section: 'Analytics' },
      { id: 'Pricing', label: t('pricing.title'), icon: Tag, roles: ['Admin'], section: 'Analytics' },
      { id: 'Staff', label: t('nav.staff'), icon: Users, roles: ['Staff', 'Admin'], section: 'Management' },
      { id: 'Admin', label: t('admin.title'), icon: Edit3, roles: ['Admin'], section: 'Management' },
      { id: 'Settings', label: t('settings.title'), icon: Settings, roles: ['Admin'], section: 'System' },
      { id: 'Help', label: t('help.title'), icon: HelpCircle, roles: ['Customer', 'Staff', 'Admin'], section: 'System' },
    ];
    return all.filter(l => l.roles.includes(role) && !l.hidden);
  }, [role, t]);

  useEffect(() => {
    const handleBookRoute = (e: any) => {
      setScreen('Book');
    };
    window.addEventListener('book-route', handleBookRoute);
    return () => window.removeEventListener('book-route', handleBookRoute);
  }, []);

  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `
      @keyframes fadeInUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
      @keyframes pulse { 0% { opacity: 1; } 50% { opacity: 0.5; } 100% { opacity: 1; } }
      body { background-color: #070c14; color: #e2eaf5; }
    `;
    document.head.appendChild(style);
    return () => { document.head.removeChild(style); };
  }, []);

  const handleBookingComplete = (awb: string) => {
    setLastAwb(awb);
    setScreen('Confirmation');
  };

  const handleExportSelected = () => {
    const selectedShipments = shipments.filter(s => selectedAwbs.includes(s.awb));
    if (selectedShipments.length === 0) return;

    const headers = ['AWB', 'Sender', 'Sender City', 'Receiver', 'Receiver City', 'Weight', 'Cargo Type', 'Status', 'Quote', 'Created At'];
    const rows = selectedShipments.map(s => [
      s.awb,
      s.sender || '',
      s.senderCity || '',
      s.receiver || '',
      s.receiverCity || '',
      s.weight,
      s.cargoType,
      CHECKPOINTS[s.status],
      s.quote,
      s.createdAt
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `shipments_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <AnimatePresence mode="wait">
      {showLanding ? (
        <LandingPage onEnter={() => setShowLanding(false)} />
      ) : (
        <motion.div 
          key="main-app"
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          transition={{ duration: 0.4 }}
          style={{ display: 'flex', minHeight: '100vh', backgroundColor: COLORS.bgPrimary, color: COLORS.textPrimary }}
        >
      {/* SIDEBAR */}
      <aside style={{ 
        width: '220px', 
        flexShrink: 0, 
        backgroundColor: COLORS.bgSecondary, 
        borderRight: `1px solid ${COLORS.bgSecondary}`,
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        position: 'sticky',
        top: 0
      }}>
        {/* LOGO AREA */}
        <div style={{ 
          padding: '24px 16px', 
          paddingLeft: '16px',
          display: 'flex', 
          flexDirection: 'row', 
          alignItems: 'center', 
          gap: '10px',
          borderBottom: `1px solid ${COLORS.border}`,
        }}>
          <Plane color={COLORS.amber} size={28} />
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
            <span style={{ fontFamily: 'Barlow Condensed', fontWeight: 800, fontSize: '22px', color: COLORS.amber, letterSpacing: '1.5px' }}>AEROFREIGHT</span>
            <span style={{ fontSize: '10px', color: COLORS.textMuted, fontWeight: 600, letterSpacing: '1px' }}>CARGO SYSTEM</span>
          </div>
        </div>

        {/* NAVIGATION */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {['Main', 'Analytics', 'Management', 'System'].map(section => {
            const sectionLinks = navLinks.filter(l => l.section === section);
            if (sectionLinks.length === 0) return null;
            return (
              <SidebarSection key={section} title={section}>
                {sectionLinks.map(link => (
                  <NavItem 
                    key={link.id} 
                    link={link} 
                    isActive={screen === link.id} 
                    onClick={() => setScreen(link.id)}
                    badge={
                      link.id === 'Track' ? (
                        <span style={{ 
                          backgroundColor: COLORS.amber, color: COLORS.bgPrimary, 
                          fontSize: '9px', fontWeight: 800, padding: '1px 6px', 
                          borderRadius: '10px', minWidth: '18px', textAlign: 'center' 
                        }}>
                          {shipments.length}
                        </span>
                      ) : link.id === 'Admin' ? (
                        <span style={{ 
                          backgroundColor: '#e24b4a', color: 'white', 
                          fontSize: '10px', fontWeight: 800, padding: '1px 6px', 
                          borderRadius: '10px' 
                        }}>
                          !
                        </span>
                      ) : null
                    }
                  />
                ))}
              </SidebarSection>
            );
          })}
        </div>

        {/* USER PROFILE */}
        <div style={{ 
          padding: '16px', 
          borderTop: `1px solid ${COLORS.border}`,
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <div style={{ 
            width: '32px', height: '32px', borderRadius: '50%', backgroundColor: `rgba(245,158,11,0.15)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '12px', fontWeight: 800, color: COLORS.amber
          }}>
            {role[0]}
          </div>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <div style={{ fontSize: '12px', fontWeight: 700, color: COLORS.textPrimary, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {role === 'Admin' ? 'Administrator' : role === 'Staff' ? 'Ops Staff' : 'Customer'}
            </div>
            <div style={{ fontSize: '10px', color: COLORS.textMuted }}>{role}</div>
          </div>
          <ProfileDropdown role={role} setRole={setRole} />
        </div>
      </aside>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* TOPBAR */}
        <header style={{ 
          height: '46px', 
          backgroundColor: COLORS.bgPrimary, 
          borderBottom: `1px solid ${COLORS.border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          flexShrink: 0
        }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: COLORS.textMuted, letterSpacing: '1px' }}>
            AEROFREIGHT CARGO SYSTEM
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <GlobalSearch 
              shipments={shipments} 
              onSelect={(s) => {
                setLastAwb(s.awb);
                setScreen('Track');
              }} 
            />
            <LanguageSwitcher />
            <ProfileDropdown role={role} setRole={setRole} />
          </div>
        </header>

        {/* MAIN CONTENT */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <main style={{ padding: '32px 24px', maxWidth: '1200px', margin: '0 auto' }}>
            {screen === 'Dashboard' && <Dashboard shipments={shipments} />}
            {screen === 'routemap' && (
              <Suspense fallback={
                <div style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  height: '60vh',
                  color: COLORS.amber,
                  gap: '16px'
                }}>
                  <Plane size={48} className="animate-pulse" />
                  <div style={{ fontFamily: 'Barlow Condensed', fontSize: '24px', letterSpacing: '2px' }}>LOADING GLOBAL NETWORK...</div>
                </div>
              }>
                <RouteMap />
              </Suspense>
            )}
            {screen === 'Book' && <BookingForm onComplete={handleBookingComplete} />}
            {screen === 'Quote' && <QuoteCalculator />}
            {screen === 'Reports' && <Reports />}
            {screen === 'Settings' && <SettingsScreen />}
            {screen === 'Help' && <HelpScreen />}
            {screen === 'Confirmation' && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px', textAlign: 'center', animation: 'fadeInUp 400ms ease' }}>
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 12 }}>
                  <CheckCircle size={80} color={COLORS.green} />
                </motion.div>
                <div>
                  <div style={{ fontSize: '12px', color: COLORS.textSecondary, letterSpacing: '2px' }}>{t('confirmation.awb_label')}</div>
                  <div style={{ fontSize: '32px', fontWeight: 800, color: COLORS.amber, fontFamily: 'IBM Plex Mono', letterSpacing: '4px' }}>{lastAwb}</div>
                </div>
                <Card style={{ maxWidth: '500px', width: '100%', textAlign: 'left' }}>
                  <h4 style={{ margin: '0 0 16px 0', fontSize: '14px', color: COLORS.amber }}>{t('confirmation.summary')}</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '14px' }}>
                    <div>{t('dashboard.route')}: Delhi → Mumbai</div>
                    <div>{t('booking.weight')}: 25 kg</div>
                    <div>{t('booking.cargo_type')}: Electronics</div>
                    <div>{t('tracking.estimated_delivery')}: 25 March 2025</div>
                  </div>
                </Card>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <Button onClick={() => { setLastAwb(lastAwb); setScreen('Track'); }}>{t('confirmation.go_track')}</Button>
                  <Button variant="secondary">{t('confirmation.print_label')}</Button>
                </div>
              </div>
            )}
            {screen === 'Track' && <Tracking initialAwb={lastAwb} />}
            {screen === 'Staff' && <StaffPortal />}
            {screen === 'Admin' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', animation: 'fadeInUp 400ms ease' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ margin: 0, fontFamily: 'Barlow Condensed' }}>{t('admin.title')}</h2>
                  <Button onClick={() => setScreen('Book')}><Plus size={18} /> {t('admin.new_booking')}</Button>
                </div>

                <Card style={{ display: 'flex', gap: '16px', alignItems: 'flex-end', padding: '16px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
                    <label style={{ fontSize: '11px', color: COLORS.textSecondary, fontWeight: 700 }}>{t('admin.sender_city')}</label>
                    <select 
                      value={adminSenderFilter} 
                      onChange={(e) => setAdminSenderFilter(e.target.value)}
                      style={{ backgroundColor: COLORS.bgCard2, border: `1px solid ${COLORS.border}`, borderRadius: '8px', padding: '10px', color: COLORS.textPrimary, outline: 'none', fontSize: '13px' }}
                    >
                      {adminSenderCities.map(c => <option key={c} value={c}>{c === 'All' ? t('common.all') : c}</option>)}
                    </select>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
                    <label style={{ fontSize: '11px', color: COLORS.textSecondary, fontWeight: 700 }}>{t('admin.receiver_city')}</label>
                    <select 
                      value={adminReceiverFilter} 
                      onChange={(e) => setAdminReceiverFilter(e.target.value)}
                      style={{ backgroundColor: COLORS.bgCard2, border: `1px solid ${COLORS.border}`, borderRadius: '8px', padding: '10px', color: COLORS.textPrimary, outline: 'none', fontSize: '13px' }}
                    >
                      {adminReceiverCities.map(c => <option key={c} value={c}>{c === 'All' ? t('common.all') : c}</option>)}
                    </select>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
                    <label style={{ fontSize: '11px', color: COLORS.textSecondary, fontWeight: 700 }}>{t('admin.status')}</label>
                    <select 
                      value={adminStatusFilter} 
                      onChange={(e) => setAdminStatusFilter(e.target.value)}
                      style={{ backgroundColor: COLORS.bgCard2, border: `1px solid ${COLORS.border}`, borderRadius: '8px', padding: '10px', color: COLORS.textPrimary, outline: 'none', fontSize: '13px' }}
                    >
                      {adminStatusOptions.map(s => <option key={s} value={s}>{s === 'All' ? t('common.all') : s}</option>)}
                    </select>
                  </div>
                  <Button 
                    variant="ghost" 
                    onClick={() => { setAdminStatusFilter('All'); setAdminSenderFilter('All'); setAdminReceiverFilter('All'); }}
                    style={{ height: '40px', padding: '0 16px', fontSize: '12px' }}
                  >
                    <X size={14} style={{ marginRight: '6px' }} /> {t('admin.clear_filters')}
                  </Button>
                </Card>

                {selectedAwbs.length > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }} 
                    animate={{ opacity: 1, y: 0 }}
                    style={{ 
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between', 
                      padding: '12px 20px', backgroundColor: 'rgba(245,158,11,0.1)', 
                      border: `1px solid ${COLORS.amber}33`, borderRadius: '12px' 
                    }}
                  >
                    <div style={{ fontSize: '13px', fontWeight: 600, color: COLORS.amber }}>
                      {selectedAwbs.length} {t('admin.active_shipments')}
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <Button 
                        variant="ghost" 
                        onClick={() => {
                          setShipments(prev => prev.filter(s => !selectedAwbs.includes(s.awb)));
                          setSelectedAwbs([]);
                        }}
                        style={{ fontSize: '11px', color: COLORS.amber, gap: '6px' }}
                      >
                        <Archive size={14} /> {t('admin.archive_selected')}
                      </Button>
                      <Button 
                        variant="ghost" 
                        onClick={handleExportSelected}
                        style={{ fontSize: '11px', color: COLORS.amber, gap: '6px' }}
                      >
                        <Download size={14} /> {t('admin.export_selected')}
                      </Button>
                      <Button 
                        variant="ghost" 
                        onClick={() => setSelectedAwbs([])}
                        style={{ fontSize: '11px', color: COLORS.textMuted }}
                      >
                        {t('admin.cancel')}
                      </Button>
                    </div>
                  </motion.div>
                )}

                <Card style={{ padding: 0, overflow: 'hidden' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ textAlign: 'left', borderBottom: `1px solid ${COLORS.border}`, backgroundColor: 'rgba(255,255,255,0.02)' }}>
                        <th style={{ padding: '12px 20px', width: '40px' }}>
                          <input 
                            type="checkbox" 
                            checked={filteredAdminShipments.length > 0 && selectedAwbs.length === filteredAdminShipments.length}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedAwbs(filteredAdminShipments.map(s => s.awb));
                              } else {
                                setSelectedAwbs([]);
                              }
                            }}
                            style={{ cursor: 'pointer', accentColor: COLORS.amber }}
                          />
                        </th>
                        <th style={{ padding: '12px 20px', fontSize: '11px', color: COLORS.textMuted }}>{t('dashboard.awb_number')}</th>
                        <th style={{ padding: '12px 20px', fontSize: '11px', color: COLORS.textMuted }}>{t('admin.sender')}</th>
                        <th style={{ padding: '12px 20px', fontSize: '11px', color: COLORS.textMuted }}>{t('admin.receiver')}</th>
                        <th style={{ padding: '12px 20px', fontSize: '11px', color: COLORS.textMuted }}>{t('admin.status')}</th>
                        <th style={{ padding: '12px 20px', fontSize: '11px', color: COLORS.textMuted }}>{t('admin.actions')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAdminShipments.map(s => (
                        <tr 
                          key={s.awb} 
                          style={{ 
                            borderBottom: `1px solid ${COLORS.border}`, 
                            cursor: 'pointer',
                            backgroundColor: selectedAwbs.includes(s.awb) ? 'rgba(245,158,11,0.03)' : 'transparent'
                          }} 
                          onClick={() => setSelectedShipment(s)}
                        >
                          <td style={{ padding: '16px 20px' }} onClick={(e) => e.stopPropagation()}>
                            <input 
                              type="checkbox" 
                              checked={selectedAwbs.includes(s.awb)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedAwbs(prev => [...prev, s.awb]);
                                } else {
                                  setSelectedAwbs(prev => prev.filter(id => id !== s.awb));
                                }
                              }}
                              style={{ cursor: 'pointer', accentColor: COLORS.amber }}
                            />
                          </td>
                          <td style={{ padding: '16px 20px', fontFamily: 'IBM Plex Mono', color: COLORS.amber }}>{s.awb}</td>
                          <td style={{ padding: '16px 20px', fontSize: '13px' }}>{s.sender}</td>
                          <td style={{ padding: '16px 20px', fontSize: '13px' }}>{s.receiver}</td>
                          <td style={{ padding: '16px 20px' }}><Badge type={s.status === 9 ? 'delivered' : 'transit'}>{CHECKPOINTS[s.status]}</Badge></td>
                          <td style={{ padding: '16px 20px' }}>
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <Button variant="ghost" style={{ padding: '4px' }} onClick={(e) => { e.stopPropagation(); setLastAwb(s.awb); setScreen('Track'); }}><Eye size={16} /></Button>
                              <Button variant="ghost" style={{ padding: '4px' }} onClick={(e) => { e.stopPropagation(); setSelectedShipment(s); }}><Info size={16} /></Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredAdminShipments.length === 0 && (
                    <div style={{ padding: '40px', textAlign: 'center', color: COLORS.textMuted }}>
                      {t('admin.no_shipments')}
                    </div>
                  )}
                </Card>
                <AnimatePresence>
                  {selectedShipment && <ShipmentDetailsModal shipment={selectedShipment} onClose={() => setSelectedShipment(null)} />}
                </AnimatePresence>
              </div>
            )}
            {screen === 'Pricing' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', animation: 'fadeInUp 400ms ease' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ margin: 0, fontFamily: 'Barlow Condensed' }}>{t('pricing.title')}</h2>
                  <Button><Plus size={18} /> {t('pricing.add_route')}</Button>
                </div>
                <Card style={{ padding: 0, overflow: 'hidden' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ textAlign: 'left', borderBottom: `1px solid ${COLORS.border}`, backgroundColor: 'rgba(255,255,255,0.02)' }}>
                        <th style={{ padding: '12px 20px', fontSize: '11px', color: COLORS.textMuted }}>{t('pricing.route_id')}</th>
                        <th style={{ padding: '12px 20px', fontSize: '11px', color: COLORS.textMuted }}>{t('pricing.origin_dest')}</th>
                        <th style={{ padding: '12px 20px', fontSize: '11px', color: COLORS.textMuted }}>{t('pricing.distance')}</th>
                        <th style={{ padding: '12px 20px', fontSize: '11px', color: COLORS.textMuted }}>{t('pricing.base_rate')}</th>
                        <th style={{ padding: '12px 20px', fontSize: '11px', color: COLORS.textMuted }}>{t('admin.status')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ROUTES.map(r => (
                        <tr key={r.id} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                          <td style={{ padding: '16px 20px', fontFamily: 'IBM Plex Mono' }}>{r.id}</td>
                          <td style={{ padding: '16px 20px', fontSize: '13px' }}>{r.label}</td>
                          <td style={{ padding: '16px 20px', fontSize: '13px' }}>{r.distance} km</td>
                          <td style={{ padding: '16px 20px', fontSize: '13px' }}>₹{r.rate}/kg</td>
                          <td style={{ padding: '16px 20px' }}><Badge type="delivered">ACTIVE</Badge></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Card>
              </div>
            )}
          </main>

          {/* FOOTER */}
          <footer style={{ padding: '40px 24px', borderTop: `1px solid ${COLORS.border}`, marginTop: 'auto', backgroundColor: COLORS.bgSecondary }}>
            <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Plane color={COLORS.textMuted} size={20} />
                <span style={{ fontSize: '12px', color: COLORS.textMuted, fontWeight: 600 }}>© 2025 AEROFREIGHT CARGO SYSTEMS · ENTERPRISE EDITION</span>
              </div>
              <div style={{ display: 'flex', gap: '24px' }}>
                {[
                  { label: t('footer.privacy'), key: 'privacy' },
                  { label: t('footer.terms'), key: 'terms' },
                  { label: t('footer.api'), key: 'api' },
                  { label: t('footer.support'), key: 'support' }
                ].map(l => (
                  <span key={l.key} style={{ fontSize: '11px', color: COLORS.textMuted, cursor: 'pointer' }}>{l.label.toUpperCase()}</span>
                ))}
              </div>
            </div>
          </footer>
        </div>
      </div>
    </motion.div>
      )}
    </AnimatePresence>
  );
}
