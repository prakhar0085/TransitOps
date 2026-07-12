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
  ArrowUpRight,
  TrendingUp,
  Calendar,
  Download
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
    Available: '#107c41', // Fluent Green
    'On Trip': '#0f6cbd', // Fluent Blue
    'In Shop': '#d83b01', // Fluent Orange
    Retired: '#a80000'     // Fluent Red
  };

  const getKPIList = () => {
    if (!kpis) return [];
    
    // Calculate status values dynamically
    const onTrip = charts?.statusDistribution?.['On Trip'] || 0;
    const available = kpis.availableVehicles || 0;
    const total = kpis.totalVehicles || 0;
    const maintenance = kpis.maintenanceVehicles || 0;
    
    const currentUtilization = charts?.utilizationTrend?.length > 0 
      ? charts.utilizationTrend[charts.utilizationTrend.length - 1].utilization 
      : 82;

    return [
      { label: 'Total Vehicles', value: total, icon: Truck, subtitle: 'Total units registered' },
      { label: 'Available Vehicles', value: available, icon: CheckCircle, subtitle: 'Ready for dispatch' },
      { label: 'Vehicles On Trip', value: onTrip, icon: MapPin, subtitle: 'Currently in transit' },
      { label: 'Vehicles In Maintenance', value: maintenance, icon: Wrench, subtitle: 'In shop servicing' },
      { label: 'Active Trips', value: kpis.activeTrips, icon: Activity, subtitle: 'Active dispatches' },
      { label: 'Fleet Utilization', value: `${currentUtilization}%`, icon: TrendingUp, subtitle: 'Average load utility' }
    ];
  };

  const getPieData = () => {
    if (!charts) return [];
    return Object.entries(charts.statusDistribution).map(([name, value]) => ({
      name,
      value
    })).filter(item => item.value > 0);
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Page Header (Fleet Overview) */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white md:text-3xl">
            Fleet Overview
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Monitor fleet activity, trips, maintenance, and operational performance.
          </p>
        </div>
        
        {/* Date Selector & Primary Action */}
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <Calendar className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-450 dark:text-zinc-400" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="rounded-lg border border-zinc-200 bg-white pl-8 pr-3 py-1.5 text-xs font-bold text-zinc-700 outline-none transition focus:border-zinc-800 dark:border-zinc-800 dark:bg-zinc-800 dark:text-zinc-300 cursor-pointer"
            >
              <option value="today">Today</option>
              <option value="7d">Last 7 Days</option>
              <option value="this-month">This Month</option>
              <option value="this-quarter">This Quarter</option>
            </select>
          </div>
          
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-bold text-zinc-705 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700 transition cursor-pointer shadow-sm"
          >
            <Download className="h-3.5 w-3.5" />
            Export Overview
          </button>
        </div>
      </div>

      {/* 2. Operations Filter Bar */}
      <div className="flex flex-col gap-3 ops-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-zinc-705 dark:text-zinc-300">
          <Filter className="h-4 w-4 text-zinc-500" />
          <span className="text-xs font-bold uppercase tracking-wider">Control Filter</span>
        </div>
        <div className="flex gap-2">
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-bold text-zinc-700 outline-none transition focus:border-zinc-800 dark:border-zinc-800 dark:bg-zinc-800 dark:text-zinc-400 cursor-pointer"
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
            className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-bold text-zinc-700 outline-none transition focus:border-zinc-800 dark:border-zinc-800 dark:bg-zinc-800 dark:text-zinc-400 cursor-pointer"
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

      {/* 3. Redesigned 6-KPI Grid (Uniform layout: Desktop 6 cols, Tablet 2 cols, Mobile 1 col) */}
      {loading && !kpis ? (
        <CardSkeleton />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {getKPIList().map((kpi, idx) => {
            const Icon = kpi.icon;
            return (
              <div 
                key={idx} 
                className="ops-card p-4 hover:border-zinc-400 dark:hover:border-zinc-700 transition duration-150"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                    {kpi.label}
                  </span>
                  <Icon className="h-4 w-4 text-zinc-400" />
                </div>
                <div className="mt-2.5">
                  <span className="text-2xl font-bold text-zinc-900 dark:text-white tracking-tight leading-none">
                    {kpi.value}
                  </span>
                </div>
                <div className="mt-1.5 text-[9px] text-zinc-450 dark:text-zinc-500 leading-none">
                  {kpi.subtitle}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. Analytics Grid Section */}
      {loading && !charts ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
      ) : (
        <div className="space-y-6 animate-fade-in">
          
          {/* Row 1: Fleet Utilization Trend (2/3 width) and Status Distribution (1/3 width) */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Fleet Utilization Trend chart */}
            <div className="ops-card lg:col-span-2">
              <h3 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-4">
                Fleet Utilization Trend (%)
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={charts?.utilizationTrend} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 9, fill: '#8a8886' }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 9, fill: '#8a8886' }} />
                    <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '4px' }} />
                    <Legend iconSize={10} iconType="line" wrapperStyle={{ fontSize: '10px' }} />
                    <Line 
                      type="monotone" 
                      dataKey="utilization" 
                      name="Utilization Rate (%)" 
                      stroke="#0f6cbd" 
                      strokeWidth={2} 
                      dot={{ r: 3, strokeWidth: 1 }}
                      activeDot={{ r: 5 }} 
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Fleet Status Distribution donut chart */}
            <div className="ops-card lg:col-span-1">
              <h3 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-4">
                Status Distribution
              </h3>
              <div className="h-64 flex items-center justify-center">
                {getPieData().length === 0 ? (
                  <div className="text-center text-xs text-slate-400">No data available</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={getPieData()}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {getPieData().map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={PIE_COLORS[entry.name] || '#cbd5e1'} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '6px' }} />
                      <Legend layout="horizontal" verticalAlign="bottom" align="center" iconSize={8} iconType="circle" wrapperStyle={{ fontSize: '10px', textTransform: 'uppercase' }} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>

          {/* Row 2: Operational Cost (2/3 width) and Recent Trips table (1/3 width) */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Monthly Expenses Chart */}
            <div className="ops-card lg:col-span-2">
              <h3 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-4">
                Operational Cost (INR)
              </h3>
              <div className="h-64">
                {charts?.monthlyCosts.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-slate-400">No expense records found.</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={charts?.monthlyCosts} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" vertical={false} />
                      <XAxis dataKey="month" tick={{ fontSize: 9, fill: '#8a8886' }} />
                      <YAxis tick={{ fontSize: 9, fill: '#8a8886' }} />
                      <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '4px' }} />
                      <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                      <Bar dataKey="Fuel Costs" name="Fuel" fill="#0f6cbd" radius={[2, 2, 0, 0]} />
                      <Bar dataKey="Maintenance Costs" name="Workshop" fill="#d83b01" radius={[2, 2, 0, 0]} />
                      <Bar dataKey="Other Expenses" name="Other" fill="#8a8886" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Recent Trips Table */}
            <div className="ops-card lg:col-span-1">
              <h3 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-4">
                Recent Trips
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-zinc-800 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      <th className="py-2.5 px-1">Route</th>
                      <th className="py-2.5 px-1 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-zinc-850">
                    {charts?.recentTrips.length === 0 ? (
                      <tr>
                        <td colSpan={2} className="py-6 text-center text-xs text-slate-400">
                          No trip records.
                        </td>
                      </tr>
                    ) : (
                      charts?.recentTrips.slice(0, 5).map((trip) => (
                        <tr key={trip._id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-800/10">
                          <td className="py-3 px-1">
                            <div className="font-semibold text-slate-700 dark:text-zinc-200 text-[11px] truncate max-w-[130px]">
                              {trip.source} ➔ {trip.destination}
                            </div>
                            <div className="text-[9px] text-slate-400 dark:text-zinc-500">
                              {trip.vehicle?.registrationNumber || 'No asset'} &bull; {trip.driver?.name || 'No driver'}
                            </div>
                          </td>
                          <td className="py-3 px-1 text-right">
                            <StatusBadge status={trip.status} />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Row 3: Maintenance Alerts (1/2 width) and Driver compliance Alerts (1/2 width) */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            
            {/* Maintenance Active Alerts Card */}
            <div className="ops-card">
              <h3 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-4">
                Active Maintenance Alerts
              </h3>
              <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                {charts?.maintenanceAlerts.length === 0 ? (
                  <div className="text-center py-6 text-xs text-slate-400">
                    No active maintenance logs.
                  </div>
                ) : (
                  charts?.maintenanceAlerts.map((vehicle) => (
                    <div 
                      key={vehicle._id} 
                      className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/50 p-3 dark:border-zinc-800 dark:bg-zinc-800/30"
                    >
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 dark:text-zinc-200">{vehicle.registrationNumber}</h4>
                        <p className="text-[10px] text-slate-550 dark:text-zinc-400">{vehicle.vehicleName} &bull; In Shop</p>
                      </div>
                      <span className="text-[10px] text-amber-600 font-semibold bg-amber-50 px-2 py-0.5 rounded-full dark:bg-amber-950/20 dark:text-amber-400">
                        {vehicle.region}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Compliance Alerts Card */}
            <div className="ops-card">
              <h3 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-4">
                Driver License Expiry Alerts
              </h3>
              <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                {charts?.licenseExpiryAlerts.length === 0 ? (
                  <div className="text-center py-6 text-xs text-slate-400">
                    All drivers are compliant.
                  </div>
                ) : (
                  charts?.licenseExpiryAlerts.map((alert) => (
                    <div 
                      key={alert._id} 
                      className="flex gap-3 rounded-lg border border-slate-100 bg-slate-50/50 p-3 dark:border-zinc-800 dark:bg-zinc-800/30"
                    >
                      <ShieldAlert className={`h-4 w-4 shrink-0 ${
                        alert.severity === 'Critical' ? 'text-red-500' : 'text-amber-500'
                      }`} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-slate-800 dark:text-zinc-200 truncate">{alert.name}</h4>
                          <span className={`rounded px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider ${
                            alert.severity === 'Critical' ? 'bg-red-55/10 text-red-700 dark:text-red-400' :
                            'bg-amber-55/10 text-amber-700 dark:text-amber-400'
                          }`}>
                            {alert.severity}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 dark:text-zinc-400 mt-1">
                          {alert.daysRemaining <= 0 ? 'HMV license expired!' : `Expires in ${alert.daysRemaining} days`}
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
