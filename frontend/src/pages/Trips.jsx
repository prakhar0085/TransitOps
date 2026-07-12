import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import {
  Search, ChevronLeft, ChevronRight, Plus, Edit, Trash2, X,
  MapPin, Play, CheckCircle2, XCircle, ArrowRight, Clock
} from 'lucide-react';
import { TableSkeleton } from '../components/Skeletons';
import ConfirmDialog from '../components/ConfirmDialog';
import StatusBadge from '../components/StatusBadge';

const Trips = () => {
  const { user } = useAuth();
  const isDispatcher = user?.role === 'Dispatcher';

  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  // Available vehicles/drivers for dropdown
  const [availableVehicles, setAvailableVehicles] = useState([]);
  const [availableDrivers, setAvailableDrivers] = useState([]);

  // Forms
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTrip, setEditingTrip] = useState(null);
  const [formData, setFormData] = useState({
    source: '', destination: '', vehicle: '', driver: '',
    cargoWeight: '', plannedDistance: '', revenue: ''
  });

  // Complete Trip Modal
  const [completeModal, setCompleteModal] = useState({ isOpen: false, tripId: null, startOdo: 0 });
  const [completeForm, setCompleteForm] = useState({ finalOdometer: '', fuelConsumed: '', fuelCost: '' });

  // Confirm dialogs
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, title: '', message: '', onConfirm: () => {}, type: 'warning' });

  const fetchTrips = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10, search, status };
      const res = await axios.get('/trips', { params });
      if (res.data.success) {
        setTrips(res.data.data.trips);
        setPagination(res.data.data.pagination);
      }
    } catch (err) {
      toast.error('Failed to load trips');
    } finally {
      setLoading(false);
    }
  };

  const fetchDropdowns = async () => {
    try {
      const [vRes, dRes] = await Promise.all([
        axios.get('/vehicles', { params: { status: 'Available', limit: 100 } }),
        axios.get('/drivers', { params: { status: 'Available', limit: 100 } })
      ]);
      setAvailableVehicles(vRes.data.data?.vehicles || []);
      // Filter drivers: Available, not Suspended, license not expired
      const allDrivers = dRes.data.data?.drivers || [];
      const today = new Date();
      setAvailableDrivers(allDrivers.filter(d =>
        d.status === 'Available' &&
        d.status !== 'Suspended' &&
        new Date(d.licenseExpiryDate) > today
      ));
    } catch (err) {
      console.error('Failed to load dropdown data', err);
    }
  };

  useEffect(() => { fetchTrips(); }, [page, status]);
  useEffect(() => { if (isFormOpen) fetchDropdowns(); }, [isFormOpen]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchTrips();
  };

  const openAddForm = () => {
    setEditingTrip(null);
    setFormData({ source: '', destination: '', vehicle: '', driver: '', cargoWeight: '', plannedDistance: '', revenue: '' });
    setIsFormOpen(true);
  };

  const openEditForm = (trip) => {
    if (trip.status !== 'Draft') { toast.error('Only Draft trips can be edited.'); return; }
    setEditingTrip(trip);
    setFormData({
      source: trip.source,
      destination: trip.destination,
      vehicle: trip.vehicle?._id,
      driver: trip.driver?._id,
      cargoWeight: trip.cargoWeight,
      plannedDistance: trip.plannedDistance,
      revenue: trip.revenue
    });
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTrip) {
        await axios.put(`/trips/${editingTrip._id}`, formData);
        toast.success('Trip updated successfully.');
      } else {
        await axios.post('/trips', formData);
        toast.success('Trip created as Draft.');
      }
      setIsFormOpen(false);
      fetchTrips();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save trip');
    }
  };

  const handleDispatch = (trip) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Dispatch Trip',
      message: `Dispatching ${trip.tripId} will mark the vehicle and driver as "On Trip". Are you sure all safety checks have been completed?`,
      type: 'info',
      onConfirm: async () => {
        try {
          await axios.patch(`/trips/${trip._id}/dispatch`);
          toast.success('Trip dispatched! Vehicle and driver are now On Trip.');
          setConfirmDialog(prev => ({ ...prev, isOpen: false }));
          fetchTrips();
        } catch (err) {
          toast.error(err.response?.data?.message || 'Dispatch failed');
          setConfirmDialog(prev => ({ ...prev, isOpen: false }));
        }
      }
    });
  };

  const handleCancel = (trip) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Cancel Trip',
      message: `Cancel trip ${trip.tripId}? If dispatched, vehicle and driver will return to Available status.`,
      type: 'danger',
      onConfirm: async () => {
        try {
          await axios.patch(`/trips/${trip._id}/cancel`);
          toast.success('Trip cancelled. Vehicle and driver are now Available.');
          setConfirmDialog(prev => ({ ...prev, isOpen: false }));
          fetchTrips();
        } catch (err) {
          toast.error(err.response?.data?.message || 'Cancellation failed');
          setConfirmDialog(prev => ({ ...prev, isOpen: false }));
        }
      }
    });
  };

  const openCompleteModal = (trip) => {
    setCompleteModal({ isOpen: true, tripId: trip._id, startOdo: trip.startingOdometer });
    setCompleteForm({ finalOdometer: '', fuelConsumed: '', fuelCost: '' });
  };

  const handleCompleteSubmit = async (e) => {
    e.preventDefault();
    const finalOdo = Number(completeForm.finalOdometer);
    if (finalOdo < completeModal.startOdo) {
      toast.error(`Final odometer (${finalOdo}) cannot be less than starting odometer (${completeModal.startOdo}).`);
      return;
    }
    try {
      await axios.patch(`/trips/${completeModal.tripId}/complete`, {
        finalOdometer: finalOdo,
        fuelConsumed: Number(completeForm.fuelConsumed),
        fuelCost: Number(completeForm.fuelCost)
      });
      toast.success('Trip completed! Vehicle and driver are now Available.');
      setCompleteModal({ isOpen: false, tripId: null, startOdo: 0 });
      fetchTrips();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Completion failed');
    }
  };

  // Lifecycle indicator
  const TripLifecycle = ({ status }) => {
    const steps = ['Draft', 'Dispatched', 'Completed'];
    const cancelled = status === 'Cancelled';
    const currentIdx = steps.indexOf(status);

    if (cancelled) {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-red-50 px-2 py-0.5 text-[9px] font-bold text-red-700 dark:bg-red-950/20 dark:text-red-400">
          <XCircle className="h-3 w-3" /> Cancelled
        </span>
      );
    }

    return (
      <div className="flex items-center gap-2">
        {steps.map((s, i) => {
          const isDone = i < currentIdx;
          const isActive = i === currentIdx;
          return (
            <React.Fragment key={s}>
              <div className="flex items-center gap-1.5">
                <span className={`flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-extrabold transition ${
                  isDone ? 'bg-green-600 text-white shadow-sm' :
                  isActive ? 'bg-[#0f6cbd] text-white shadow-sm' :
                  'bg-slate-100 text-slate-400 dark:bg-zinc-800 dark:text-zinc-500'
                }`}>
                  {isDone ? '✓' : i + 1}
                </span>
                <span className={`text-[10px] font-bold transition ${
                  isActive ? 'text-[#0f6cbd] dark:text-[#479ef5]' :
                  isDone ? 'text-zinc-600 dark:text-zinc-300 font-semibold' :
                  'text-slate-400 dark:text-zinc-600 font-medium'
                }`}>
                  {s}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div className={`h-[2px] w-4 rounded-full transition ${isDone ? 'bg-green-500' : 'bg-slate-200 dark:bg-zinc-800'}`} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-white sm:text-2xl">Trip Dispatch Hub</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Create, dispatch, and manage freight movement lifecycle.</p>
        </div>
        {isDispatcher && (
          <button onClick={openAddForm} className="flex items-center gap-1.5 rounded bg-[#0f6cbd] px-4 py-2 text-xs font-semibold text-white hover:bg-[#005a9e] shadow transition cursor-pointer">
            <Plus className="h-4 w-4" /> New Trip
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="ops-card">
        <form onSubmit={handleSearchSubmit} className="flex flex-wrap gap-2.5">
          <div className="flex items-center gap-2 rounded border border-[#d1d1d1] bg-white px-2.5 py-1.5 flex-1 min-w-48 transition focus-within:border-[#0f6cbd] dark:border-[#525252] dark:bg-[#2d2d2d] dark:focus-within:border-[#2881e0]">
            <Search className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
            <input type="text" placeholder="Search by Trip ID, source or destination..." value={search} onChange={e => setSearch(e.target.value)}
              className="flex-1 bg-transparent text-xs outline-none text-zinc-800 placeholder-zinc-400 dark:text-zinc-200" />
          </div>
          <select value={status} onChange={e => setStatus(e.target.value)}
            className="rounded border border-[#d1d1d1] bg-white px-3 py-1.5 text-xs text-zinc-700 outline-none focus:border-[#0f6cbd] dark:border-[#525252] dark:bg-[#2d2d2d] dark:text-zinc-300">
            <option value="">All Statuses</option>
            <option value="Draft">Draft</option>
            <option value="Dispatched">Dispatched</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          <button type="submit" className="rounded border border-[#d1d1d1] bg-white hover:bg-[#f3f3f3] text-zinc-700 dark:border-[#525252] dark:bg-[#2d2d2d] dark:hover:bg-[#333333] dark:text-zinc-300 px-4 py-1.5 text-xs font-semibold transition cursor-pointer">
            Search
          </button>
        </form>
      </div>

      {/* Table */}
      {loading ? <TableSkeleton cols={7} /> : trips.length === 0 ? (
        <div className="flex flex-col items-center justify-center ops-card border-dashed py-12 text-center">
          <MapPin className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-600" />
          <h3 className="text-sm font-semibold text-zinc-800 dark:text-white">No trips found</h3>
          <p className="mt-1 text-xs text-zinc-500">Adjust filters or create a new trip.</p>
        </div>
      ) : (
        <div className="ops-card overflow-hidden !p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#f9f9f9] text-[10px] font-semibold text-zinc-500 uppercase tracking-wider dark:bg-[#2d2d2d] dark:text-zinc-400 border-b border-[#e0e0e0] dark:border-[#333333]">
                <tr>
                  <th className="py-3.5 px-5">Trip ID</th>
                  <th className="py-3.5 px-4">Route</th>
                  <th className="py-3.5 px-4">Vehicle</th>
                  <th className="py-3.5 px-4">Driver</th>
                  <th className="py-3.5 px-4">Cargo (kg)</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Lifecycle</th>
                  {isDispatcher && <th className="py-3.5 px-5 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0f0f0] dark:divide-[#2d2d2d] text-xs text-zinc-700 dark:text-zinc-400">
                {trips.map(trip => (
                  <tr key={trip._id} className="hover:bg-[#f9f9f9]/80 dark:hover:bg-[#2d2d2d]/40 transition-colors">
                    <td className="py-4 px-5 font-bold text-slate-905 dark:text-white">{trip.tripId}</td>
                    <td className="py-4 px-4">
                      <div className="font-semibold text-slate-805 dark:text-zinc-200">{trip.source} → {trip.destination}</div>
                      <div className="text-[10px] text-slate-400">{trip.plannedDistance} km planned</div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-semibold">{trip.vehicle?.registrationNumber}</div>
                      <div className="text-[10px] text-slate-400">{trip.vehicle?.vehicleName}</div>
                    </td>
                    <td className="py-4 px-4 font-medium">{trip.driver?.name}</td>
                    <td className="py-4 px-4 font-medium">{trip.cargoWeight?.toLocaleString('en-IN')}</td>
                    <td className="py-4 px-4">
                      <StatusBadge status={trip.status} />
                    </td>
                    <td className="py-4 px-4"><TripLifecycle status={trip.status} /></td>
                    {isDispatcher && (
                      <td className="py-4 px-5 text-right">
                        <div className="flex justify-end gap-1.5">
                          {trip.status === 'Draft' && (
                            <>
                              <button onClick={() => openEditForm(trip)} className="rounded p-1 text-zinc-400 hover:bg-[#f3f3f3] dark:hover:bg-[#333333]" title="Edit"><Edit className="h-4 w-4" /></button>
                              <button onClick={() => handleDispatch(trip)} className="rounded p-1 text-[#0f6cbd] hover:bg-[#0f6cbd]/10 dark:hover:bg-[#2881e0]/15" title="Dispatch"><Play className="h-4 w-4" /></button>
                              <button onClick={() => handleCancel(trip)} className="rounded p-1 text-red-500 hover:bg-red-50/50 dark:hover:bg-red-950/15" title="Cancel"><XCircle className="h-4 w-4" /></button>
                            </>
                          )}
                          {trip.status === 'Dispatched' && (
                            <>
                              <button onClick={() => openCompleteModal(trip)} className="rounded p-1 text-green-600 hover:bg-green-50/50 dark:hover:bg-green-950/15" title="Complete Trip"><CheckCircle2 className="h-4 w-4" /></button>
                              <button onClick={() => handleCancel(trip)} className="rounded p-1 text-red-500 hover:bg-red-50/50 dark:hover:bg-red-950/15" title="Cancel"><XCircle className="h-4 w-4" /></button>
                            </>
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
            <div className="flex items-center justify-between border-t border-[#e0e0e0] px-6 py-3 dark:border-[#333333]">
              <span className="text-xs text-zinc-500">Page {pagination.page} of {pagination.pages}</span>
              <div className="flex gap-2">
                <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="rounded border border-[#d1d1d1] p-1.5 hover:bg-[#f3f3f3] disabled:opacity-40 dark:border-[#525252] dark:hover:bg-[#333333]"><ChevronLeft className="h-4 w-4" /></button>
                <button disabled={page === pagination.pages} onClick={() => setPage(p => p + 1)} className="rounded border border-[#d1d1d1] p-1.5 hover:bg-[#f3f3f3] disabled:opacity-40 dark:border-[#525252] dark:hover:bg-[#333333]"><ChevronRight className="h-4 w-4" /></button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* New/Edit Trip Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setIsFormOpen(false)} />
          <div className="relative w-full max-w-lg rounded-md bg-white p-6 shadow-xl dark:bg-[#292929] border border-[#e0e0e0] dark:border-[#333333] z-10">
            <button onClick={() => setIsFormOpen(false)} className="absolute right-4 top-4 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"><X className="h-5 w-5" /></button>
            <h3 className="text-base font-semibold text-zinc-900 dark:text-white mb-4">{editingTrip ? 'Edit Trip' : 'Create New Trip'}</h3>
            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 uppercase mb-1">Source *</label>
                  <input required type="text" value={formData.source} onChange={e => setFormData({ ...formData, source: e.target.value })} placeholder="Bengaluru" className="w-full rounded border border-[#d1d1d1] py-2 px-3 outline-none focus:border-[#0f6cbd] dark:border-[#525252] dark:bg-[#2d2d2d] dark:text-zinc-100" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 uppercase mb-1">Destination *</label>
                  <input required type="text" value={formData.destination} onChange={e => setFormData({ ...formData, destination: e.target.value })} placeholder="Chennai" className="w-full rounded border border-[#d1d1d1] py-2 px-3 outline-none focus:border-[#0f6cbd] dark:border-[#525252] dark:bg-[#2d2d2d] dark:text-zinc-100" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 uppercase mb-1">Vehicle (Available Only) *</label>
                  <select required value={formData.vehicle} onChange={e => setFormData({ ...formData, vehicle: e.target.value })} className="w-full rounded border border-[#d1d1d1] py-2 px-3 outline-none focus:border-[#0f6cbd] dark:border-[#525252] dark:bg-[#2d2d2d] dark:text-zinc-100">
                    <option value="">Select Vehicle</option>
                    {availableVehicles.map(v => <option key={v._id} value={v._id}>{v.registrationNumber} – {v.vehicleName} ({v.maximumLoadCapacity}kg cap)</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 uppercase mb-1">Driver (Available Only) *</label>
                  <select required value={formData.driver} onChange={e => setFormData({ ...formData, driver: e.target.value })} className="w-full rounded border border-[#d1d1d1] py-2 px-3 outline-none focus:border-[#0f6cbd] dark:border-[#525252] dark:bg-[#2d2d2d] dark:text-zinc-100">
                    <option value="">Select Driver</option>
                    {availableDrivers.map(d => <option key={d._id} value={d._id}>{d.name} – {d.licenseCategory}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 uppercase mb-1">Cargo Weight (kg) *</label>
                  <input required type="number" value={formData.cargoWeight} onChange={e => setFormData({ ...formData, cargoWeight: e.target.value })} placeholder="450" className="w-full rounded border border-[#d1d1d1] py-2 px-3 outline-none focus:border-[#0f6cbd] dark:border-[#525252] dark:bg-[#2d2d2d] dark:text-zinc-100" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 uppercase mb-1">Planned Dist. (km) *</label>
                  <input required type="number" value={formData.plannedDistance} onChange={e => setFormData({ ...formData, plannedDistance: e.target.value })} placeholder="350" className="w-full rounded border border-[#d1d1d1] py-2 px-3 outline-none focus:border-[#0f6cbd] dark:border-[#525252] dark:bg-[#2d2d2d] dark:text-zinc-100" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 uppercase mb-1">Revenue (₹) *</label>
                  <input required type="number" value={formData.revenue} onChange={e => setFormData({ ...formData, revenue: e.target.value })} placeholder="45000" className="w-full rounded border border-[#d1d1d1] py-2 px-3 outline-none focus:border-[#0f6cbd] dark:border-[#525252] dark:bg-[#2d2d2d] dark:text-zinc-100" />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setIsFormOpen(false)} className="rounded border border-[#d1d1d1] px-4 py-1.5 text-xs hover:bg-[#f3f3f3] dark:border-[#525252] dark:hover:bg-[#333333] cursor-pointer">Cancel</button>
                <button type="submit" className="rounded bg-[#0f6cbd] text-white px-4 py-1.5 text-xs hover:bg-[#005a9e] font-semibold cursor-pointer">{editingTrip ? 'Save Changes' : 'Create Draft Trip'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Complete Trip Modal */}
      {completeModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setCompleteModal({ isOpen: false })} />
          <div className="relative w-full max-w-md rounded-md bg-white p-6 shadow-xl dark:bg-[#292929] border border-[#e0e0e0] dark:border-[#333333] z-10">
            <button onClick={() => setCompleteModal({ isOpen: false })} className="absolute right-4 top-4 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"><X className="h-5 w-5" /></button>
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-50 text-green-600 dark:bg-green-950/30 dark:text-green-400">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Complete Trip</h3>
                <p className="text-xs text-slate-500">Starting odometer: <span className="font-semibold">{completeModal.startOdo?.toLocaleString('en-IN')} km</span></p>
              </div>
            </div>
            <form onSubmit={handleCompleteSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 dark:text-zinc-400 uppercase mb-1">Final Odometer Reading (km) *</label>
                <input required type="number" value={completeForm.finalOdometer} onChange={e => setCompleteForm({ ...completeForm, finalOdometer: e.target.value })}
                  placeholder={`Must be ≥ ${completeModal.startOdo}`}
                  className="w-full rounded border border-[#d1d1d1] py-2 px-3 outline-none focus:border-[#0f6cbd] dark:border-[#525252] dark:bg-[#2d2d2d] dark:text-zinc-100" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 uppercase mb-1">Fuel Consumed (Liters) *</label>
                  <input required type="number" step="0.1" value={completeForm.fuelConsumed} onChange={e => setCompleteForm({ ...completeForm, fuelConsumed: e.target.value })}
                    placeholder="45" className="w-full rounded border border-[#d1d1d1] py-2 px-3 outline-none focus:border-[#0f6cbd] dark:border-[#525252] dark:bg-[#2d2d2d] dark:text-zinc-100" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 uppercase mb-1">Fuel Cost (₹) *</label>
                  <input required type="number" value={completeForm.fuelCost} onChange={e => setCompleteForm({ ...completeForm, fuelCost: e.target.value })}
                    placeholder="4500" className="w-full rounded border border-[#d1d1d1] py-2 px-3 outline-none focus:border-[#0f6cbd] dark:border-[#525252] dark:bg-[#2d2d2d] dark:text-zinc-100" />
                </div>
              </div>
              {completeForm.finalOdometer && completeForm.fuelConsumed && Number(completeForm.fuelConsumed) > 0 && (
                <div className="rounded-lg bg-slate-50 dark:bg-[#27272a] p-3 text-[10px] text-slate-600 dark:text-zinc-300">
                  <span className="font-semibold">Computed Distance: </span>{(Number(completeForm.finalOdometer) - completeModal.startOdo).toLocaleString()} km &nbsp;|&nbsp;
                  <span className="font-semibold">Fuel Efficiency: </span>{((Number(completeForm.finalOdometer) - completeModal.startOdo) / Number(completeForm.fuelConsumed)).toFixed(2)} km/L
                </div>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setCompleteModal({ isOpen: false })} className="rounded border border-[#d1d1d1] px-4 py-1.5 text-xs hover:bg-[#f3f3f3] dark:border-[#525252] dark:hover:bg-[#333333] cursor-pointer">Cancel</button>
                <button type="submit" className="rounded bg-green-600 text-white px-4 py-1.5 text-xs hover:bg-green-700 font-semibold cursor-pointer">Mark Completed</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog isOpen={confirmDialog.isOpen} title={confirmDialog.title} message={confirmDialog.message} type={confirmDialog.type} onConfirm={confirmDialog.onConfirm} onCancel={() => setConfirmDialog(prev => ({ ...prev, isOpen: false }))} confirmText="Confirm" />
    </div>
  );
};

export default Trips;
