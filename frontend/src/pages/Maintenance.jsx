import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Search, Plus, X, Wrench, ChevronLeft, ChevronRight, Play, CheckCircle2 } from 'lucide-react';
import { TableSkeleton } from '../components/Skeletons';
import ConfirmDialog from '../components/ConfirmDialog';
import StatusBadge from '../components/StatusBadge';

const Maintenance = () => {
  const { user } = useAuth();
  const isManager = user?.role === 'Fleet Manager';

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const [allVehicles, setAllVehicles] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState({
    vehicle: '', maintenanceType: 'Oil Change', description: '',
    startDate: new Date().toISOString().split('T')[0], cost: '', serviceProvider: '', odometerAtService: ''
  });

  // Complete form
  const [completeModal, setCompleteModal] = useState({ isOpen: false, logId: null });
  const [completeForm, setCompleteForm] = useState({ cost: '', odometerAtService: '' });

  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, title: '', message: '', onConfirm: () => {}, type: 'warning' });

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/maintenance', { params: { page, limit: 10, status } });
      if (res.data.success) {
        setLogs(res.data.data.logs);
        setPagination(res.data.data.pagination);
      }
    } catch (err) {
      toast.error('Failed to load maintenance logs');
    } finally {
      setLoading(false);
    }
  };

  const fetchVehicles = async () => {
    try {
      const res = await axios.get('/vehicles', { params: { limit: 100 } });
      setAllVehicles(res.data.data?.vehicles || []);
    } catch {}
  };

  useEffect(() => { fetchLogs(); }, [page, status]);
  useEffect(() => { if (isFormOpen) fetchVehicles(); }, [isFormOpen]);

  const handleSchedule = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/maintenance', formData);
      toast.success('Maintenance scheduled successfully.');
      setIsFormOpen(false);
      fetchLogs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to schedule maintenance');
    }
  };

  const handleStart = (log) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Start Maintenance',
      message: `Starting maintenance will move ${log.vehicle?.registrationNumber} to "In Shop" status. The vehicle will be unavailable for dispatch. Proceed?`,
      type: 'warning',
      onConfirm: async () => {
        try {
          await axios.patch(`/maintenance/${log._id}/start`);
          toast.success('Maintenance started. Vehicle moved to In Shop.');
          setConfirmDialog(prev => ({ ...prev, isOpen: false }));
          fetchLogs();
        } catch (err) {
          toast.error(err.response?.data?.message || 'Failed to start maintenance');
          setConfirmDialog(prev => ({ ...prev, isOpen: false }));
        }
      }
    });
  };

  const handleCompleteClick = (log) => {
    setCompleteModal({ isOpen: true, logId: log._id });
    setCompleteForm({ cost: log.cost || '', odometerAtService: log.odometerAtService || '' });
  };

  const handleCompleteSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.patch(`/maintenance/${completeModal.logId}/complete`, completeForm);
      toast.success('Maintenance completed. Vehicle is now Available.');
      setCompleteModal({ isOpen: false, logId: null });
      fetchLogs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to complete maintenance');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">Maintenance & Service Logs</h2>
          <p className="text-sm text-slate-500 dark:text-zinc-400">Schedule and track vehicle servicing, repairs, and inspections.</p>
        </div>
        {isManager && (
          <button onClick={() => { setFormData({ vehicle: '', maintenanceType: 'Oil Change', description: '', startDate: new Date().toISOString().split('T')[0], cost: '', serviceProvider: '', odometerAtService: '' }); setIsFormOpen(true); }}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 shadow transition cursor-pointer">
            <Plus className="h-4 w-4" /> Schedule Maintenance
          </button>
        )}
      </div>

      {/* Filter */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#27272a] dark:bg-[#18181b] flex gap-3">
        <select value={status} onChange={e => setStatus(e.target.value)}
          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none dark:border-[#27272a] dark:bg-[#27272a] dark:text-zinc-300">
          <option value="">All Statuses</option>
          <option value="Scheduled">Scheduled</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      {/* Table */}
      {loading ? <TableSkeleton cols={7} /> : logs.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white py-12 text-center dark:border-[#27272a] dark:bg-[#18181b]">
          <Wrench className="mb-4 h-12 w-12 text-slate-300" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">No maintenance records</h3>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden dark:border-[#27272a] dark:bg-[#18181b]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider dark:bg-[#27272a]/40 border-b border-slate-100 dark:border-[#27272a]">
                <tr>
                  <th className="py-3.5 px-5">Vehicle</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Description</th>
                  <th className="py-3.5 px-4">Start Date</th>
                  <th className="py-3.5 px-4">Cost (₹)</th>
                  <th className="py-3.5 px-4">Service Provider</th>
                  <th className="py-3.5 px-4">Status</th>
                  {isManager && <th className="py-3.5 px-5 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#27272a] text-xs text-slate-600 dark:text-zinc-400">
                {logs.map(log => (
                  <tr key={log._id} className="hover:bg-slate-50/50 dark:hover:bg-[#27272a]/20">
                    <td className="py-4 px-5">
                      <div className="font-bold text-slate-900 dark:text-white">{log.vehicle?.registrationNumber}</div>
                      <div className="text-[10px] text-slate-400">{log.vehicle?.vehicleName}</div>
                    </td>
                    <td className="py-4 px-4 font-medium">{log.maintenanceType}</td>
                    <td className="py-4 px-4 max-w-[180px] truncate">{log.description}</td>
                    <td className="py-4 px-4">{new Date(log.startDate).toLocaleDateString()}</td>
                    <td className="py-4 px-4 font-semibold">₹{log.cost?.toLocaleString('en-IN')}</td>
                    <td className="py-4 px-4 truncate max-w-[140px]">{log.serviceProvider}</td>
                    <td className="py-4 px-4">
                      <StatusBadge status={log.status} />
                    </td>
                    {isManager && (
                      <td className="py-4 px-5 text-right">
                        <div className="flex justify-end gap-1.5">
                          {log.status === 'Scheduled' && (
                            <button onClick={() => handleStart(log)} className="flex items-center gap-1 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-950/20 dark:text-amber-400 px-2.5 py-1 text-[10px] font-bold transition cursor-pointer">
                              <Play className="h-3 w-3" /> Start
                            </button>
                          )}
                          {log.status === 'In Progress' && (
                            <button onClick={() => handleCompleteClick(log)} className="flex items-center gap-1 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 dark:bg-green-950/20 dark:text-green-400 px-2.5 py-1 text-[10px] font-bold transition cursor-pointer">
                              <CheckCircle2 className="h-3 w-3" /> Complete
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 px-6 py-3 dark:border-[#27272a]">
              <span className="text-xs text-slate-500">Page {pagination.page} of {pagination.pages}</span>
              <div className="flex gap-2">
                <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="rounded-lg border border-slate-200 p-1.5 disabled:opacity-40 dark:border-[#27272a]"><ChevronLeft className="h-4 w-4" /></button>
                <button disabled={page === pagination.pages} onClick={() => setPage(p => p + 1)} className="rounded-lg border border-slate-200 p-1.5 disabled:opacity-40 dark:border-[#27272a]"><ChevronRight className="h-4 w-4" /></button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Schedule Form */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setIsFormOpen(false)} />
          <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-[#18181b] border border-slate-200 dark:border-[#27272a] z-10">
            <button onClick={() => setIsFormOpen(false)} className="absolute right-4 top-4 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"><X className="h-5 w-5" /></button>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-5">Schedule New Maintenance</h3>
            <form onSubmit={handleSchedule} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 uppercase mb-1">Vehicle *</label>
                  <select required value={formData.vehicle} onChange={e => setFormData({ ...formData, vehicle: e.target.value })} className="w-full rounded-lg border border-slate-200 py-2 px-3 outline-none focus:border-indigo-500 dark:border-[#27272a] dark:bg-[#27272a] dark:text-white">
                    <option value="">Select Vehicle</option>
                    {allVehicles.filter(v => v.status !== 'Retired').map(v => <option key={v._id} value={v._id}>{v.registrationNumber} – {v.vehicleName}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 uppercase mb-1">Maintenance Type *</label>
                  <select value={formData.maintenanceType} onChange={e => setFormData({ ...formData, maintenanceType: e.target.value })} className="w-full rounded-lg border border-slate-200 py-2 px-3 outline-none focus:border-indigo-500 dark:border-[#27272a] dark:bg-[#27272a] dark:text-white">
                    <option>Oil Change</option><option>Routine</option><option>Repair</option><option>Inspection</option><option>Breakdown</option><option>Tyre Replacement</option><option>Other</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-zinc-400 uppercase mb-1">Description *</label>
                <textarea required value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} rows={2} placeholder="Describe the work to be done..." className="w-full rounded-lg border border-slate-200 py-2 px-3 outline-none focus:border-indigo-500 dark:border-[#27272a] dark:bg-[#27272a] dark:text-white resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 uppercase mb-1">Service Provider *</label>
                  <input required type="text" value={formData.serviceProvider} onChange={e => setFormData({ ...formData, serviceProvider: e.target.value })} placeholder="Authorised Workshop Name" className="w-full rounded-lg border border-slate-200 py-2 px-3 outline-none focus:border-indigo-500 dark:border-[#27272a] dark:bg-[#27272a] dark:text-white" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 uppercase mb-1">Start Date *</label>
                  <input required type="date" value={formData.startDate} onChange={e => setFormData({ ...formData, startDate: e.target.value })} className="w-full rounded-lg border border-slate-200 py-2 px-3 outline-none focus:border-indigo-500 dark:border-[#27272a] dark:bg-[#27272a] dark:text-white" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 uppercase mb-1">Estimated Cost (₹)</label>
                  <input type="number" value={formData.cost} onChange={e => setFormData({ ...formData, cost: e.target.value })} placeholder="5000" className="w-full rounded-lg border border-slate-200 py-2 px-3 outline-none focus:border-indigo-500 dark:border-[#27272a] dark:bg-[#27272a] dark:text-white" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 uppercase mb-1">Odometer at Service (km)</label>
                  <input type="number" value={formData.odometerAtService} onChange={e => setFormData({ ...formData, odometerAtService: e.target.value })} placeholder="Current km reading" className="w-full rounded-lg border border-slate-200 py-2 px-3 outline-none focus:border-indigo-500 dark:border-[#27272a] dark:bg-[#27272a] dark:text-white" />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setIsFormOpen(false)} className="rounded-lg border border-slate-200 px-4 py-2 hover:bg-slate-50 dark:border-[#27272a] dark:hover:bg-[#27272a] cursor-pointer">Cancel</button>
                <button type="submit" className="rounded-lg bg-indigo-600 text-white px-4 py-2 hover:bg-indigo-500 font-semibold cursor-pointer">Schedule</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Complete Modal */}
      {completeModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setCompleteModal({ isOpen: false })} />
          <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl dark:bg-[#18181b] border border-slate-200 dark:border-[#27272a] z-10">
            <button onClick={() => setCompleteModal({ isOpen: false })} className="absolute right-4 top-4 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"><X className="h-5 w-5" /></button>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-5">Complete Maintenance</h3>
            <form onSubmit={handleCompleteSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 dark:text-zinc-400 uppercase mb-1">Final Cost (₹) *</label>
                <input required type="number" value={completeForm.cost} onChange={e => setCompleteForm({ ...completeForm, cost: e.target.value })} className="w-full rounded-lg border border-slate-200 py-2 px-3 outline-none focus:border-indigo-500 dark:border-[#27272a] dark:bg-[#27272a] dark:text-white" />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-zinc-400 uppercase mb-1">Odometer at Completion (km)</label>
                <input type="number" value={completeForm.odometerAtService} onChange={e => setCompleteForm({ ...completeForm, odometerAtService: e.target.value })} className="w-full rounded-lg border border-slate-200 py-2 px-3 outline-none focus:border-indigo-500 dark:border-[#27272a] dark:bg-[#27272a] dark:text-white" />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setCompleteModal({ isOpen: false })} className="rounded-lg border border-slate-200 px-4 py-2 hover:bg-slate-50 dark:border-[#27272a] cursor-pointer">Cancel</button>
                <button type="submit" className="rounded-lg bg-green-600 text-white px-4 py-2 hover:bg-green-500 font-semibold cursor-pointer">Complete & Release Vehicle</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog isOpen={confirmDialog.isOpen} title={confirmDialog.title} message={confirmDialog.message} type={confirmDialog.type} onConfirm={confirmDialog.onConfirm} onCancel={() => setConfirmDialog(prev => ({ ...prev, isOpen: false }))} confirmText="Confirm" />
    </div>
  );
};

export default Maintenance;
