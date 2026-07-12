import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Fuel, DollarSign, TrendingDown, ChevronLeft, ChevronRight, Plus, X, Trash2, Edit } from 'lucide-react';
import { TableSkeleton } from '../components/Skeletons';
import { useAuth } from '../context/AuthContext';
import ConfirmDialog from '../components/ConfirmDialog';
import exportToCSV from '../utils/csvExport';
import StatusBadge from '../components/StatusBadge';

const MOCK_FUEL_CARDS = [
  { id: '1', cardNumber: '•••• •••• •••• 4829', cardProvider: 'HDFC Fleet', vehicle: 'KA-03-ME-1234', limit: 50000, spent: 34120, status: 'Active', expiry: '12/29' },
  { id: '2', cardNumber: '•••• •••• •••• 7731', cardProvider: 'ICICI FastFuel', vehicle: 'MH-12-PQ-9082', limit: 75000, spent: 58200, status: 'Active', expiry: '08/28' },
  { id: '3', cardNumber: '•••• •••• •••• 9921', cardProvider: 'HPCL FleetCard', vehicle: 'DL-01-AB-5678', limit: 40000, spent: 40000, status: 'Suspended', expiry: '05/27' },
  { id: '4', cardNumber: '•••• •••• •••• 1045', cardProvider: 'IOCL XtraPower', vehicle: 'TS-09-EX-4321', limit: 60000, spent: 12500, status: 'Active', expiry: '10/30' },
];

const FuelExpenses = () => {
  const { user } = useAuth();
  const isFinance = user?.role === 'Financial Analyst';

  // Tab
  const [activeTab, setActiveTab] = useState('expenses');

  // Expenses
  const [expenses, setExpenses] = useState([]);
  const [expSummary, setExpSummary] = useState({ totalExpenses: 0, fuelExpenses: 0, maintenanceExpenses: 0, otherExpenses: 0 });
  const [expLoading, setExpLoading] = useState(true);
  const [expPage, setExpPage] = useState(1);
  const [expPagination, setExpPagination] = useState({ pages: 1 });
  const [expCategory, setExpCategory] = useState('');

  // Fuel Logs
  const [fuelLogs, setFuelLogs] = useState([]);
  const [fuelLoading, setFuelLoading] = useState(true);
  const [fuelPage, setFuelPage] = useState(1);
  const [fuelPagination, setFuelPagination] = useState({ pages: 1 });

  // Vehicles for dropdowns
  const [vehicles, setVehicles] = useState([]);

  // Expense Form
  const [expFormOpen, setExpFormOpen] = useState(false);
  const [expFormData, setExpFormData] = useState({ vehicle: '', category: 'Toll', description: '', amount: '', date: new Date().toISOString().split('T')[0] });

  // Confirm
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, title: '', message: '', onConfirm: () => {}, type: 'danger' });

  const fetchExpenses = async () => {
    setExpLoading(true);
    try {
      const res = await axios.get('/expenses', { params: { page: expPage, limit: 10, category: expCategory } });
      if (res.data.success) {
        setExpenses(res.data.data.expenses);
        setExpSummary(res.data.data.summary);
        setExpPagination(res.data.data.pagination);
      }
    } catch { toast.error('Failed to load expenses'); }
    finally { setExpLoading(false); }
  };

  const fetchFuelLogs = async () => {
    setFuelLoading(true);
    try {
      const res = await axios.get('/fuel', { params: { page: fuelPage, limit: 10 } });
      if (res.data.success) {
        setFuelLogs(res.data.data.logs);
        setFuelPagination(res.data.data.pagination);
      }
    } catch { toast.error('Failed to load fuel logs'); }
    finally { setFuelLoading(false); }
  };

  const fetchVehicles = async () => {
    try {
      const res = await axios.get('/vehicles', { params: { limit: 100 } });
      setVehicles(res.data.data?.vehicles || []);
    } catch {}
  };

  useEffect(() => { fetchExpenses(); }, [expPage, expCategory]);
  useEffect(() => { fetchFuelLogs(); }, [fuelPage]);
  useEffect(() => { fetchVehicles(); }, []);

  const handleAddExpense = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/expenses', expFormData);
      toast.success('Expense recorded successfully.');
      setExpFormOpen(false);
      fetchExpenses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add expense');
    }
  };

  const handleDeleteExpense = (id) => {
    setConfirmDialog({
      isOpen: true, title: 'Delete Expense', type: 'danger',
      message: 'Are you sure you want to delete this expense record? This cannot be undone.',
      onConfirm: async () => {
        try {
          await axios.delete(`/expenses/${id}`);
          toast.success('Expense deleted.');
          setConfirmDialog(prev => ({ ...prev, isOpen: false }));
          fetchExpenses();
        } catch (err) {
          toast.error('Failed to delete expense');
          setConfirmDialog(prev => ({ ...prev, isOpen: false }));
        }
      }
    });
  };

  const handleExportExpenses = () => {
    exportToCSV(expenses, 'transitops_expenses.csv');
    toast.success('Exporting expenses to CSV...');
  };

  const CATEGORY_STYLES = {
    Fuel: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400',
    Maintenance: 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400',
    Repair: 'bg-orange-50 text-orange-700 dark:bg-orange-950/30 dark:text-orange-400',
    Toll: 'bg-purple-50 text-purple-700 dark:bg-purple-950/30 dark:text-purple-400',
    Insurance: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400',
    Other: 'bg-slate-100 text-slate-700 dark:bg-[#27272a] dark:text-zinc-400',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">Fuel Logs & Expense Ledger</h2>
          <p className="text-sm text-slate-500 dark:text-zinc-400">Track fuel fills, operational costs, and fleet-level expense patterns.</p>
        </div>
        {isFinance && (
          <button onClick={() => { setExpFormData({ vehicle: '', category: 'Toll', description: '', amount: '', date: new Date().toISOString().split('T')[0] }); setExpFormOpen(true); }}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 shadow transition cursor-pointer">
            <Plus className="h-4 w-4" /> Add Expense
          </button>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Total Expenses', value: expSummary.totalExpenses, icon: DollarSign, color: 'text-slate-600 bg-slate-100 dark:text-zinc-300 dark:bg-[#27272a]' },
          { label: 'Fuel Expenses', value: expSummary.fuelExpenses, icon: Fuel, color: 'text-indigo-600 bg-indigo-50 dark:text-indigo-400 dark:bg-indigo-950/30' },
          { label: 'Maintenance', value: expSummary.maintenanceExpenses, icon: TrendingDown, color: 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/30' },
          { label: 'Other', value: expSummary.otherExpenses, icon: DollarSign, color: 'text-purple-600 bg-purple-50 dark:text-purple-400 dark:bg-purple-950/30' },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#27272a] dark:bg-[#18181b]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">{card.label}</span>
                <div className={`rounded-xl p-2 ${card.color}`}><Icon className="h-4 w-4" /></div>
              </div>
              <div className="mt-3 text-xl font-extrabold text-slate-900 dark:text-white">
                ₹{card.value.toLocaleString('en-IN')}
              </div>
            </div>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 w-fit dark:border-[#27272a] dark:bg-[#18181b]">
        {['expenses', 'fuel', 'cards'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`rounded-lg px-4 py-1.5 text-xs font-bold transition cursor-pointer ${activeTab === tab ? 'bg-white text-slate-800 shadow dark:bg-[#27272a] dark:text-zinc-200' : 'text-slate-500 hover:text-slate-700 dark:text-zinc-500 dark:hover:text-slate-300'}`}>
            {tab === 'expenses' ? 'All Expenses' : tab === 'fuel' ? 'Fuel Logs' : 'Fuel Cards'}
          </button>
        ))}
      </div>

      {/* Expenses Tab */}
      {activeTab === 'expenses' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3 items-center justify-between">
            <select value={expCategory} onChange={e => setExpCategory(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none dark:border-[#27272a] dark:bg-[#27272a] dark:text-zinc-300">
              <option value="">All Categories</option>
              {['Fuel', 'Maintenance', 'Toll', 'Insurance', 'Repair', 'Other'].map(c => <option key={c}>{c}</option>)}
            </select>
            <button onClick={handleExportExpenses} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-[#27272a] dark:text-zinc-400 dark:hover:bg-[#27272a] transition cursor-pointer">
              Export CSV
            </button>
          </div>

          {expLoading ? <TableSkeleton cols={6} /> : (
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden dark:border-[#27272a] dark:bg-[#18181b]">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider dark:bg-[#27272a]/40 border-b border-slate-100 dark:border-[#27272a]">
                    <tr>
                      <th className="py-3.5 px-5">Vehicle</th>
                      <th className="py-3.5 px-4">Category</th>
                      <th className="py-3.5 px-4">Description</th>
                      <th className="py-3.5 px-4">Amount (₹)</th>
                      <th className="py-3.5 px-4">Date</th>
                      {isFinance && <th className="py-3.5 px-5 text-right">Actions</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#27272a] text-xs text-slate-600 dark:text-zinc-400">
                    {expenses.map(exp => (
                      <tr key={exp._id} className="hover:bg-slate-50/50 dark:hover:bg-[#27272a]/20">
                        <td className="py-4 px-5">
                          <div className="font-bold text-slate-900 dark:text-white">{exp.vehicle?.registrationNumber}</div>
                          <div className="text-[10px] text-slate-400">{exp.vehicle?.vehicleName}</div>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${CATEGORY_STYLES[exp.category] || ''}`}>{exp.category}</span>
                        </td>
                        <td className="py-4 px-4 max-w-[200px] truncate">{exp.description}</td>
                        <td className="py-4 px-4 font-bold text-slate-800 dark:text-zinc-200">₹{exp.amount?.toLocaleString('en-IN')}</td>
                        <td className="py-4 px-4">{new Date(exp.date).toLocaleDateString()}</td>
                        {isFinance && (
                          <td className="py-4 px-5 text-right">
                            <button onClick={() => handleDeleteExpense(exp._id)} className="rounded p-1 text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20"><Trash2 className="h-4 w-4" /></button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {expPagination.pages > 1 && (
                <div className="flex items-center justify-between border-t border-slate-100 px-6 py-3 dark:border-[#27272a]">
                  <span className="text-xs text-slate-500">Page {expPage} of {expPagination.pages}</span>
                  <div className="flex gap-2">
                    <button disabled={expPage === 1} onClick={() => setExpPage(p => p - 1)} className="rounded-lg border border-slate-200 p-1.5 disabled:opacity-40 dark:border-[#27272a]"><ChevronLeft className="h-4 w-4" /></button>
                    <button disabled={expPage === expPagination.pages} onClick={() => setExpPage(p => p + 1)} className="rounded-lg border border-slate-200 p-1.5 disabled:opacity-40 dark:border-[#27272a]"><ChevronRight className="h-4 w-4" /></button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Fuel Logs Tab */}
      {activeTab === 'fuel' && (
        <div>
          {fuelLoading ? <TableSkeleton cols={6} /> : (
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden dark:border-[#27272a] dark:bg-[#18181b]">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider dark:bg-[#27272a]/40 border-b border-slate-100 dark:border-[#27272a]">
                    <tr>
                      <th className="py-3.5 px-5">Vehicle</th>
                      <th className="py-3.5 px-4">Trip</th>
                      <th className="py-3.5 px-4">Liters</th>
                      <th className="py-3.5 px-4">Total Cost (₹)</th>
                      <th className="py-3.5 px-4">Price/Liter</th>
                      <th className="py-3.5 px-4">Odometer</th>
                      <th className="py-3.5 px-4">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#27272a] text-xs text-slate-600 dark:text-zinc-400">
                    {fuelLogs.map(log => (
                      <tr key={log._id} className="hover:bg-slate-50/50 dark:hover:bg-[#27272a]/20">
                        <td className="py-4 px-5">
                          <div className="font-bold text-slate-900 dark:text-white">{log.vehicle?.registrationNumber}</div>
                          <div className="text-[10px] text-slate-400">{log.vehicle?.vehicleName}</div>
                        </td>
                        <td className="py-4 px-4 font-medium">{log.trip?.tripId || '—'}</td>
                        <td className="py-4 px-4 font-semibold">{log.liters}L</td>
                        <td className="py-4 px-4 font-bold text-slate-800 dark:text-zinc-200">₹{log.cost?.toLocaleString('en-IN')}</td>
                        <td className="py-4 px-4">₹{log.fuelPricePerLiter}/L</td>
                        <td className="py-4 px-4">{log.odometer?.toLocaleString('en-IN')} km</td>
                        <td className="py-4 px-4">{new Date(log.date).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {fuelPagination.pages > 1 && (
                <div className="flex items-center justify-between border-t border-slate-100 px-6 py-3 dark:border-[#27272a]">
                  <span className="text-xs text-slate-500">Page {fuelPage} of {fuelPagination.pages}</span>
                  <div className="flex gap-2">
                    <button disabled={fuelPage === 1} onClick={() => setFuelPage(p => p - 1)} className="rounded-lg border border-slate-200 p-1.5 disabled:opacity-40 dark:border-[#27272a]"><ChevronLeft className="h-4 w-4" /></button>
                    <button disabled={fuelPage === fuelPagination.pages} onClick={() => setFuelPage(p => p + 1)} className="rounded-lg border border-slate-200 p-1.5 disabled:opacity-40 dark:border-[#27272a]"><ChevronRight className="h-4 w-4" /></button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Fuel Cards Tab */}
      {activeTab === 'cards' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 text-left">
          {MOCK_FUEL_CARDS.map(card => (
            <div key={card.id} className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-zinc-800 to-zinc-950 p-5 text-white shadow-lg border border-zinc-700/50 flex flex-col justify-between h-44">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[9px] font-semibold text-zinc-400 uppercase tracking-wider">{card.cardProvider}</p>
                  <p className="mt-1 font-mono text-sm tracking-widest">{card.cardNumber}</p>
                </div>
                <StatusBadge status={card.status} />
              </div>
              <div>
                <p className="text-[9px] text-zinc-400">Assigned Vehicle</p>
                <p className="text-xs font-semibold text-zinc-200">{card.vehicle}</p>
              </div>
              <div className="pt-2 border-t border-zinc-800/80 flex justify-between items-center text-[10px]">
                <div>
                  <p className="text-[8px] text-zinc-500">Limit Utilization</p>
                  <p className="font-semibold text-zinc-300">₹{card.spent.toLocaleString('en-IN')} / ₹{card.limit.toLocaleString('en-IN')}</p>
                </div>
                <div className="w-16 bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${card.status === 'Suspended' ? 'bg-red-500' : card.spent >= card.limit ? 'bg-amber-500' : 'bg-indigo-500'}`} style={{ width: `${Math.min(100, (card.spent / card.limit) * 100)}%` }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Expense Form */}
      {expFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setExpFormOpen(false)} />
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-[#18181b] border border-slate-200 dark:border-[#27272a] z-10">
            <button onClick={() => setExpFormOpen(false)} className="absolute right-4 top-4 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"><X className="h-5 w-5" /></button>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-5">Add Expense</h3>
            <form onSubmit={handleAddExpense} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 dark:text-zinc-400 uppercase mb-1">Vehicle *</label>
                <select required value={expFormData.vehicle} onChange={e => setExpFormData({ ...expFormData, vehicle: e.target.value })} className="w-full rounded-lg border border-slate-200 py-2 px-3 outline-none focus:border-indigo-500 dark:border-[#27272a] dark:bg-[#27272a] dark:text-white">
                  <option value="">Select Vehicle</option>
                  {vehicles.map(v => <option key={v._id} value={v._id}>{v.registrationNumber} – {v.vehicleName}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 uppercase mb-1">Category *</label>
                  <select value={expFormData.category} onChange={e => setExpFormData({ ...expFormData, category: e.target.value })} className="w-full rounded-lg border border-slate-200 py-2 px-3 outline-none focus:border-indigo-500 dark:border-[#27272a] dark:bg-[#27272a] dark:text-white">
                    {['Fuel', 'Maintenance', 'Toll', 'Insurance', 'Repair', 'Other'].map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 uppercase mb-1">Amount (₹) *</label>
                  <input required type="number" value={expFormData.amount} onChange={e => setExpFormData({ ...expFormData, amount: e.target.value })} className="w-full rounded-lg border border-slate-200 py-2 px-3 outline-none focus:border-indigo-500 dark:border-[#27272a] dark:bg-[#27272a] dark:text-white" />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-zinc-400 uppercase mb-1">Description *</label>
                <input required type="text" value={expFormData.description} onChange={e => setExpFormData({ ...expFormData, description: e.target.value })} placeholder="Brief description..." className="w-full rounded-lg border border-slate-200 py-2 px-3 outline-none focus:border-indigo-500 dark:border-[#27272a] dark:bg-[#27272a] dark:text-white" />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-zinc-400 uppercase mb-1">Date *</label>
                <input required type="date" value={expFormData.date} onChange={e => setExpFormData({ ...expFormData, date: e.target.value })} className="w-full rounded-lg border border-slate-200 py-2 px-3 outline-none focus:border-indigo-500 dark:border-[#27272a] dark:bg-[#27272a] dark:text-white" />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setExpFormOpen(false)} className="rounded-lg border border-slate-200 px-4 py-2 hover:bg-slate-50 dark:border-[#27272a] cursor-pointer">Cancel</button>
                <button type="submit" className="rounded-lg bg-indigo-600 text-white px-4 py-2 hover:bg-indigo-500 font-semibold cursor-pointer">Add Expense</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog isOpen={confirmDialog.isOpen} title={confirmDialog.title} message={confirmDialog.message} type={confirmDialog.type} onConfirm={confirmDialog.onConfirm} onCancel={() => setConfirmDialog(prev => ({ ...prev, isOpen: false }))} />
    </div>
  );
};

export default FuelExpenses;
