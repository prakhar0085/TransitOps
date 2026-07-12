import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Edit, 
  Trash2, 
  X,
  Users,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  MoreVertical
} from 'lucide-react';
import { TableSkeleton } from '../components/Skeletons';
import ConfirmDialog from '../components/ConfirmDialog';
import StatusBadge from '../components/StatusBadge';

const Drivers = () => {
  const { user } = useAuth();
  const isSafetyOfficer = user?.role === 'Safety Officer';

  // Data states
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 1 });

  // Query states
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [region, setRegion] = useState('');
  const [sortBy, setSortBy] = useState('createdAt:desc');
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'grid'
  const [activeMenuId, setActiveMenuId] = useState(null);

  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    licenseNumber: '',
    licenseCategory: 'HMV',
    licenseExpiryDate: '',
    contactNumber: '',
    safetyScore: '100',
    status: 'Available',
    region: 'Bengaluru'
  });

  // Confirm states
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    type: 'warning'
  });

  const fetchDrivers = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 10,
        search,
        status,
        licenseCategory: category,
        region,
        sortBy
      };
      const res = await axios.get('/drivers', { params });
      if (res.data.success) {
        setDrivers(res.data.data.drivers);
        setPagination(res.data.data.pagination);
      }
    } catch (error) {
      toast.error('Failed to load drivers list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDrivers();
  }, [page, status, category, region, sortBy]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchDrivers();
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const openAddForm = () => {
    setEditingId(null);
    setFormData({
      name: '',
      licenseNumber: '',
      licenseCategory: 'HMV',
      licenseExpiryDate: '',
      contactNumber: '',
      safetyScore: '100',
      status: 'Available',
      region: 'Bengaluru'
    });
    setIsFormOpen(true);
  };

  const openEditForm = (driver) => {
    setEditingId(driver._id);
    setFormData({
      name: driver.name,
      licenseNumber: driver.licenseNumber,
      licenseCategory: driver.licenseCategory,
      licenseExpiryDate: new Date(driver.licenseExpiryDate).toISOString().split('T')[0],
      contactNumber: driver.contactNumber,
      safetyScore: driver.safetyScore,
      status: driver.status,
      region: driver.region
    });
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.licenseNumber || !formData.licenseExpiryDate || !formData.contactNumber) {
      toast.error('Please fill out all required fields');
      return;
    }

    try {
      if (editingId) {
        const res = await axios.put(`/drivers/${editingId}`, formData);
        if (res.data.success) {
          toast.success('Driver updated successfully.');
          setIsFormOpen(false);
          fetchDrivers();
        }
      } else {
        const res = await axios.post('/drivers', formData);
        if (res.data.success) {
          toast.success('Driver registered successfully.');
          setIsFormOpen(false);
          fetchDrivers();
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit driver details');
    }
  };

  const handleDeleteClick = (id) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Delete Driver Profile',
      message: 'Are you sure you want to delete this driver? Deletion cannot be undone and will fail if the driver is currently assigned to a trip.',
      type: 'danger',
      onConfirm: async () => {
        try {
          const res = await axios.delete(`/drivers/${id}`);
          if (res.data.success) {
            toast.success('Driver deleted successfully.');
            setConfirmDialog({ ...confirmDialog, isOpen: false });
            fetchDrivers();
          }
        } catch (error) {
          toast.error(error.response?.data?.message || 'Delete operation failed');
          setConfirmDialog({ ...confirmDialog, isOpen: false });
        }
      }
    });
  };

  // License compliance tag builder
  const getLicenseCompliance = (expiryDate) => {
    const expiry = new Date(expiryDate);
    const now = new Date();
    const diffTime = expiry - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (expiry < now) {
      return { label: 'Expired', style: 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400 border-red-200', icon: AlertTriangle };
    } else if (diffDays <= 7) {
      return { label: `Urgent (${diffDays}d)`, style: 'bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400 border-orange-200', icon: AlertTriangle };
    } else if (diffDays <= 30) {
      return { label: `Warning (${diffDays}d)`, style: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200', icon: AlertTriangle };
    } else {
      return { label: 'Valid', style: 'bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400 border-green-200', icon: ShieldCheck };
    }
  };

  // Safety Score Visualizer
  const getSafetyScoreMeta = (score) => {
    if (score >= 90) {
      return { label: 'Excellent', style: 'bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400', progress: 'bg-green-500' };
    } else if (score >= 75) {
      return { label: 'Good', style: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400', progress: 'bg-indigo-500' };
    } else if (score >= 50) {
      return { label: 'Warning', style: 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400', progress: 'bg-amber-500' };
    } else {
      return { label: 'Critical', style: 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400', progress: 'bg-red-500' };
    }
  };

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-white sm:text-2xl">Drivers Registry</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Monitor driver credentials, compliance notices, and safety ratings.</p>
        </div>
        {isSafetyOfficer && (
          <button
            onClick={openAddForm}
            className="flex items-center gap-1.5 rounded bg-[#0f6cbd] px-4 py-2 text-xs font-semibold text-white hover:bg-[#005a9e] shadow transition duration-150 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Driver
          </button>
        )}
      </div>

      {/* Mini KPIs Dashboard */}
      {!loading && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { label: 'Total Enrolled', value: drivers.length, color: 'border-l-4 border-l-[#0f6cbd] bg-[#0f6cbd]/5 dark:bg-[#0f6cbd]/10' },
            { label: 'Active / Available', value: drivers.filter(d => d.status === 'Available' || d.status === 'On Trip').length, color: 'border-l-4 border-l-[#107c41] bg-[#107c41]/5 dark:bg-[#107c41]/10' },
            { label: 'Suspended Audit', value: drivers.filter(d => d.status === 'Suspended').length, color: 'border-l-4 border-l-[#a80000] bg-[#a80000]/5 dark:bg-[#a80000]/10' },
            { label: 'Avg Safety Rating', value: `${(drivers.reduce((sum, d) => sum + (d.safetyScore || 0), 0) / (drivers.length || 1)).toFixed(0)}%`, color: 'border-l-4 border-l-[#d83b01] bg-[#d83b01]/5 dark:bg-[#d83b01]/10' }
          ].map((card, i) => (
            <div key={i} className={`ops-card !p-4 ${card.color}`}>
              <span className="text-[9px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest">{card.label}</span>
              <p className="text-lg font-bold text-zinc-900 dark:text-white mt-1 leading-none">{card.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Query filters */}
      <div className="ops-card">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 gap-3 md:grid-cols-5">
          {/* Search box */}
          <div className="flex items-center gap-2 rounded border border-[#d1d1d1] bg-white px-2.5 py-1.5 md:col-span-2 transition focus-within:border-[#0f6cbd] dark:border-[#525252] dark:bg-[#2d2d2d] dark:focus-within:border-[#2881e0]">
            <Search className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
            <input
              type="text"
              placeholder="Search driver name or license..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 bg-transparent text-xs text-zinc-800 placeholder-zinc-400 outline-none dark:text-zinc-200"
            />
          </div>

          {/* Status filter */}
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded border border-[#d1d1d1] bg-white px-3 py-1.5 text-xs text-zinc-700 outline-none transition focus:border-[#0f6cbd] dark:border-[#525252] dark:bg-[#2d2d2d] dark:text-zinc-300"
          >
            <option value="">All Statuses</option>
            <option value="Available">Available</option>
            <option value="On Trip">On Trip</option>
            <option value="Off Duty">Off Duty</option>
            <option value="Suspended">Suspended</option>
          </select>

          {/* License category filter */}
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded border border-[#d1d1d1] bg-white px-3 py-1.5 text-xs text-zinc-700 outline-none transition focus:border-[#0f6cbd] dark:border-[#525252] dark:bg-[#2d2d2d] dark:text-zinc-300"
          >
            <option value="">All Categories</option>
            <option value="HMV">HMV (Heavy)</option>
            <option value="LMV">LMV (Light)</option>
            <option value="MCWG">MCWG (Motorcycle)</option>
            <option value="HGMV">HGMV (Goods)</option>
          </select>

          <button 
            type="submit"
            className="rounded border border-[#d1d1d1] bg-white hover:bg-[#f3f3f3] text-zinc-700 dark:border-[#525252] dark:bg-[#2d2d2d] dark:hover:bg-[#333333] dark:text-zinc-300 py-1.5 px-4 text-xs font-semibold transition duration-150 cursor-pointer"
          >
            Apply Query
          </button>
        </form>

        {/* View Mode Toggle Row */}
        <div className="mt-4 pt-4 border-t border-[#e0e0e0] dark:border-[#333333] flex justify-between items-center">
          <div className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">
            Display Layout Mode
          </div>
          <div className="flex rounded border border-[#d1d1d1] p-0.5 bg-[#f9f9f9] dark:border-[#525252] dark:bg-[#2d2d2d]">
            <button 
              type="button" 
              onClick={() => setViewMode('list')} 
              className={`px-3 py-1 text-[10px] font-semibold rounded-sm transition ${viewMode === 'list' ? 'bg-white text-zinc-900 shadow-sm dark:bg-[#292929] dark:text-white' : 'text-zinc-400 hover:text-zinc-600'}`}
            >
              List View
            </button>
            <button 
              type="button" 
              onClick={() => setViewMode('grid')} 
              className={`px-3 py-1 text-[10px] font-semibold rounded-sm transition ${viewMode === 'grid' ? 'bg-white text-zinc-900 shadow-sm dark:bg-[#292929] dark:text-white' : 'text-zinc-400 hover:text-zinc-600'}`}
            >
              Grid View
            </button>
          </div>
        </div>
      </div>

      {/* Grid List */}
      {loading ? (
        <TableSkeleton cols={8} />
      ) : drivers.length === 0 ? (
        <div className="flex flex-col items-center justify-center ops-card border-dashed py-12 text-center">
          <Users className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-600" />
          <h3 className="text-sm font-semibold text-zinc-800 dark:text-white">No drivers found</h3>
          <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">Verify filter criteria or register a new driver profile.</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {drivers.map((d) => (
              <div 
                key={d._id} 
                className="ops-card hover:border-zinc-300 dark:hover:border-zinc-600 transition"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-805 dark:text-zinc-100">{d.name}</h4>
                    <p className="text-[10px] text-slate-400 dark:text-zinc-500">{d.licenseNumber} &bull; {d.licenseCategory}</p>
                  </div>
                  <StatusBadge status={d.status} />
                </div>

                <div className="mt-4 space-y-2">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-slate-400">Contact</span>
                    <span className="font-semibold text-slate-755 dark:text-zinc-200">{d.contactNumber}</span>
                  </div>
                  <div className="flex justify-between text-[10px]">
                    <span className="text-slate-400">License Expiry</span>
                    <span className={`font-semibold ${new Date(d.licenseExpiryDate) < new Date() ? 'text-red-500 font-bold' : 'text-slate-755 dark:text-zinc-200'}`}>{new Date(d.licenseExpiryDate).toLocaleDateString()}</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px]">
                      <span className="text-slate-400">Safety Score</span>
                      <span className="font-semibold text-slate-755 dark:text-zinc-200">{d.safetyScore}/100</span>
                    </div>
                    <div className="w-full bg-[#f3f3f3] dark:bg-[#333333] h-1.5 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${d.safetyScore >= 90 ? 'bg-[#107c41]' : d.safetyScore >= 75 ? 'bg-[#0f6cbd]' : 'bg-amber-500'}`} style={{ width: `${d.safetyScore}%` }}></div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 dark:border-zinc-800/60 flex justify-between items-center text-[10px]">
                  <span className="text-slate-500 dark:text-zinc-500 font-medium">Region: {d.region}</span>
                  {isSafetyOfficer && (
                    <div className="relative">
                      <button 
                        onClick={() => setActiveMenuId(activeMenuId === d._id ? null : d._id)} 
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
                        title="Actions"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                      {activeMenuId === d._id && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setActiveMenuId(null)}></div>
                          <div className="absolute right-0 bottom-full mb-1 w-28 rounded-lg border border-slate-200 bg-white p-1 shadow-lg dark:border-zinc-800 dark:bg-[#18181b] z-20 text-left">
                            <button 
                              onClick={() => { setActiveMenuId(null); openEditForm(d); }}
                              className="flex w-full items-center gap-1.5 rounded px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-zinc-800 text-[10px] font-bold text-slate-705 dark:text-zinc-350 cursor-pointer"
                            >
                              <Edit className="h-3 w-3" /> Edit
                            </button>
                            <button 
                              onClick={() => { setActiveMenuId(null); handleDeleteClick(d._id); }}
                              className="flex w-full items-center gap-1.5 rounded px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-zinc-800 text-[10px] font-bold text-red-655 cursor-pointer"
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

          {/* Pagination inside grid mode */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 px-6 py-3.5 dark:border-[#27272a]">
              <span className="text-xs text-slate-500">
                Page <span className="font-semibold text-slate-800 dark:text-zinc-200">{pagination.page}</span> of <span className="font-semibold text-slate-800 dark:text-zinc-200">{pagination.pages}</span>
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
        <div className="ops-card overflow-hidden !p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm animate-fade-in">
              <thead className="bg-[#f9f9f9] text-[10px] font-semibold text-zinc-500 uppercase tracking-wider dark:bg-[#2d2d2d] dark:text-zinc-400 border-b border-[#e0e0e0] dark:border-[#333333]">
                <tr>
                  <th className="py-3.5 px-6">Driver</th>
                  <th className="py-3.5 px-4">License Number</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">License Expiry</th>
                  <th className="py-3.5 px-4">Contact</th>
                  <th className="py-3.5 px-4">Safety Score</th>
                  <th className="py-3.5 px-4">Status</th>
                  {isSafetyOfficer && <th className="py-3.5 px-6 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0f0f0] dark:divide-[#2d2d2d] text-xs text-zinc-700 dark:text-zinc-400">
                {drivers.map((d) => {
                  const compliance = getLicenseCompliance(d.licenseExpiryDate);
                  const safety = getSafetyScoreMeta(d.safetyScore);
                  const CompIcon = compliance.icon;

                  return (
                    <tr key={d._id} className="hover:bg-[#f9f9f9] dark:hover:bg-[#2d2d2d]/40 transition-colors">
                      <td className="py-4 px-6 font-bold text-slate-905 dark:text-white">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e8f3fb] text-[#0f6cbd] dark:bg-[#0f6cbd]/15 dark:text-[#479ef5] font-semibold uppercase text-xs">
                            {d.name.slice(0, 2)}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-800 dark:text-zinc-200">{d.name}</div>
                            <div className="text-[10px] text-slate-400 dark:text-zinc-550">{d.region}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 font-mono font-medium">{d.licenseNumber}</td>
                      <td className="py-4 px-4 font-semibold text-slate-700 dark:text-zinc-300">{d.licenseCategory}</td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center gap-1 border rounded-lg px-2 py-0.5 font-semibold text-[10px] ${compliance.style}`}>
                          <CompIcon className="h-3.5 w-3.5" />
                          {compliance.label}
                        </span>
                        <div className="text-[9px] text-slate-400 dark:text-zinc-550 mt-0.5">
                          {new Date(d.licenseExpiryDate).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="py-4 px-4 font-mono">{d.contactNumber}</td>
                      <td className="py-4 px-4">
                        <div className="w-28">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-[10px] text-slate-750 dark:text-zinc-300">{d.safetyScore}/100</span>
                            <span className={`rounded px-1 text-[8px] font-extrabold uppercase ${safety.style}`}>
                              {safety.label}
                            </span>
                          </div>
                          {/* Progress bar */}
                          <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-[#27272a] overflow-hidden">
                            <div className={`h-full rounded-full ${safety.progress}`} style={{ width: `${d.safetyScore}%` }}></div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <StatusBadge status={d.status} />
                      </td>
                      {isSafetyOfficer && (
                        <td className="py-4 px-6 text-right">
                          <div className="flex justify-end relative">
                            <button
                              onClick={() => setActiveMenuId(activeMenuId === d._id ? null : d._id)}
                              className="rounded p-1 text-slate-400 hover:bg-slate-50 hover:text-slate-655 dark:hover:bg-[#27272a] dark:hover:text-slate-200 cursor-pointer"
                              title="Actions"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </button>
                            {activeMenuId === d._id && (
                              <>
                                <div className="fixed inset-0 z-10" onClick={() => setActiveMenuId(null)}></div>
                                <div className="absolute right-0 mt-1 w-28 rounded-lg border border-slate-200 bg-white p-1 shadow-lg dark:border-zinc-800 dark:bg-[#18181b] z-20 text-left">
                                  <button
                                    onClick={() => { setActiveMenuId(null); openEditForm(d); }}
                                    className="flex w-full items-center gap-1.5 rounded px-2.5 py-1.5 hover:bg-slate-50 dark:hover:bg-zinc-800 text-[10px] font-bold text-slate-705 dark:text-zinc-350 cursor-pointer"
                                  >
                                    <Edit className="h-3 w-3" /> Edit
                                  </button>
                                  <button
                                    onClick={() => { setActiveMenuId(null); handleDeleteClick(d._id); }}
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
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between border-t border-[#e0e0e0] px-6 py-3.5 dark:border-[#333333]">
              <span className="text-xs text-slate-550">
                Showing page <span className="font-semibold text-slate-800 dark:text-zinc-200">{pagination.page}</span> of <span className="font-semibold text-slate-800 dark:text-zinc-200">{pagination.pages}</span>
              </span>
              <div className="flex gap-2">
                <button
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                  className="rounded border border-[#d1d1d1] p-1.5 hover:bg-[#f3f3f3] disabled:opacity-40 dark:border-[#525252] dark:hover:bg-[#333333]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  disabled={page === pagination.pages}
                  onClick={() => setPage(page + 1)}
                  className="rounded border border-[#d1d1d1] p-1.5 hover:bg-[#f3f3f3] disabled:opacity-40 dark:border-[#525252] dark:hover:bg-[#333333]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mutation Form Overlay */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setIsFormOpen(false)}></div>
          <div className="relative w-full max-w-lg transform overflow-hidden rounded-md bg-white p-6 shadow-xl transition-all dark:bg-[#292929] border border-[#e0e0e0] dark:border-[#333333]">
            <button onClick={() => setIsFormOpen(false)} className="absolute right-4 top-4 text-slate-400 hover:text-slate-650 dark:hover:text-slate-200">
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-base font-semibold text-zinc-900 dark:text-white mb-4">
              {editingId ? 'Edit Driver Profile' : 'Add New Driver'}
            </h3>

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs text-left">
              {/* SECTION 1: Basic Information */}
              <div className="border-b border-slate-100 dark:border-zinc-800 pb-2">
                <h4 className="font-bold text-slate-805 dark:text-zinc-205 text-[11px] uppercase tracking-wider mb-2">Basic Information</h4>
                <div className="grid grid-cols-2 gap-4">
                  {/* Name */}
                  <div>
                    <label className="block font-semibold text-slate-655 dark:text-zinc-400 uppercase mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Rajesh Kumar"
                      className="w-full rounded border border-[#d1d1d1] py-2 px-3 outline-none focus:border-[#0f6cbd] dark:border-[#525252] dark:bg-[#2d2d2d] dark:text-zinc-100"
                    />
                  </div>
                  {/* Contact Number */}
                  <div>
                    <label className="block font-semibold text-slate-655 dark:text-zinc-400 uppercase mb-1">Contact Number *</label>
                    <input
                      type="text"
                      required
                      name="contactNumber"
                      value={formData.contactNumber}
                      onChange={handleInputChange}
                      placeholder="+91 98765 43210"
                      className="w-full rounded border border-[#d1d1d1] py-2 px-3 outline-none focus:border-[#0f6cbd] dark:border-[#525252] dark:bg-[#2d2d2d] dark:text-zinc-100"
                    />
                  </div>
                </div>
                
                <div className="mt-3">
                  <label className="block font-semibold text-slate-655 dark:text-zinc-400 uppercase mb-1">Operating Region</label>
                  <select
                    name="region"
                    value={formData.region}
                    onChange={handleInputChange}
                    className="w-full rounded border border-[#d1d1d1] py-2 px-3 outline-none focus:border-[#0f6cbd] dark:border-[#525252] dark:bg-[#2d2d2d] dark:text-zinc-100"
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

              {/* SECTION 2: License & Compliance */}
              <div className="border-b border-slate-100 dark:border-zinc-800 pb-2">
                <h4 className="font-bold text-slate-805 dark:text-zinc-205 text-[11px] uppercase tracking-wider mb-2">License & Compliance</h4>
                <div className="grid grid-cols-3 gap-4">
                  {/* License Number */}
                  <div>
                    <label className="block font-semibold text-slate-655 dark:text-zinc-400 uppercase mb-1">License No. *</label>
                    <input
                      type="text"
                      required
                      name="licenseNumber"
                      value={formData.licenseNumber}
                      onChange={handleInputChange}
                      placeholder="DL1420200004561"
                      disabled={!!editingId}
                      className="w-full rounded border border-[#d1d1d1] py-2 px-3 outline-none focus:border-[#0f6cbd] dark:border-[#525252] dark:bg-[#2d2d2d] dark:text-zinc-100"
                    />
                  </div>
                  {/* License Category */}
                  <div>
                    <label className="block font-semibold text-slate-655 dark:text-zinc-400 uppercase mb-1">Category</label>
                    <select
                      name="licenseCategory"
                      value={formData.licenseCategory}
                      onChange={handleInputChange}
                      className="w-full rounded border border-[#d1d1d1] py-2 px-3 outline-none focus:border-[#0f6cbd] dark:border-[#525252] dark:bg-[#2d2d2d] dark:text-zinc-100"
                    >
                      <option value="HMV">HMV (Heavy)</option>
                      <option value="LMV">LMV (Light)</option>
                      <option value="MCWG">MCWG (Motorcycle)</option>
                      <option value="HGMV">HGMV (Goods)</option>
                    </select>
                  </div>
                  {/* License Expiry Date */}
                  <div>
                    <label className="block font-semibold text-slate-655 dark:text-zinc-400 uppercase mb-1">Expiry Date *</label>
                    <input
                      type="date"
                      required
                      name="licenseExpiryDate"
                      value={formData.licenseExpiryDate}
                      onChange={handleInputChange}
                      className="w-full rounded border border-[#d1d1d1] py-2 px-3 outline-none focus:border-[#0f6cbd] dark:border-[#525252] dark:bg-[#2d2d2d] dark:text-zinc-100"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 3: Performance & Status */}
              <div>
                <h4 className="font-bold text-slate-805 dark:text-zinc-205 text-[11px] uppercase tracking-wider mb-2">Performance & Status</h4>
                <div className="grid grid-cols-2 gap-4">
                  {/* Safety Score */}
                  <div>
                    <label className="block font-semibold text-slate-655 dark:text-zinc-400 uppercase mb-1">Safety Score (0-100)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      name="safetyScore"
                      value={formData.safetyScore}
                      onChange={handleInputChange}
                      className="w-full rounded border border-[#d1d1d1] py-2 px-3 outline-none focus:border-[#0f6cbd] dark:border-[#525252] dark:bg-[#2d2d2d] dark:text-zinc-100"
                    />
                  </div>
                  {/* Status */}
                  <div>
                    <label className="block font-semibold text-slate-655 dark:text-zinc-400 uppercase mb-1">Status</label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      className="w-full rounded border border-[#d1d1d1] py-2 px-3 outline-none focus:border-[#0f6cbd] dark:border-[#525252] dark:bg-[#2d2d2d] dark:text-zinc-100"
                    >
                      <option value="Available">Available</option>
                      <option value="On Trip">On Trip</option>
                      <option value="Off Duty">Off Duty</option>
                      <option value="Suspended">Suspended</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="rounded border border-[#d1d1d1] px-4 py-1.5 text-xs hover:bg-[#f3f3f3] dark:border-[#525252] dark:hover:bg-[#333333] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded bg-[#0f6cbd] text-white px-4 py-1.5 text-xs hover:bg-[#005a9e] font-semibold cursor-pointer"
                >
                  {editingId ? 'Save Edits' : 'Register Driver'}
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

export default Drivers;
