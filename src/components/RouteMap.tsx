import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default icon bug
// @ts-ignore
import iconUrl from 'leaflet/dist/images/marker-icon.png';
// @ts-ignore
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({ iconUrl, shadowUrl });

interface Route {
  id: string;
  name: string;
  from: string;
  to: string;
  fromCoords: number[];
  toCoords: number[];
  distance: string;
  transitDays: number;
  baseRate: string;
  co2: string;
  service: string;
  frequency: string;
}

const CARGO_ROUTES: Route[] = [
  // India Domestic
  { id: 'R001', name: 'Hyderabad → Mumbai', from: 'HYD', to: 'BOM', fromCoords: [17.2403, 78.4294], toCoords: [19.0896, 72.8656], distance: '620 km', transitDays: 1, baseRate: '₹2.80/kg', co2: '0.12t', service: 'Express', frequency: 'Every 4h' },
  { id: 'R002', name: 'Hyderabad → Delhi', from: 'HYD', to: 'DEL', fromCoords: [17.2403, 78.4294], toCoords: [28.5562, 77.1000], distance: '1,250 km', transitDays: 1, baseRate: '₹3.10/kg', co2: '0.25t', service: 'Express', frequency: 'Every 6h' },
  { id: 'R003', name: 'Hyderabad → Bangalore', from: 'HYD', to: 'BLR', fromCoords: [17.2403, 78.4294], toCoords: [13.1986, 77.7066], distance: '500 km', transitDays: 1, baseRate: '₹2.50/kg', co2: '0.10t', service: 'Standard', frequency: 'Daily' },
  { id: 'R004', name: 'Hyderabad → Chennai', from: 'HYD', to: 'MAA', fromCoords: [17.2403, 78.4294], toCoords: [12.9941, 80.1709], distance: '520 km', transitDays: 1, baseRate: '₹2.60/kg', co2: '0.11t', service: 'Standard', frequency: 'Daily' },
  { id: 'R005', name: 'Mumbai → Delhi', from: 'BOM', to: 'DEL', fromCoords: [19.0896, 72.8656], toCoords: [28.5562, 77.1000], distance: '1,150 km', transitDays: 1, baseRate: '₹3.00/kg', co2: '0.23t', service: 'Express', frequency: 'Every 3h' },
  { id: 'R006', name: 'Delhi → Kolkata', from: 'DEL', to: 'CCU', fromCoords: [28.5562, 77.1000], toCoords: [22.6520, 88.4463], distance: '1,300 km', transitDays: 1, baseRate: '₹3.20/kg', co2: '0.26t', service: 'Standard', frequency: 'Daily' },

  // India → Middle East
  { id: 'R007', name: 'Mumbai → Dubai', from: 'BOM', to: 'DXB', fromCoords: [19.0896, 72.8656], toCoords: [25.2532, 55.3657], distance: '1,930 km', transitDays: 2, baseRate: '₹4.20/kg', co2: '0.45t', service: 'Premium', frequency: 'Every 12h' },
  { id: 'R008', name: 'Hyderabad → Dubai', from: 'HYD', to: 'DXB', fromCoords: [17.2403, 78.4294], toCoords: [25.2532, 55.3657], distance: '2,200 km', transitDays: 2, baseRate: '₹4.50/kg', co2: '0.50t', service: 'Premium', frequency: 'Daily' },
  { id: 'R009', name: 'Delhi → Abu Dhabi', from: 'DEL', to: 'AUH', fromCoords: [28.5562, 77.1000], toCoords: [24.4330, 54.6511], distance: '2,300 km', transitDays: 2, baseRate: '₹4.30/kg', co2: '0.52t', service: 'Standard', frequency: 'Daily' },
  { id: 'R010', name: 'Bangalore → Doha', from: 'BLR', to: 'DOH', fromCoords: [13.1986, 77.7066], toCoords: [25.2731, 51.6080], distance: '2,900 km', transitDays: 2, baseRate: '₹4.80/kg', co2: '0.65t', service: 'Premium', frequency: 'Daily' },

  // India → Europe
  { id: 'R011', name: 'Delhi → London', from: 'DEL', to: 'LHR', fromCoords: [28.5562, 77.1000], toCoords: [51.4775, -0.4614], distance: '6,700 km', transitDays: 5, baseRate: '₹6.80/kg', co2: '1.45t', service: 'Standard', frequency: 'Bi-weekly' },
  { id: 'R012', name: 'Mumbai → Frankfurt', from: 'BOM', to: 'FRA', fromCoords: [19.0896, 72.8656], toCoords: [50.0379, 8.5622], distance: '6,200 km', transitDays: 5, baseRate: '₹7.20/kg', co2: '1.35t', service: 'Premium', frequency: 'Weekly' },
  { id: 'R013', name: 'Bangalore → Frankfurt', from: 'BLR', to: 'FRA', fromCoords: [13.1986, 77.7066], toCoords: [50.0379, 8.5622], distance: '7,900 km', transitDays: 6, baseRate: '₹7.50/kg', co2: '1.70t', service: 'Standard', frequency: 'Weekly' },
  { id: 'R014', name: 'Delhi → Paris', from: 'DEL', to: 'CDG', fromCoords: [28.5562, 77.1000], toCoords: [49.0097, 2.5479], distance: '6,600 km', transitDays: 5, baseRate: '₹7.00/kg', co2: '1.42t', service: 'Standard', frequency: 'Bi-weekly' },

  // India → Asia Pacific
  { id: 'R015', name: 'Chennai → Singapore', from: 'MAA', to: 'SIN', fromCoords: [12.9941, 80.1709], toCoords: [1.3644, 103.9915], distance: '3,300 km', transitDays: 3, baseRate: '₹3.90/kg', co2: '0.75t', service: 'Express', frequency: 'Daily' },
  { id: 'R016', name: 'Kolkata → Tokyo', from: 'CCU', to: 'NRT', fromCoords: [22.6520, 88.4463], toCoords: [35.7647, 140.3864], distance: '5,800 km', transitDays: 4, baseRate: '₹5.60/kg', co2: '1.25t', service: 'Standard', frequency: 'Weekly' },
  { id: 'R017', name: 'Mumbai → Hong Kong', from: 'BOM', to: 'HKG', fromCoords: [19.0896, 72.8656], toCoords: [22.3080, 113.9185], distance: '4,200 km', transitDays: 3, baseRate: '₹5.00/kg', co2: '0.92t', service: 'Premium', frequency: 'Daily' },
  { id: 'R018', name: 'Bangalore → Sydney', from: 'BLR', to: 'SYD', fromCoords: [13.1986, 77.7066], toCoords: [-33.9399, 151.1753], distance: '10,200 km', transitDays: 7, baseRate: '₹8.10/kg', co2: '2.20t', service: 'Standard', frequency: 'Weekly' },

  // India → Americas
  { id: 'R019', name: 'Hyderabad → New York', from: 'HYD', to: 'JFK', fromCoords: [17.2403, 78.4294], toCoords: [40.6413, -73.7781], distance: '13,500 km', transitDays: 9, baseRate: '₹9.20/kg', co2: '2.95t', service: 'Premium', frequency: 'Weekly' },
  { id: 'R020', name: 'Pune → Toronto', from: 'PNQ', to: 'YYZ', fromCoords: [18.5822, 73.9197], toCoords: [43.6777, -79.6248], distance: '12,400 km', transitDays: 8, baseRate: '₹8.80/kg', co2: '2.70t', service: 'Standard', frequency: 'Weekly' },
  { id: 'R021', name: 'Delhi → Los Angeles', from: 'DEL', to: 'LAX', fromCoords: [28.5562, 77.1000], toCoords: [33.9425, -118.4081], distance: '13,200 km', transitDays: 9, baseRate: '₹9.50/kg', co2: '2.90t', service: 'Premium', frequency: 'Weekly' },

  // India → Africa
  { id: 'R022', name: 'Mumbai → Nairobi', from: 'BOM', to: 'NBO', fromCoords: [19.0896, 72.8656], toCoords: [-1.3192, 36.9275], distance: '4,400 km', transitDays: 3, baseRate: '₹5.20/kg', co2: '0.95t', service: 'Standard', frequency: 'Daily' },
  { id: 'R023', name: 'Delhi → Johannesburg', from: 'DEL', to: 'JNB', fromCoords: [28.5562, 77.1000], toCoords: [-26.1367, 28.2411], distance: '7,900 km', transitDays: 6, baseRate: '₹7.80/kg', co2: '1.75t', service: 'Standard', frequency: 'Weekly' },
];

interface RouteMapProps {
  activeShipment?: {
    awb: string;
    from: string;
    to: string;
    progress: number;
    status: string;
    timeline?: {
      location: string;
      status: string;
      isCompleted: boolean;
    }[];
  };
}

const RouteMap: React.FC<RouteMapProps> = ({ activeShipment }) => {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'delayed'>('all');

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [20, 0],
      zoom: 2,
      minZoom: 2,
      maxZoom: 8,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '© OpenStreetMap © CARTO',
      subdomains: 'abcd',
      maxZoom: 20,
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  const markersRef = useRef<L.LayerGroup | null>(null);
  const routesRef = useRef<L.LayerGroup | null>(null);
  const shipmentRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear previous layers
    if (markersRef.current) map.removeLayer(markersRef.current);
    if (routesRef.current) map.removeLayer(routesRef.current);
    if (shipmentRef.current) map.removeLayer(shipmentRef.current);

    markersRef.current = L.layerGroup().addTo(map);
    routesRef.current = L.layerGroup().addTo(map);
    shipmentRef.current = L.layerGroup().addTo(map);

    // Count airport occurrences
    const airportCounts: Record<string, number> = {};
    CARGO_ROUTES.forEach(route => {
      airportCounts[route.from] = (airportCounts[route.from] || 0) + 1;
      airportCounts[route.to] = (airportCounts[route.to] || 0) + 1;
    });

    // Filter routes
    const filteredRoutes = CARGO_ROUTES.filter(route => {
      if (filter === 'all') return true;
      if (filter === 'active') return route.service === 'Premium' || route.service === 'Express';
      if (filter === 'delayed') return route.id === 'R011' || route.id === 'R018';
      return true;
    });

    filteredRoutes.forEach(route => {
      const isHighlighted = activeShipment && 
        (route.from === activeShipment.from && route.to === activeShipment.to);
      const isCancelled = isHighlighted && activeShipment.status === 'Cancelled';

      // Polyline
      L.polyline([route.fromCoords as L.LatLngExpression, route.toCoords as L.LatLngExpression], {
        color: isCancelled ? '#475569' : (isHighlighted ? '#3b82f6' : '#f59e0b'),
        weight: isHighlighted ? 4 : 2,
        opacity: isCancelled ? 0.3 : (isHighlighted ? 0.8 : 0.4),
        dashArray: isCancelled ? 'none' : '8, 8',
        className: isCancelled ? '' : (isHighlighted ? 'route-line-active' : 'route-line-animated')
      }).addTo(routesRef.current!).bindPopup(generatePopupHtml(route), {
        maxWidth: 300,
        className: 'aero-popup',
        closeButton: true
      });

      // Flowing cargo animation for active routes
      if (!isCancelled && (isHighlighted || Math.random() > 0.7)) {
        L.polyline([route.fromCoords as L.LatLngExpression, route.toCoords as L.LatLngExpression], {
          color: isHighlighted ? '#3b82f6' : '#f59e0b',
          weight: isHighlighted ? 4 : 2,
          opacity: 0.6,
          dashArray: '1, 20',
          lineCap: 'round',
          className: 'cargo-flow-animation'
        }).addTo(routesRef.current!);
      }

      // Glow line
      if (!isCancelled) {
        L.polyline([route.fromCoords as L.LatLngExpression, route.toCoords as L.LatLngExpression], {
          color: isHighlighted ? '#3b82f6' : '#f59e0b',
          weight: isHighlighted ? 12 : 6,
          opacity: isHighlighted ? 0.25 : 0.1,
          className: 'route-line-glow'
        }).addTo(routesRef.current!);
      }

      // Markers
      const isOriginHub = airportCounts[route.from] >= 3;
      L.marker(route.fromCoords as L.LatLngExpression, {
        icon: L.divIcon({
          className: '',
          html: `<div style="
            width: ${isOriginHub ? '24px' : '14px'}; 
            height: ${isOriginHub ? '24px' : '14px'};
            background: ${isHighlighted ? '#3b82f6' : '#f59e0b'};
            border-radius: 50%;
            border: 2px solid white;
            box-shadow: 0 0 15px ${isHighlighted ? 'rgba(59,130,246,0.6)' : 'rgba(245,158,11,0.6)'};
            display: flex; align-items: center; justify-content: center;
            animation: pulse ${isOriginHub ? '1.5s' : '2s'} infinite;
            cursor: pointer;
          ">
            ${isOriginHub ? `<span style="color:white;font-size:9px;font-weight:bold">${airportCounts[route.from]}</span>` : ''}
          </div>`,
          iconSize: [isOriginHub ? 24 : 14, isOriginHub ? 24 : 14],
          iconAnchor: [isOriginHub ? 12 : 7, isOriginHub ? 12 : 7]
        })
      }).addTo(markersRef.current!).bindTooltip(`
        <div style="background:#0d1117;color:white;padding:6px 10px;border-radius:6px;border:1px solid rgba(255,255,255,0.1);font-size:11px;box-shadow: 0 4px 12px rgba(0,0,0,0.5)">
          <div style="color:${isHighlighted ? '#3b82f6' : '#f59e0b'};font-weight:bold;margin-bottom:2px">${route.from} STRATEGIC HUB</div>
          <div style="opacity:0.7">Capacity: ${Math.floor(Math.random() * 20 + 70)}% | Active: ${airportCounts[route.from] * 4}</div>
        </div>
      `, { direction: 'top', offset: [0, -10] });

      L.marker(route.toCoords as L.LatLngExpression, {
        icon: L.divIcon({
          className: '',
          html: `<div style="
            width: 10px; height: 10px; 
            background: white; 
            border-radius: 50%; 
            border: 2px solid ${isHighlighted ? '#3b82f6' : '#f59e0b'};
            box-shadow: 0 0 10px ${isHighlighted ? 'rgba(59,130,246,0.4)' : 'rgba(245,158,11,0.4)'};
            ${isHighlighted ? 'animation: pulse-dest 2s infinite;' : ''}
          "></div>`,
          iconSize: [10, 10],
          iconAnchor: [5, 5]
        })
      }).addTo(markersRef.current!).bindTooltip(`
        <div style="background:#0d1117;color:white;padding:4px 8px;border-radius:4px;border:1px solid rgba(255,255,255,0.1);font-size:10px">
          <b>${route.to} Destination</b>
        </div>
      `);

      // Active Shipment Dot & Checkpoints
      if (isHighlighted && activeShipment) {
        const start = route.fromCoords;
        const end = route.toCoords;
        const progress = activeShipment.progress / 100;
        const lat = start[0] + (end[0] - start[0]) * progress;
        const lng = start[1] + (end[1] - start[1]) * progress;

        L.marker([lat, lng], {
          icon: L.divIcon({
            className: '',
            html: `<div style="
              width: 28px; height: 28px;
              background: ${isCancelled ? '#475569' : '#3b82f6'};
              border-radius: 50%;
              border: 3px solid white;
              box-shadow: 0 0 25px ${isCancelled ? 'rgba(71,85,105,0.5)' : 'rgba(59, 130, 246, 1)'};
              display: flex; align-items: center; justify-content: center;
              animation: ${isCancelled ? 'none' : 'pulse-blue 1.5s infinite'};
              z-index: 1000;
              filter: ${isCancelled ? 'grayscale(1)' : 'none'};
            ">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
            </div>`,
            iconSize: [28, 28],
            iconAnchor: [14, 14]
          })
        }).addTo(shipmentRef.current!).bindTooltip(`
          <div style="background:#0d1117;color:white;padding:12px;border-radius:14px;border:1px solid ${isCancelled ? '#475569' : '#3b82f6'};font-family:Inter;box-shadow: 0 12px 32px rgba(0,0,0,0.7);min-width:180px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
              <div style="font-size:10px;color:${isCancelled ? '#ef4444' : '#3b82f6'};font-weight:bold;letter-spacing:0.1em">${isCancelled ? 'CANCELLED' : 'LIVE TRACKING'}</div>
              <div style="font-size:10px;color:rgba(255,255,255,0.4)">${activeShipment.progress.toFixed(0)}%</div>
            </div>
            <div style="font-size:14px;font-weight:bold;margin:2px 0">${activeShipment.awb}</div>
            <div style="font-size:11px;color:rgba(255,255,255,0.6);margin-bottom:10px">${activeShipment.from} → ${activeShipment.to}</div>
            ${!isCancelled ? `
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">
              <div style="font-size:9px;color:rgba(255,255,255,0.4)">ETA: <span style="color:white;font-weight:bold">2h 14m</span></div>
              <div style="font-size:9px;color:rgba(255,255,255,0.4)">SPD: <span style="color:white;font-weight:bold">840 km/h</span></div>
            </div>
            ` : ''}
            <div style="height:4px;background:rgba(255,255,255,0.1);border-radius:2px;overflow:hidden">
              <div style="width:${activeShipment.progress}%;height:100%;background:${isCancelled ? '#ef4444' : '#3b82f6'};box-shadow: 0 0 8px ${isCancelled ? '#ef4444' : '#3b82f6'}"></div>
            </div>
          </div>
        `, { permanent: true, direction: 'top', offset: [0, -25], className: 'custom-tooltip' });

        if (activeShipment.timeline) {
          activeShipment.timeline.forEach((cp, idx) => {
            const cpProgress = (idx + 1) / (activeShipment.timeline?.length || 1);
            const cpLat = start[0] + (end[0] - start[0]) * cpProgress * 0.9;
            const cpLng = start[1] + (end[1] - start[1]) * cpProgress * 0.9;

            L.marker([cpLat, cpLng], {
              icon: L.divIcon({
                className: '',
                html: `<div style="
                  width: 12px; height: 12px;
                  background: ${cp.isCompleted ? '#10b981' : '#1e293b'};
                  border-radius: 50%;
                  border: 2px solid white;
                  box-shadow: 0 0 8px ${cp.isCompleted ? 'rgba(16,185,129,0.6)' : 'rgba(0,0,0,0.3)'};
                  transition: all 0.3s ease;
                "></div>`,
                iconSize: [12, 12],
                iconAnchor: [6, 6]
              })
            }).addTo(shipmentRef.current!).bindTooltip(`
              <div style="background:#0d1117;color:white;padding:6px 10px;border-radius:6px;border:1px solid ${cp.isCompleted ? '#10b981' : 'rgba(255,255,255,0.1)'};font-size:11px">
                <div style="font-weight:bold;color:${cp.isCompleted ? '#10b981' : '#94a3b8'}">${cp.location}</div>
                <div style="font-size:9px;opacity:0.6">${cp.status}</div>
              </div>
            `);
          });
        }
      }
    });

    // Auto-zoom to active shipment
    if (activeShipment) {
      const activeRoute = CARGO_ROUTES.find(r => r.from === activeShipment.from && r.to === activeShipment.to);
      if (activeRoute) {
        map.flyTo(activeRoute.fromCoords as L.LatLngExpression, 4, { animate: true, duration: 2 });
      }
    }
  }, [activeShipment, filter]);

  const generatePopupHtml = (route: Route) => `
    <div style="
      background: #0d1117;
      border: 1px solid rgba(245,158,11,0.4);
      border-radius: 16px;
      padding: 20px;
      min-width: 280px;
      font-family: 'Inter', sans-serif;
      color: white;
      box-shadow: 0 20px 50px rgba(0,0,0,0.9);
    ">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
        <div style="display:flex;align-items:center;gap:8px">
          <div style="width:8px;height:8px;background:#f59e0b;border-radius:50%;box-shadow:0 0 8px #f59e0b"></div>
          <div style="color:#f59e0b;font-size:11px;letter-spacing:0.1em;font-weight:800;text-transform:uppercase">
            Network Node ${route.id}
          </div>
        </div>
        <div style="background:rgba(245,158,11,0.1);color:#f59e0b;font-size:10px;padding:3px 10px;border-radius:6px;border:1px solid rgba(245,158,11,0.3);font-weight:700">
          ${route.service}
        </div>
      </div>
      
      <div style="font-size:22px;font-weight:800;margin-bottom:20px;display:flex;align-items:center;gap:12px">
        <span style="letter-spacing:-0.02em">${route.from}</span>
        <div style="flex:1;height:1px;background:linear-gradient(90deg, transparent, rgba(245,158,11,0.5), transparent);position:relative">
          <div style="position:absolute;top:-4px;left:50%;transform:translateX(-50%);color:#f59e0b">✈</div>
        </div>
        <span style="letter-spacing:-0.02em">${route.to}</span>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px">
        <div style="background:rgba(255,255,255,0.03);padding:10px;border-radius:10px;border:1px solid rgba(255,255,255,0.05)">
          <div style="font-size:9px;color:rgba(255,255,255,0.4);margin-bottom:4px;text-transform:uppercase;letter-spacing:0.05em">Distance</div>
          <div style="font-size:13px;font-weight:700">${route.distance}</div>
        </div>
        <div style="background:rgba(255,255,255,0.03);padding:10px;border-radius:10px;border:1px solid rgba(255,255,255,0.05)">
          <div style="font-size:9px;color:rgba(255,255,255,0.4);margin-bottom:4px;text-transform:uppercase;letter-spacing:0.05em">Transit</div>
          <div style="font-size:13px;font-weight:700">${route.transitDays} Day(s)</div>
        </div>
        <div style="background:rgba(255,255,255,0.03);padding:10px;border-radius:10px;border:1px solid rgba(255,255,255,0.05)">
          <div style="font-size:9px;color:rgba(255,255,255,0.4);margin-bottom:4px;text-transform:uppercase;letter-spacing:0.05em">Base Rate</div>
          <div style="font-size:13px;font-weight:700;color:#f59e0b">${route.baseRate}</div>
        </div>
        <div style="background:rgba(255,255,255,0.03);padding:10px;border-radius:10px;border:1px solid rgba(255,255,255,0.05)">
          <div style="font-size:9px;color:rgba(255,255,255,0.4);margin-bottom:4px;text-transform:uppercase;letter-spacing:0.05em">CO2 Impact</div>
          <div style="font-size:13px;font-weight:700;color:#10b981">${route.co2}</div>
        </div>
      </div>

      <div style="font-size:11px;color:rgba(255,255,255,0.5);margin-bottom:20px;display:flex;align-items:center;gap:8px;background:rgba(16,185,129,0.05);padding:8px;border-radius:8px;border:1px solid rgba(16,185,129,0.1)">
        <span style="width:6px;height:6px;background:#10b981;border-radius:50%;box-shadow:0 0 6px #10b981"></span>
        <span>Next Departure: <b>${route.frequency}</b></span>
      </div>

      <button onclick="window.dispatchEvent(new CustomEvent('book-route', { detail: '${route.id}' }))" style="
        background: linear-gradient(135deg, #f59e0b, #d97706);
        color: black;
        border: none;
        padding: 12px 16px;
        border-radius: 10px;
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
        width: 100%;
        letter-spacing: 0.05em;
        transition: all 0.3s ease;
        box-shadow: 0 4px 15px rgba(245,158,11,0.3);
      ">INITIATE BOOKING</button>
    </div>
  `;

  return (
    <div style={{ animation: 'fadeInUp 400ms ease', position: 'relative', height: '100%' }}>
      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(245,158,11,0.4); }
          70% { transform: scale(1.1); box-shadow: 0 0 0 10px rgba(245,158,11,0); }
          100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(245,158,11,0); }
        }
        @keyframes pulse-blue {
          0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(59,130,246,0.6); }
          70% { transform: scale(1.2); box-shadow: 0 0 0 15px rgba(59,130,246,0); }
          100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(59,130,246,0); }
        }
        @keyframes pulse-green {
          0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(16,185,129,0.4); }
          70% { transform: scale(1.2); box-shadow: 0 0 0 10px rgba(16,185,129,0); }
          100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(16,185,129,0); }
        }
        @keyframes pulse-dest {
          0% { transform: scale(1); opacity: 1; }
          50% { transform: scale(2); opacity: 0; }
          100% { transform: scale(1); opacity: 0; }
        }
        @keyframes dash-flow {
          from { stroke-dashoffset: 0; }
          to { stroke-dashoffset: -100; }
        }
        @keyframes cargo-flow {
          from { stroke-dashoffset: 100; }
          to { stroke-dashoffset: 0; }
        }
        @keyframes scan-line {
          0% { top: -10%; opacity: 0; }
          10% { opacity: 0.5; }
          90% { opacity: 0.5; }
          100% { top: 110%; opacity: 0; }
        }
        @keyframes ping {
          0% { transform: scale(0.5); opacity: 0.8; }
          100% { transform: scale(2.5); opacity: 0; }
        }
        @keyframes rotate-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .route-line-animated {
          animation: dash-flow 3s linear infinite;
          outline: none;
          transition: all 0.3s ease;
          filter: drop-shadow(0 0 2px rgba(245,158,11,0.3));
        }
        .route-line-active {
          animation: dash-flow 1.5s linear infinite;
          stroke-width: 4px !important;
          filter: drop-shadow(0 0 5px rgba(59,130,246,0.5));
        }
        .cargo-flow-animation {
          animation: cargo-flow 2s linear infinite;
          pointer-events: none;
        }
        .route-line-glow {
          filter: blur(6px);
          pointer-events: none;
        }
        .route-line-animated:hover {
          animation-duration: 1s;
          stroke-width: 5px !important;
          stroke-opacity: 1 !important;
          stroke: #fbbf24 !important;
          filter: drop-shadow(0 0 10px rgba(245,158,11,0.8));
          cursor: pointer;
        }
        .aero-popup .leaflet-popup-content-wrapper {
          background: transparent;
          box-shadow: none;
          padding: 0;
        }
        .aero-popup .leaflet-popup-tip {
          background: #0d1117;
          border: 1px solid rgba(245,158,11,0.4);
        }
        .aero-popup .leaflet-popup-content {
          margin: 0;
          width: auto !important;
        }
        .custom-tooltip {
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
        }
        .custom-tooltip::before {
          display: none !important;
        }
        .scan-line-overlay {
          position: absolute;
          left: 0;
          width: 100%;
          height: 2px;
          background: linear-gradient(90deg, transparent, rgba(245,158,11,0.4), transparent);
          box-shadow: 0 0 15px rgba(245,158,11,0.6);
          z-index: 405;
          pointer-events: none;
          animation: scan-line 8s linear infinite;
        }
        .ping-ring {
          position: absolute;
          width: 40px;
          height: 40px;
          border: 1px solid rgba(245,158,11,0.6);
          border-radius: 50%;
          pointer-events: none;
          animation: ping 2s ease-out infinite;
        }
      `}</style>

      {!activeShipment && (
        <div style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <div style={{ width: '3px', height: '18px', background: '#f59e0b', borderRadius: '2px' }}></div>
            <span style={{ color: '#f59e0b', fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 800 }}>
              Global Logistics Network
            </span>
          </div>
          <div className="flex justify-between items-end">
            <div>
              <h2 style={{ fontSize: '28px', fontWeight: 800, color: 'white', margin: 0, letterSpacing: '-0.02em' }}>
                Operational Route Map
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', marginTop: '6px' }}>
                Real-time visualization of 23 strategic cargo corridors across 4 continents.
              </p>
            </div>
            
            {/* Layer Controls */}
            <div className="flex gap-2 bg-white/5 p-1 rounded-xl border border-white/10 backdrop-blur-sm">
              {(['all', 'active', 'delayed'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${
                    filter === f ? 'bg-orange-500 text-black shadow-lg shadow-orange-500/20' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
            {[
              { label: 'Routes', value: '23' },
              { label: 'Continents', value: '4' },
              { label: 'Hubs', value: '18' },
              { label: 'Max Range', value: '13,500 km' }
            ].map((stat, i) => (
              <div key={i} style={{
                background: 'rgba(245,158,11,0.05)',
                border: '1px solid rgba(245,158,11,0.15)',
                borderRadius: '10px',
                padding: '10px 20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '2px'
              }}>
                <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{stat.label}</span>
                <span style={{ fontSize: '14px', color: '#f59e0b', fontWeight: 800 }}>{stat.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div 
        ref={containerRef} 
        style={{ 
          height: activeShipment ? '100%' : 'calc(100vh - 140px)', 
          width: '100%', 
          borderRadius: activeShipment ? '0' : '24px', 
          border: activeShipment ? 'none' : '1px solid rgba(245,158,11,0.2)', 
          overflow: 'hidden',
          background: '#070c14',
          position: 'relative',
          boxShadow: activeShipment ? 'none' : '0 20px 50px rgba(0,0,0,0.5)'
        }} 
      >
        {/* Animated Scan Line */}
        <div className="scan-line-overlay"></div>

        {/* Tech Overlay Grid */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          pointerEvents: 'none',
          zIndex: 400,
          background: `
            linear-gradient(rgba(18, 24, 38, 0) 0%, rgba(18, 24, 38, 0.1) 50%, rgba(18, 24, 38, 0) 100%),
            linear-gradient(90deg, rgba(255, 255, 255, 0.015) 1px, transparent 1px),
            linear-gradient(rgba(255, 255, 255, 0.015) 1px, transparent 1px)
          `,
          backgroundSize: '100% 100%, 50px 50px, 50px 50px',
          opacity: 0.6
        }}></div>

        {/* System Status Overlay */}
        <div style={{
          position: 'absolute',
          top: '20px',
          right: '20px',
          zIndex: 401,
          background: 'rgba(13, 17, 23, 0.85)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '12px',
          padding: '12px 16px',
          width: '200px',
          pointerEvents: 'none',
          boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
          fontFamily: 'Inter, sans-serif',
          animation: 'fadeInRight 0.5s ease-out'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
            <div style={{ width: '6px', height: '6px', background: '#10b981', borderRadius: '50%', animation: 'pulse-green 2s infinite' }}></div>
            <span style={{ fontSize: '10px', color: 'white', fontWeight: 800, letterSpacing: '0.05em', textTransform: 'uppercase' }}>System Operational</span>
          </div>
          <div style={{ spaceY: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.4)' }}>LATENCY</span>
              <span style={{ fontSize: '9px', color: '#10b981', fontWeight: 700 }}>24ms</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.4)' }}>UPTIME</span>
              <span style={{ fontSize: '9px', color: 'white', fontWeight: 700 }}>99.98%</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.4)' }}>NODES</span>
              <span style={{ fontSize: '9px', color: 'white', fontWeight: 700 }}>18 Active</span>
            </div>
          </div>
        </div>

        {/* Compass / HUD element */}
        <div style={{
          position: 'absolute',
          bottom: '20px',
          right: '20px',
          zIndex: 401,
          pointerEvents: 'none',
          opacity: 0.6,
          animation: 'fadeInUp 0.8s ease-out'
        }}>
          <svg width="80" height="80" viewBox="0 0 100 100" style={{ animation: 'rotate-slow 20s linear infinite' }}>
            <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(245,158,11,0.3)" strokeWidth="1" strokeDasharray="2,2" />
            <circle cx="50" cy="50" r="35" fill="none" stroke="rgba(245,158,11,0.2)" strokeWidth="0.5" />
            <path d="M50 10 L50 20 M90 50 L80 50 M50 90 L50 80 M10 50 L20 50" stroke="#f59e0b" strokeWidth="2" />
            <text x="50" y="40" textAnchor="middle" fill="#f59e0b" fontSize="8" fontWeight="bold" style={{ transform: 'rotate(-rotate-slow)' }}>N</text>
          </svg>
        </div>
      </div>
    </div>
  );
};

export default RouteMap;
