import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { 
  Search, 
  Filter, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Edit, 
  Trash2, 
  Ban, 
  X,
  Truck,
  Eye,
  MoreVertical
} from 'lucide-react';
import { TableSkeleton } from '../components/Skeletons';
import ConfirmDialog from '../components/ConfirmDialog';
import StatusBadge from '../components/StatusBadge';

const Vehicles = () => {
  const { user } = useAuth();
  const isManager = user?.role === 'Fleet Manager';

  // Data states
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 1 });

  // Query states
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');
  const [region, setRegion] = useState('');
  const [sortBy, setSortBy] = useState('createdAt:desc');
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'grid'
  const [activeMenuId, setActiveMenuId] = useState(null);

  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    registrationNumber: '',
    vehicleName: '',
    model: '',
    type: 'Truck',
    maximumLoadCapacity: '',
    odometer: '',
    acquisitionCost: '',
    status: 'Available',
    region: 'Bengaluru',
    purchaseDate: ''
  });

  // Confirm states
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    type: 'warning'
  });

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 10,
        search,
        status,
        type,
        region,
        sortBy
      };
      const res = await axios.get('/vehicles', { params });
      if (res.data.success) {
        setVehicles(res.data.data.vehicles);
        setPagination(res.data.data.pagination);
      }
    } catch (error) {
      toast.error('Failed to retrieve vehicles list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, [page, status, type, region, sortBy]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchVehicles();
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const openAddForm = () => {
    setEditingId(null);
    setFormData({
      registrationNumber: '',
      vehicleName: '',
      model: new Date().getFullYear().toString(),
      type: 'Truck',
      maximumLoadCapacity: '',
      odometer: '0',
      acquisitionCost: '',
      status: 'Available',
      region: 'Bengaluru',
      purchaseDate: new Date().toISOString().split('T')[0]
    });
    setIsFormOpen(true);
  };

  const openEditForm = (vehicle) => {
    setEditingId(vehicle._id);
    setFormData({
      registrationNumber: vehicle.registrationNumber,
      vehicleName: vehicle.vehicleName,
      model: vehicle.model,
      type: vehicle.type,
      maximumLoadCapacity: vehicle.maximumLoadCapacity,
      odometer: vehicle.odometer,
      acquisitionCost: vehicle.acquisitionCost,
      status: vehicle.status,
      region: vehicle.region,
      purchaseDate: new Date(vehicle.purchaseDate).toISOString().split('T')[0]
    });
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    
    // Front-end validations
    if (!formData.registrationNumber || !formData.vehicleName || !formData.maximumLoadCapacity) {
      toast.error('Please fill out all required fields');
      return;
    }

    try {
      if (editingId) {
        // Edit vehicle
        const res = await axios.put(`/vehicles/${editingId}`, formData);
        if (res.data.success) {
          toast.success('Vehicle updated successfully.');
          setIsFormOpen(false);
          fetchVehicles();
        }
      } else {
        // Add vehicle
        const res = await axios.post('/vehicles', formData);
        if (res.data.success) {
          toast.success('Vehicle registered successfully.');
          setIsFormOpen(false);
          fetchVehicles();
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit vehicle data');
    }
  };

  const handleDeleteClick = (id) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Delete Vehicle Record',
      message: 'Are you absolutely sure you want to delete this vehicle? This action cannot be undone and will fail if the vehicle is currently On Trip.',
      type: 'danger',
      onConfirm: async () => {
        try {
          const res = await axios.delete(`/vehicles/${id}`);
          if (res.data.success) {
            toast.success('Vehicle deleted successfully.');
            setConfirmDialog({ ...confirmDialog, isOpen: false });
            fetchVehicles();
          }
        } catch (error) {
          toast.error(error.response?.data?.message || 'Delete operation failed');
          setConfirmDialog({ ...confirmDialog, isOpen: false });
        }
      }
    });
  };

  const handleRetireClick = (vehicle) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Retire Fleet Vehicle',
      message: `Are you sure you want to mark vehicle ${vehicle.registrationNumber} as Retired? It will no longer be assignable to trips or maintenance schedules.`,
      type: 'warning',
      onConfirm: async () => {
        try {
          const res = await axios.put(`/vehicles/${vehicle._id}`, { status: 'Retired' });
          if (res.data.success) {
            toast.success('Vehicle retired successfully.');
            setConfirmDialog({ ...confirmDialog, isOpen: false });
            fetchVehicles();
          }
        } catch (error) {
          toast.error(error.response?.data?.message || 'Failed to retire vehicle');
          setConfirmDialog({ ...confirmDialog, isOpen: false });
        }
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">Fleet Vehicles</h2>
          <p className="text-sm text-slate-500 dark:text-zinc-400">Manage transport units, parameters, and statuses.</p>
        </div>
        {isManager && (
          <button
            onClick={openAddForm}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 shadow transition duration-150 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Register Vehicle
          </button>
        )}
      </div>

      {/* Mini KPIs Dashboard */}
      {!loading && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { label: 'Total Fleet Units', value: vehicles.length, color: 'border-l-4 border-l-indigo-500 bg-indigo-50/10 dark:bg-indigo-950/10' },
            { label: 'Available Units', value: vehicles.filter(v => v.status === 'Available').length, color: 'border-l-4 border-l-emerald-500 bg-emerald-50/10 dark:bg-emerald-950/10' },
            { label: 'Under Repair', value: vehicles.filter(v => v.status === 'In Shop').length, color: 'border-l-4 border-l-amber-500 bg-amber-50/10 dark:bg-amber-950/10' },
            { label: 'Total Cap. (Tons)', value: `${(vehicles.reduce((sum, v) => sum + (v.maximumLoadCapacity || 0), 0) / 1000).toFixed(1)}T`, color: 'border-l-4 border-l-zinc-500 bg-zinc-50/10 dark:bg-zinc-800/10' }
          ].map((card, i) => (
            <div key={i} className={`rounded-xl border border-slate-200 p-4 shadow-[0_8px_30px_rgb(0,0,0,0.01)] dark:border-[#27272a] ${card.color} hover:scale-[1.01] transition duration-200`}>
              <span className="text-[9px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-widest">{card.label}</span>
              <p className="text-lg font-extrabold text-slate-900 dark:text-white mt-1 leading-none">{card.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filters & Search bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#27272a] dark:bg-[#18181b]">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-5">
          {/* Search box */}
          <div className="relative md:col-span-2">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search registration or model name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 py-1.5 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-indigo-500 dark:border-[#27272a] dark:bg-[#27272a] dark:text-zinc-200"
            />
          </div>

          {/* Status filter */}
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none transition focus:border-indigo-500 dark:border-[#27272a] dark:bg-[#27272a] dark:text-zinc-300"
          >
            <option value="">All Statuses</option>
            <option value="Available">Available</option>
            <option value="On Trip">On Trip</option>
            <option value="In Shop">In Shop</option>
            <option value="Retired">Retired</option>
          </select>

          {/* Type filter */}
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none transition focus:border-indigo-500 dark:border-[#27272a] dark:bg-[#27272a] dark:text-zinc-300"
          >
            <option value="">All Types</option>
            <option value="Truck">Truck</option>
            <option value="Van">Van</option>
            <option value="Container">Container</option>
            <option value="Trailer">Trailer</option>
            <option value="Three-Wheeler">Three-Wheeler</option>
          </select>

          {/* Search Trigger Button */}
          <button 
            type="submit"
            className="rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-[#27272a] dark:hover:bg-[#3f3f46] dark:text-zinc-300 py-1.5 px-4 text-xs font-bold transition duration-150 cursor-pointer"
          >
            Apply Query
          </button>
        </form>

        {/* View Mode Toggle Row */}
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-zinc-800 flex justify-between items-center">
          <div className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">
            Display Layout Mode
          </div>
          <div className="flex rounded-lg border border-slate-200 p-0.5 bg-slate-50 dark:border-zinc-800 dark:bg-zinc-900">
            <button 
              type="button" 
              onClick={() => setViewMode('list')} 
              className={`px-3 py-1 text-[10px] font-bold rounded-md transition ${viewMode === 'list' ? 'bg-white text-zinc-900 shadow dark:bg-zinc-800 dark:text-white' : 'text-zinc-400 hover:text-zinc-650'}`}
            >
              List View
            </button>
            <button 
              type="button" 
              onClick={() => setViewMode('grid')} 
              className={`px-3 py-1 text-[10px] font-bold rounded-md transition ${viewMode === 'grid' ? 'bg-white text-zinc-900 shadow dark:bg-zinc-800 dark:text-white' : 'text-zinc-400 hover:text-zinc-650'}`}
            >
              Grid View
            </button>
          </div>
        </div>
      </div>

      {/* Data Section */}
      {loading ? (
        <TableSkeleton cols={8} />
      ) : vehicles.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white py-12 text-center dark:border-[#27272a] dark:bg-[#18181b]">
          <Truck className="mb-4 h-12 w-12 text-slate-300 dark:text-zinc-600" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">No vehicles found</h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">Try modifying your filters or registers a new vehicle.</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {vehicles.map((v) => (
              <div 
                key={v._id} 
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#27272a] dark:bg-[#18181b] hover:border-zinc-300 dark:hover:border-zinc-700 transition"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="rounded bg-slate-100 text-slate-705 px-2 py-0.5 text-[9px] font-bold dark:bg-zinc-805 dark:text-zinc-300 tracking-wider">
                      {v.registrationNumber}
                    </span>
                    <h4 className="text-sm font-semibold text-slate-800 dark:text-zinc-100 mt-2">{v.vehicleName}</h4>
                    <p className="text-[10px] text-slate-400 dark:text-zinc-500">Model {v.model} &bull; {v.type}</p>
                  </div>
                  <StatusBadge status={v.status} />
                </div>
                
                <div className="mt-4 space-y-2">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-slate-400">Current Mileage</span>
                    <span className="font-semibold text-slate-750 dark:text-zinc-200">{v.odometer?.toLocaleString('en-IN')} km</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px]">
                      <span className="text-slate-400">Capacity Load</span>
                      <span className="font-semibold text-slate-750 dark:text-zinc-200">{v.maximumLoadCapacity?.toLocaleString('en-IN')} kg</span>
                    </div>
                    <div className="w-full bg-slate-105 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${Math.min(100, (v.maximumLoadCapacity / 25000) * 100)}%` }}></div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 dark:border-zinc-800/60 flex justify-between items-center text-[10px]">
                  <span className="text-slate-500 dark:text-zinc-500 font-medium">Region: {v.region}</span>
                  {isManager && (
                    <div className="relative">
                      <button 
                        onClick={() => setActiveMenuId(activeMenuId === v._id ? null : v._id)} 
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
                        title="Actions"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                      {activeMenuId === v._id && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setActiveMenuId(null)}></div>
                          <div className="absolute right-0 bottom-full mb-1 w-28 rounded-lg border border-slate-200 bg-white p-1 shadow-lg dark:border-zinc-800 dark:bg-[#18181b] z-20 text-left">
                            <button 
                              onClick={() => { setActiveMenuId(null); openEditForm(v); }}
                              className="flex w-full items-center gap-1.5 rounded px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-zinc-800 text-[10px] font-bold text-slate-705 dark:text-zinc-350 cursor-pointer"
                            >
                              <Edit className="h-3 w-3" /> Edit
                            </button>
                            {v.status !== 'Retired' && (
                              <button 
                                onClick={() => { setActiveMenuId(null); handleRetireClick(v); }}
                                className="flex w-full items-center gap-1.5 rounded px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-zinc-800 text-[10px] font-bold text-amber-600 cursor-pointer"
                              >
                                <Ban className="h-3 w-3" /> Retire
                              </button>
                            )}
                            <button 
                              onClick={() => { setActiveMenuId(null); handleDeleteClick(v._id); }}
                              className="flex w-full items-center gap-1.5 rounded px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-zinc-800 text-[10px] font-bold text-red-600 cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" /> Delete
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Pagination bar inside grid mode */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 px-6 py-3.5 dark:border-[#27272a]">
              <span className="text-xs text-slate-500">
                Page <span className="font-semibold text-slate-800 dark:text-zinc-250">{pagination.page}</span> of <span className="font-semibold text-slate-800 dark:text-zinc-250">{pagination.pages}</span>
              </span>
              <div className="flex gap-2">
                <button
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                  className="rounded-lg border border-slate-200 p-1.5 hover:bg-slate-50 disabled:opacity-40 dark:border-[#27272a]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  disabled={page === pagination.pages}
                  onClick={() => setPage(page + 1)}
                  className="rounded-lg border border-slate-200 p-1.5 hover:bg-slate-50 disabled:opacity-40 dark:border-[#27272a]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden dark:border-[#27272a] dark:bg-[#18181b]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider dark:bg-[#27272a]/40 dark:text-zinc-400 border-b border-slate-100 dark:border-[#27272a]">
                <tr>
                  <th className="py-3.5 px-6">Reg Number</th>
                  <th className="py-3.5 px-4">Vehicle</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Capacity (kg)</th>
                  <th className="py-3.5 px-4">Odometer (km)</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Region</th>
                  {isManager && <th className="py-3.5 px-6 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#27272a] text-xs text-slate-655 dark:text-zinc-400">
                {vehicles.map((v) => (
                  <tr key={v._id} className="hover:bg-slate-50/50 dark:hover:bg-[#27272a]/20">
                    <td className="py-4 px-6 font-bold text-slate-905 dark:text-white">{v.registrationNumber}</td>
                    <td className="py-4 px-4">
                      <div>
                        <div className="font-semibold text-slate-800 dark:text-zinc-200">{v.vehicleName}</div>
                        <div className="text-[10px] text-slate-400 dark:text-zinc-500">Model {v.model}</div>
                      </div>
                    </td>
                    <td className="py-4 px-4">{v.type}</td>
                    <td className="py-4 px-4 font-medium">{v.maximumLoadCapacity.toLocaleString('en-IN')}</td>
                    <td className="py-4 px-4 font-medium">{v.odometer.toLocaleString('en-IN')}</td>
                    <td className="py-4 px-4">
                      <StatusBadge status={v.status} />
                    </td>
                    <td className="py-4 px-4 font-medium">{v.region}</td>
                    {isManager && (
                      <td className="py-4 px-6 text-right">
                        <div className="flex justify-end relative">
                          <button
                            onClick={() => setActiveMenuId(activeMenuId === v._id ? null : v._id)}
                            className="rounded p-1 text-slate-400 hover:bg-slate-50 hover:text-slate-655 dark:hover:bg-[#27272a] dark:hover:text-slate-200 cursor-pointer"
                            title="Actions"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </button>
                          {activeMenuId === v._id && (
                            <>
                              <div className="fixed inset-0 z-10" onClick={() => setActiveMenuId(null)}></div>
                              <div className="absolute right-0 mt-1 w-28 rounded-lg border border-slate-200 bg-white p-1 shadow-lg dark:border-zinc-800 dark:bg-[#18181b] z-20 text-left">
                                <button
                                  onClick={() => { setActiveMenuId(null); openEditForm(v); }}
                                  className="flex w-full items-center gap-1.5 rounded px-2.5 py-1.5 hover:bg-slate-50 dark:hover:bg-zinc-800 text-[10px] font-bold text-slate-705 dark:text-zinc-350 cursor-pointer"
                                >
                                  <Edit className="h-3 w-3" /> Edit
                                </button>
                                {v.status !== 'Retired' && (
                                  <button
                                    onClick={() => { setActiveMenuId(null); handleRetireClick(v); }}
                                    className="flex w-full items-center gap-1.5 rounded px-2.5 py-1.5 hover:bg-slate-50 dark:hover:bg-zinc-800 text-[10px] font-bold text-amber-600 cursor-pointer"
                                  >
                                    <Ban className="h-3 w-3" /> Retire
                                  </button>
                                )}
                                <button
                                  onClick={() => { setActiveMenuId(null); handleDeleteClick(v._id); }}
                                  className="flex w-full items-center gap-1.5 rounded px-2.5 py-1.5 hover:bg-slate-50 dark:hover:bg-zinc-800 text-[10px] font-bold text-red-655 cursor-pointer"
                                >
                                  <Trash2 className="h-3 w-3" /> Delete
                                </button>
                              </div>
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

          {/* Pagination bar */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 px-6 py-3.5 dark:border-[#27272a]">
              <span className="text-xs text-slate-500">
                Showing page <span className="font-semibold text-slate-800 dark:text-zinc-200">{pagination.page}</span> of <span className="font-semibold text-slate-800 dark:text-zinc-200">{pagination.pages}</span>
              </span>
              <div className="flex gap-2">
                <button
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                  className="rounded-lg border border-slate-200 p-1.5 hover:bg-slate-50 disabled:opacity-40 dark:border-[#27272a] dark:hover:bg-slate-850"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  disabled={page === pagination.pages}
                  onClick={() => setPage(page + 1)}
                  className="rounded-lg border border-slate-200 p-1.5 hover:bg-slate-50 disabled:opacity-40 dark:border-[#27272a] dark:hover:bg-slate-850"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mutation overlays (Forms) */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setIsFormOpen(false)}></div>
          <div className="relative w-full max-w-lg transform overflow-hidden rounded-2xl bg-white p-6 shadow-2xl transition-all dark:bg-[#18181b] border border-slate-200 dark:border-[#27272a]">
            <button onClick={() => setIsFormOpen(false)} className="absolute right-4 top-4 text-slate-400 hover:text-slate-655 dark:hover:text-slate-200">
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
              {editingId ? 'Edit Vehicle Parameters' : 'Register New Transport Unit'}
            </h3>
            
            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs text-left">
              {/* SECTION 1: Basic Information */}
              <div className="border-b border-slate-100 dark:border-zinc-800 pb-2">
                <h4 className="font-bold text-slate-800 dark:text-zinc-200 text-[11px] uppercase tracking-wider mb-2">Basic Information</h4>
                <div className="grid grid-cols-2 gap-4">
                  {/* Registration Number */}
                  <div>
                    <label className="block font-semibold text-slate-655 dark:text-zinc-400 uppercase mb-1">Registration Number *</label>
                    <input
                      type="text"
                      required
                      name="registrationNumber"
                      value={formData.registrationNumber}
                      onChange={handleInputChange}
                      placeholder="KA-03-ME-1234"
                      disabled={!!editingId}
                      className="w-full rounded-lg border border-slate-200 py-2 px-3 outline-none focus:border-indigo-500 dark:border-[#27272a] dark:bg-slate-850 dark:text-white"
                    />
                  </div>
                  {/* Vehicle Name */}
                  <div>
                    <label className="block font-semibold text-slate-655 dark:text-zinc-400 uppercase mb-1">Vehicle Name *</label>
                    <input
                      type="text"
                      required
                      name="vehicleName"
                      value={formData.vehicleName}
                      onChange={handleInputChange}
                      placeholder="Eicher Pro 2049"
                      className="w-full rounded-lg border border-slate-200 py-2 px-3 outline-none focus:border-indigo-500 dark:border-[#27272a] dark:bg-slate-850 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mt-3">
                  {/* Model */}
                  <div>
                    <label className="block font-semibold text-slate-655 dark:text-zinc-400 uppercase mb-1">Model Year</label>
                    <input
                      type="text"
                      name="model"
                      value={formData.model}
                      onChange={handleInputChange}
                      className="w-full rounded-lg border border-slate-200 py-2 px-3 outline-none focus:border-indigo-500 dark:border-[#27272a] dark:bg-slate-850 dark:text-white"
                    />
                  </div>
                  {/* Type */}
                  <div>
                    <label className="block font-semibold text-slate-655 dark:text-zinc-400 uppercase mb-1">Type</label>
                    <select
                      name="type"
                      value={formData.type}
                      onChange={handleInputChange}
                      className="w-full rounded-lg border border-slate-200 py-2 px-3 outline-none focus:border-indigo-500 dark:border-[#27272a] dark:bg-slate-850 dark:text-white"
                    >
                      <option value="Truck">Truck</option>
                      <option value="Van">Van</option>
                      <option value="Container">Container</option>
                      <option value="Trailer">Trailer</option>
                      <option value="Three-Wheeler">Three-Wheeler</option>
                    </select>
                  </div>
                  {/* Region */}
                  <div>
                    <label className="block font-semibold text-slate-655 dark:text-zinc-400 uppercase mb-1">Region *</label>
                    <select
                      name="region"
                      value={formData.region}
                      onChange={handleInputChange}
                      className="w-full rounded-lg border border-slate-200 py-2 px-3 outline-none focus:border-indigo-500 dark:border-[#27272a] dark:bg-slate-850 dark:text-white"
                    >
                      <option value="Bengaluru">Bengaluru</option>
                      <option value="Mumbai">Mumbai</option>
                      <option value="Delhi">Delhi</option>
                      <option value="Hyderabad">Hyderabad</option>
                      <option value="Pune">Pune</option>
                      <option value="Chennai">Chennai</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* SECTION 2: Capacity & Performance */}
              <div className="border-b border-slate-100 dark:border-zinc-800 pb-2">
                <h4 className="font-bold text-slate-800 dark:text-zinc-200 text-[11px] uppercase tracking-wider mb-2">Capacity & Performance</h4>
                <div className="grid grid-cols-2 gap-4">
                  {/* Maximum Load Capacity */}
                  <div>
                    <label className="block font-semibold text-slate-655 dark:text-zinc-400 uppercase mb-1">Max Capacity (kg) *</label>
                    <input
                      type="number"
                      required
                      name="maximumLoadCapacity"
                      value={formData.maximumLoadCapacity}
                      onChange={handleInputChange}
                      placeholder="3500"
                      className="w-full rounded-lg border border-slate-200 py-2 px-3 outline-none focus:border-indigo-500 dark:border-[#27272a] dark:bg-slate-850 dark:text-white"
                    />
                  </div>
                  {/* Odometer */}
                  <div>
                    <label className="block font-semibold text-slate-655 dark:text-zinc-400 uppercase mb-1">Odometer (km) *</label>
                    <input
                      type="number"
                      required
                      name="odometer"
                      value={formData.odometer}
                      onChange={handleInputChange}
                      className="w-full rounded-lg border border-slate-200 py-2 px-3 outline-none focus:border-indigo-500 dark:border-[#27272a] dark:bg-slate-850 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 3: Financials & Status */}
              <div>
                <h4 className="font-bold text-slate-800 dark:text-zinc-200 text-[11px] uppercase tracking-wider mb-2">Financials & Status</h4>
                <div className="grid grid-cols-3 gap-4">
                  {/* Acquisition Cost */}
                  <div>
                    <label className="block font-semibold text-slate-655 dark:text-zinc-400 uppercase mb-1">Acquisition Cost (₹) *</label>
                    <input
                      type="number"
                      required
                      name="acquisitionCost"
                      value={formData.acquisitionCost}
                      onChange={handleInputChange}
                      placeholder="1200000"
                      className="w-full rounded-lg border border-slate-200 py-2 px-3 outline-none focus:border-indigo-500 dark:border-[#27272a] dark:bg-slate-850 dark:text-white"
                    />
                  </div>
                  {/* Purchase Date */}
                  <div>
                    <label className="block font-semibold text-slate-655 dark:text-zinc-400 uppercase mb-1">Purchase Date *</label>
                    <input
                      type="date"
                      required
                      name="purchaseDate"
                      value={formData.purchaseDate}
                      onChange={handleInputChange}
                      className="w-full rounded-lg border border-slate-200 py-2 px-3 outline-none focus:border-indigo-500 dark:border-[#27272a] dark:bg-slate-850 dark:text-white"
                    />
                  </div>
                  {/* Status */}
                  <div>
                    <label className="block font-semibold text-slate-655 dark:text-zinc-400 uppercase mb-1">Status</label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      className="w-full rounded-lg border border-slate-200 py-2 px-3 outline-none focus:border-indigo-500 dark:border-[#27272a] dark:bg-slate-850 dark:text-white"
                    >
                      <option value="Available">Available</option>
                      <option value="On Trip">On Trip</option>
                      <option value="In Shop">In Shop</option>
                      <option value="Retired">Retired</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 hover:bg-slate-50 dark:border-slate-805 dark:hover:bg-[#27272a] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 text-white px-4 py-2 hover:bg-indigo-500 font-semibold cursor-pointer"
                >
                  {editingId ? 'Save Edits' : 'Register Vehicle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm dialogues */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        type={confirmDialog.type}
        onConfirm={confirmDialog.onConfirm}
        onCancel={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
      />
    </div>
  );
};

export default Vehicles;
