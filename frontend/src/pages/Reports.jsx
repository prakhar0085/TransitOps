import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  LineChart, Line, PieChart, Pie, Cell
} from 'recharts';
import { BarChart3, Download, TrendingUp, DollarSign, Fuel, Wrench } from 'lucide-react';
import { ChartSkeleton, CardSkeleton } from '../components/Skeletons';
import exportToCSV from '../utils/csvExport';
import exportToPDF from '../utils/pdfExport';

const DONUT_COLORS = ['#0f6cbd', '#d83b01', '#107c41', '#8a8886', '#a80000', '#f59e0b'];

const Reports = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/reports/analytics');
      if (res.data.success) {
        setAnalytics(res.data.data);
      }
    } catch (err) {
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAnalytics(); }, []);

  const handleExportCSV = () => {
    if (!analytics?.vehiclePerformance) return;
    exportToCSV(analytics.vehiclePerformance, 'transitops_vehicle_performance.csv');
    toast.success('Exporting vehicle performance report to CSV...');
  };

  const handleExportPDF = () => {
    if (!analytics) return;
    try {
      exportToPDF(analytics.vehiclePerformance, analytics.kpis);
      toast.success('Generating PDF report...');
    } catch (err) {
      toast.error('PDF generation failed: ' + err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">Reports & Analytics</h2>
          <p className="text-sm text-slate-500 dark:text-zinc-400">Fleet ROI, fuel efficiency, and operational cost analytics.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleExportCSV} className="flex items-center gap-2 rounded border border-[#d1d1d1] px-4 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-[#eaeaea] dark:border-[#525252] dark:text-zinc-400 dark:hover:bg-[#333333] transition cursor-pointer">
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
          <button onClick={handleExportPDF} className="flex items-center gap-2 rounded bg-[#0f6cbd] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#005a9e] shadow transition cursor-pointer">
            <Download className="h-3.5 w-3.5" /> Export PDF
          </button>
        </div>
      </div>

      {/* KPI Summary */}
      {loading ? <CardSkeleton /> : analytics && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          {[
            { label: 'Total Operational Cost', value: `₹${analytics.kpis.totalOperationalCost.toLocaleString('en-IN')}`, icon: DollarSign, color: 'text-slate-600 bg-slate-100 dark:text-zinc-300 dark:bg-[#27272a]' },
            { label: 'Total Fuel Cost', value: `₹${analytics.kpis.totalFuelCost.toLocaleString('en-IN')}`, icon: Fuel, color: 'text-indigo-600 bg-indigo-50 dark:text-indigo-400 dark:bg-indigo-950/30' },
            { label: 'Maintenance Cost', value: `₹${analytics.kpis.totalMaintenanceCost.toLocaleString('en-IN')}`, icon: Wrench, color: 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/30' },
            { label: 'Avg Fuel Efficiency', value: `${analytics.kpis.avgFuelEfficiency} km/L`, icon: TrendingUp, color: 'text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-950/30' },
            { label: 'Fleet Utilization', value: `${analytics.kpis.fleetUtilization}%`, icon: BarChart3, color: 'text-violet-600 bg-violet-50 dark:text-violet-400 dark:bg-violet-950/30' },
            { label: 'Average Vehicle ROI', value: `${analytics.kpis.avgROI}%`, icon: TrendingUp, color: analytics.kpis.avgROI >= 0 ? 'text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-950/30' : 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-950/30' },
          ].map((kpi, i) => {
            const Icon = kpi.icon;
            return (
              <div key={i} className="ops-card">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">{kpi.label}</span>
                  <div className={`rounded-xl p-2 ${kpi.color}`}><Icon className="h-4 w-4" /></div>
                </div>
                <div className="mt-3 text-xl font-extrabold text-slate-900 dark:text-white">{kpi.value}</div>
              </div>
            );
          })}
        </div>
      )}

      {/* Charts */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ChartSkeleton /><ChartSkeleton /><ChartSkeleton /><ChartSkeleton />
        </div>
      ) : analytics && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Operational Cost by Vehicle */}
          <div className="ops-card lg:col-span-2">
            <h3 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-4">Operational Cost by Vehicle</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.vehiclePerformance.slice(0, 10)} margin={{ top: 5, right: 20, left: 0, bottom: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" vertical={false} />
                  <XAxis dataKey="registrationNumber" tick={{ fontSize: 9 }} angle={-35} textAnchor="end" interval={0} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, '']} />
                  <Legend iconSize={10} />
                  <Bar dataKey="fuelCost" name="Fuel Cost" fill="#0f6cbd" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="maintenanceCost" name="Maintenance" fill="#d83b01" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="otherCost" name="Other" fill="#8a8886" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Fuel Efficiency by Vehicle */}
          <div className="ops-card">
            <h3 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-4">Fuel Efficiency by Vehicle</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.vehiclePerformance.filter(v => v.fuelEfficiency > 0).slice(0, 8)} layout="vertical" margin={{ top: 5, right: 20, left: 50, bottom: 5 }}>
                  <XAxis type="number" tick={{ fontSize: 9 }} unit=" km/L" />
                  <YAxis dataKey="registrationNumber" type="category" tick={{ fontSize: 9 }} width={80} />
                  <Tooltip formatter={(v) => [`${v} km/L`, 'Fuel Efficiency']} />
                  <Bar dataKey="fuelEfficiency" name="km/L" fill="#107c41" radius={[0, 2, 2, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Expense Distribution Donut */}
          <div className="ops-card">
            <h3 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-4">Expense Distribution</h3>
            <div className="h-64 flex items-center justify-center">
              {analytics.expenseDistribution.length === 0 ? (
                <p className="text-xs text-slate-400">No expense data available.</p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={analytics.expenseDistribution} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value" nameKey="name">
                      {analytics.expenseDistribution.map((_, i) => <Cell key={i} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, '']} />
                    <Legend layout="horizontal" verticalAlign="bottom" iconSize={10} iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Vehicle ROI Bar Chart */}
          <div className="ops-card lg:col-span-2">
            <h3 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-4">Vehicle ROI (%)</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.vehiclePerformance.slice(0, 10)} margin={{ top: 5, right: 20, left: 0, bottom: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" vertical={false} />
                  <XAxis dataKey="registrationNumber" tick={{ fontSize: 9 }} angle={-35} textAnchor="end" interval={0} />
                  <YAxis tick={{ fontSize: 10 }} unit="%" />
                  <Tooltip formatter={(v) => [`${v}%`, 'ROI']} />
                  <Bar dataKey="roi" name="ROI (%)" fill="#0f6cbd" radius={[2, 2, 0, 0]}
                    label={{ position: 'top', fontSize: 8, formatter: v => `${v}%` }} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Vehicle Performance Table */}
      {!loading && analytics && (
        <div className="ops-card overflow-hidden !p-0">
          <div className="p-5 border-b border-[#e0e0e0] dark:border-[#333333]">
            <h3 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Detailed Vehicle Performance</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider dark:bg-[#27272a]/40 border-b border-slate-100 dark:border-[#27272a]">
                <tr>
                  <th className="py-3 px-5">Vehicle</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Revenue (₹)</th>
                  <th className="py-3 px-4">Fuel Cost (₹)</th>
                  <th className="py-3 px-4">Maint. Cost (₹)</th>
                  <th className="py-3 px-4">Total Cost (₹)</th>
                  <th className="py-3 px-4">Efficiency</th>
                  <th className="py-3 px-4">ROI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#27272a] text-xs text-slate-655 dark:text-zinc-400">
                {analytics.vehiclePerformance.map(v => (
                  <tr key={v._id} className="hover:bg-slate-50/50 dark:hover:bg-[#27272a]/20">
                    <td className="py-3.5 px-5">
                      <div className="font-bold text-slate-900 dark:text-white">{v.registrationNumber}</div>
                      <div className="text-[10px] text-slate-400">{v.vehicleName}</div>
                    </td>
                    <td className="py-3.5 px-4">{v.type}</td>
                    <td className="py-3.5 px-4 font-semibold text-green-700 dark:text-green-400">₹{v.totalRevenue.toLocaleString('en-IN')}</td>
                    <td className="py-3.5 px-4">₹{v.fuelCost.toLocaleString('en-IN')}</td>
                    <td className="py-3.5 px-4">₹{v.maintenanceCost.toLocaleString('en-IN')}</td>
                    <td className="py-3.5 px-4 font-semibold">₹{v.operationalCost.toLocaleString('en-IN')}</td>
                    <td className="py-3.5 px-4 font-medium">{v.fuelEfficiency > 0 ? `${v.fuelEfficiency} km/L` : '—'}</td>
                    <td className="py-3.5 px-4">
                      <span className={`font-bold ${v.roi >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                        {v.roi}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
