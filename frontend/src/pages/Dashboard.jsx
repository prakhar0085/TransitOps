import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  LineChart, 
  Line 
} from 'recharts';
import { 
  Truck, 
  MapPin, 
  Users, 
  Activity, 
  Wrench,
  CheckCircle,
  Filter,
  ShieldAlert,
  TrendingUp,
  Download,
  ChevronDown
} from 'lucide-react';
import { CardSkeleton, ChartSkeleton } from '../components/Skeletons';
import StatusBadge from '../components/StatusBadge';

const Dashboard = () => {
  const [kpis, setKpis] = useState(null);
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Filter states
  const [region, setRegion] = useState('');
  const [type, setType] = useState('');
  const [dateRange, setDateRange] = useState('this-month');

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (region) params.region = region;
      if (type) params.type = type;

      const [kpiRes, chartRes] = await Promise.all([
        axios.get('/dashboard/kpis', { params }),
        axios.get('/dashboard/charts', { params })
      ]);

      if (kpiRes.data.success && chartRes.data.success) {
        setKpis(kpiRes.data.data);
        setCharts(chartRes.data.data);
      }
    } catch (error) {
      console.error('Failed to load dashboard statistics', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [region, type]);

  const PIE_COLORS = {
    Available: '#107c41',
    'On Trip': '#0f6cbd',
    'In Shop': '#d83b01',
    Retired: '#a80000'
  };

  const getKPIList = () => {
    if (!kpis) return [];
    const onTrip = charts?.statusDistribution?.['On Trip'] || 0;
    const available = kpis.availableVehicles || 0;
    const total = kpis.totalVehicles || 0;
    const maintenance = kpis.maintenanceVehicles || 0;
    const currentUtilization = charts?.utilizationTrend?.length > 0 
      ? charts.utilizationTrend[charts.utilizationTrend.length - 1].utilization 
      : 82;

    return [
      { label: 'Total Vehicles', value: total, icon: Truck, subtitle: 'Units registered', accent: '#0f6cbd', bg: 'bg-[#0f6cbd]/8 dark:bg-[#0f6cbd]/12' },
      { label: 'Available', value: available, icon: CheckCircle, subtitle: 'Ready for dispatch', accent: '#107c41', bg: 'bg-[#107c41]/8 dark:bg-[#107c41]/12' },
      { label: 'On Trip', value: onTrip, icon: MapPin, subtitle: 'Currently in transit', accent: '#0f6cbd', bg: 'bg-[#0f6cbd]/8 dark:bg-[#0f6cbd]/12' },
      { label: 'In Maintenance', value: maintenance, icon: Wrench, subtitle: 'In shop servicing', accent: '#d83b01', bg: 'bg-[#d83b01]/8 dark:bg-[#d83b01]/12' },
      { label: 'Active Trips', value: kpis.activeTrips, icon: Activity, subtitle: 'Active dispatches', accent: '#107c41', bg: 'bg-[#107c41]/8 dark:bg-[#107c41]/12' },
      { label: 'Fleet Utilization', value: `${currentUtilization}%`, icon: TrendingUp, subtitle: 'Average load utility', accent: '#8764b8', bg: 'bg-[#8764b8]/8 dark:bg-[#8764b8]/12' }
    ];
  };

  const getPieData = () => {
    if (!charts) return [];
    return Object.entries(charts.statusDistribution).map(([name, value]) => ({
      name,
      value
    })).filter(item => item.value > 0);
  };

  // Custom tooltip for charts
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded border border-[#e0e0e0] bg-white px-3 py-2 shadow-lg dark:border-[#333333] dark:bg-[#292929]">
          <p className="text-[10px] font-semibold text-zinc-600 dark:text-zinc-400 mb-1">{label}</p>
          {payload.map((p, i) => (
            <p key={i} className="text-[11px] font-bold" style={{ color: p.color }}>
              {p.name}: {typeof p.value === 'number' && p.value > 1000 ? `₹${p.value.toLocaleString('en-IN')}` : p.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-5">
      
      {/* 1. Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-white">
            Fleet Overview
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Monitor fleet activity, trips, maintenance, and operational performance.
          </p>
        </div>
        
        {/* Controls */}
        <div className="flex items-center gap-2">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="rounded border border-[#d1d1d1] bg-white px-3 py-1.5 text-xs text-zinc-700 outline-none transition focus:border-[#0f6cbd] dark:border-[#525252] dark:bg-[#2d2d2d] dark:text-zinc-300 cursor-pointer"
          >
            <option value="today">Today</option>
            <option value="7d">Last 7 Days</option>
            <option value="this-month">This Month</option>
            <option value="this-quarter">This Quarter</option>
          </select>
          
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 rounded border border-[#d1d1d1] bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-[#f3f3f3] dark:border-[#525252] dark:bg-[#2d2d2d] dark:text-zinc-300 dark:hover:bg-[#333333] transition cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export
          </button>
        </div>
      </div>

      {/* 2. Filter Bar */}
      <div className="ops-card !py-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
            <Filter className="h-3.5 w-3.5" />
            <span className="text-[10px] font-semibold uppercase tracking-wider">Filter by</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="rounded border border-[#d1d1d1] bg-white px-3 py-1 text-xs text-zinc-700 outline-none transition focus:border-[#0f6cbd] dark:border-[#525252] dark:bg-[#2d2d2d] dark:text-zinc-300 cursor-pointer"
            >
              <option value="">All Regions</option>
              <option value="Bengaluru">Bengaluru</option>
              <option value="Mumbai">Mumbai</option>
              <option value="Delhi">Delhi</option>
              <option value="Hyderabad">Hyderabad</option>
              <option value="Pune">Pune</option>
              <option value="Chennai">Chennai</option>
            </select>

            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="rounded border border-[#d1d1d1] bg-white px-3 py-1 text-xs text-zinc-700 outline-none transition focus:border-[#0f6cbd] dark:border-[#525252] dark:bg-[#2d2d2d] dark:text-zinc-300 cursor-pointer"
            >
              <option value="">All Types</option>
              <option value="Truck">Truck</option>
              <option value="Van">Van</option>
              <option value="Container">Container</option>
              <option value="Trailer">Trailer</option>
              <option value="Three-Wheeler">Three-Wheeler</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3. KPI Cards */}
      {loading && !kpis ? (
        <CardSkeleton />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {getKPIList().map((kpi, idx) => {
            const Icon = kpi.icon;
            return (
              <div 
                key={idx} 
                className="ops-card !p-4 hover:border-zinc-300 dark:hover:border-zinc-600 transition duration-150"
              >
                <div className={`flex h-8 w-8 items-center justify-center rounded ${kpi.bg} mb-3`}>
                  <Icon className="h-4 w-4" style={{ color: kpi.accent }} />
                </div>
                <div className="text-2xl font-bold text-zinc-900 dark:text-white leading-none">
                  {kpi.value}
                </div>
                <div className="mt-1.5 text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
                  {kpi.label}
                </div>
                <div className="mt-0.5 text-[9px] text-zinc-400 dark:text-zinc-500">
                  {kpi.subtitle}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. Charts */}
      {loading && !charts ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
      ) : (
        <div className="space-y-5 animate-fade-in">
          
          {/* Row 1: Utilization Trend + Status Donut */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <div className="ops-card lg:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Fleet Utilization Trend
                </h3>
                <span className="text-[9px] font-semibold text-zinc-400 uppercase tracking-wider border border-[#e0e0e0] dark:border-[#333333] rounded px-1.5 py-0.5">%</span>
              </div>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={charts?.utilizationTrend} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e8e8e8" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 9, fill: '#8a8886' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 9, fill: '#8a8886' }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line 
                      type="monotone" 
                      dataKey="utilization" 
                      name="Utilization (%)" 
                      stroke="#0f6cbd" 
                      strokeWidth={2} 
                      dot={{ r: 3, fill: '#0f6cbd', strokeWidth: 0 }}
                      activeDot={{ r: 5, fill: '#0f6cbd' }} 
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="ops-card lg:col-span-1">
              <h3 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-4">
                Status Distribution
              </h3>
              <div className="h-56 flex items-center justify-center">
                {getPieData().length === 0 ? (
                  <div className="text-center text-xs text-zinc-400">No data available</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={getPieData()}
                        cx="50%"
                        cy="45%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {getPieData().map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={PIE_COLORS[entry.name] || '#8a8886'} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                      <Legend 
                        layout="horizontal" 
                        verticalAlign="bottom" 
                        align="center" 
                        iconSize={7} 
                        iconType="circle" 
                        wrapperStyle={{ fontSize: '9px', textTransform: 'uppercase', letterSpacing: '0.05em' }} 
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>

          {/* Row 2: Cost Chart + Recent Trips */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <div className="ops-card lg:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Operational Cost
                </h3>
                <span className="text-[9px] font-semibold text-zinc-400 uppercase tracking-wider border border-[#e0e0e0] dark:border-[#333333] rounded px-1.5 py-0.5">₹ INR</span>
              </div>
              <div className="h-56">
                {charts?.monthlyCosts.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-zinc-400">No expense records found.</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={charts?.monthlyCosts} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e8e8e8" vertical={false} />
                      <XAxis dataKey="month" tick={{ fontSize: 9, fill: '#8a8886' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 9, fill: '#8a8886' }} axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend iconSize={7} iconType="circle" wrapperStyle={{ fontSize: '9px', textTransform: 'uppercase' }} />
                      <Bar dataKey="Fuel Costs" name="Fuel" fill="#0f6cbd" radius={[2, 2, 0, 0]} maxBarSize={28} />
                      <Bar dataKey="Maintenance Costs" name="Workshop" fill="#d83b01" radius={[2, 2, 0, 0]} maxBarSize={28} />
                      <Bar dataKey="Other Expenses" name="Other" fill="#8a8886" radius={[2, 2, 0, 0]} maxBarSize={28} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="ops-card lg:col-span-1 !p-0 overflow-hidden">
              <div className="px-4 pt-4 pb-3 border-b border-[#e0e0e0] dark:border-[#333333]">
                <h3 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Recent Trips</h3>
              </div>
              <div className="divide-y divide-[#f0f0f0] dark:divide-[#2d2d2d]">
                {charts?.recentTrips.length === 0 ? (
                  <div className="py-8 text-center text-xs text-zinc-400">No trip records.</div>
                ) : (
                  charts?.recentTrips.slice(0, 5).map((trip) => (
                    <div key={trip._id} className="flex items-center justify-between px-4 py-2.5 hover:bg-[#f9f9f9] dark:hover:bg-[#2d2d2d]/40 transition-colors">
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-semibold text-zinc-800 dark:text-zinc-200 truncate">
                          {trip.source} → {trip.destination}
                        </div>
                        <div className="text-[9px] text-zinc-400 dark:text-zinc-500 mt-0.5 truncate">
                          {trip.vehicle?.registrationNumber || '—'} · {trip.driver?.name || '—'}
                        </div>
                      </div>
                      <div className="ml-3 shrink-0">
                        <StatusBadge status={trip.status} />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Row 3: Alerts */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            
            {/* Maintenance Alerts */}
            <div className="ops-card">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Active Maintenance
                </h3>
                {charts?.maintenanceAlerts.length > 0 && (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#d83b01]/10 text-[8px] font-bold text-[#d83b01]">
                    {charts.maintenanceAlerts.length}
                  </span>
                )}
              </div>
              <div className="space-y-2 max-h-52 overflow-y-auto">
                {charts?.maintenanceAlerts.length === 0 ? (
                  <div className="text-center py-6 text-xs text-zinc-400">No active maintenance logs.</div>
                ) : (
                  charts?.maintenanceAlerts.map((vehicle) => (
                    <div 
                      key={vehicle._id} 
                      className="flex items-center justify-between rounded border border-[#ebebeb] bg-[#fafafa] px-3 py-2.5 dark:border-[#333333] dark:bg-[#2d2d2d]/50"
                    >
                      <div>
                        <h4 className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">{vehicle.registrationNumber}</h4>
                        <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">{vehicle.vehicleName} · In Shop</p>
                      </div>
                      <span className="text-[9px] font-semibold text-[#d83b01] bg-[#d83b01]/8 dark:bg-[#d83b01]/15 border border-[#d83b01]/20 px-2 py-0.5 rounded">
                        {vehicle.region}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* License Expiry Alerts */}
            <div className="ops-card">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Driver License Expiry
                </h3>
                {charts?.licenseExpiryAlerts.length > 0 && (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-red-500/10 text-[8px] font-bold text-red-600 dark:text-red-400">
                    {charts.licenseExpiryAlerts.length}
                  </span>
                )}
              </div>
              <div className="space-y-2 max-h-52 overflow-y-auto">
                {charts?.licenseExpiryAlerts.length === 0 ? (
                  <div className="text-center py-6 text-xs text-zinc-400">All drivers are compliant.</div>
                ) : (
                  charts?.licenseExpiryAlerts.map((alert) => (
                    <div 
                      key={alert._id} 
                      className="flex items-start gap-2.5 rounded border border-[#ebebeb] bg-[#fafafa] px-3 py-2.5 dark:border-[#333333] dark:bg-[#2d2d2d]/50"
                    >
                      <ShieldAlert className={`h-4 w-4 mt-0.5 shrink-0 ${
                        alert.severity === 'Critical' ? 'text-red-500' : 'text-amber-500'
                      }`} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 truncate">{alert.name}</h4>
                          <span className={`shrink-0 rounded px-1.5 py-0.5 text-[8px] font-bold uppercase border ${
                            alert.severity === 'Critical' 
                              ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/30' 
                              : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30'
                          }`}>
                            {alert.severity}
                          </span>
                        </div>
                        <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                          {alert.daysRemaining <= 0 ? '⚠ License has expired' : `Expires in ${alert.daysRemaining} days`}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};

export default Dashboard;
