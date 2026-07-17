import React, { useState, useEffect } from 'react';
import { binService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { FaPlus, FaEdit, FaTrash, FaSearch } from 'react-icons/fa';

export default function BinsPage() {
  const { hasRole } = useAuth();
  const [bins, setBins] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ zone: '', status: '', bin_type: '', search: '', page: 1 });
  const [showModal, setShowModal] = useState(false);
  const [editBin, setEditBin] = useState(null);
  const [form, setForm] = useState({});

  const loadBins = () => {
    setLoading(true);
    binService.list(filters).then((res) => {
      setBins(res.data.data.items);
      setPagination(res.data.data);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { loadBins(); }, [filters]);

  const handleCreate = () => {
    setEditBin(null);
    setForm({ bin_code: '', latitude: 28.62, longitude: 77.21, address: '', zone: 'Zone-A', capacity_kg: 100, bin_type: 'general' });
    setShowModal(true);
  };

  const handleEdit = (bin) => {
    setEditBin(bin);
    setForm({ ...bin });
    setShowModal(true);
  };

  const handleSave = async () => {
    try {
      if (editBin) {
        await binService.update(editBin.id, form);
        toast.success('Bin updated');
      } else {
        await binService.create(form);
        toast.success('Bin created');
      }
      setShowModal(false);
      loadBins();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error saving bin');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this bin?')) return;
    try {
      await binService.delete(id);
      toast.success('Bin deleted');
      loadBins();
    } catch (err) {
      toast.error('Error deleting bin');
    }
  };

  const getFillColor = (level) => {
    if (level >= 85) return 'red';
    if (level >= 60) return 'orange';
    return 'green';
  };

  return (
    <div>
      <h1 className="page-title">Waste Bin Management</h1>

      <div className="toolbar">
        <div className="toolbar-filters">
          <input
            className="form-control"
            placeholder="Search bins..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
            style={{ width: 200 }}
          />
          <select className="form-control" value={filters.zone} onChange={(e) => setFilters({ ...filters, zone: e.target.value, page: 1 })} style={{ width: 140 }}>
            <option value="">All Zones</option>
            <option value="Zone-A">Zone A</option>
            <option value="Zone-B">Zone B</option>
            <option value="Zone-C">Zone C</option>
            <option value="Zone-D">Zone D</option>
          </select>
          <select className="form-control" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })} style={{ width: 140 }}>
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="overflowing">Overflowing</option>
            <option value="maintenance">Maintenance</option>
            <option value="inactive">Inactive</option>
          </select>
          <select className="form-control" value={filters.bin_type} onChange={(e) => setFilters({ ...filters, bin_type: e.target.value, page: 1 })} style={{ width: 140 }}>
            <option value="">All Types</option>
            <option value="general">General</option>
            <option value="recyclable">Recyclable</option>
            <option value="organic">Organic</option>
            <option value="hazardous">Hazardous</option>
          </select>
        </div>
        {hasRole('admin', 'supervisor') && (
          <button className="btn btn-primary" onClick={handleCreate}><FaPlus /> Add Bin</button>
        )}
      </div>

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Zone</th>
                <th>Type</th>
                <th>Fill Level</th>
                <th>Capacity</th>
                <th>Status</th>
                <th>Address</th>
                {hasRole('admin', 'supervisor') && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="8"><div className="spinner" /></td></tr>
              ) : bins.length === 0 ? (
                <tr><td colSpan="8" style={{ textAlign: 'center', padding: 40 }}>No bins found</td></tr>
              ) : bins.map((b) => (
                <tr key={b.id}>
                  <td><strong>{b.bin_code}</strong></td>
                  <td>{b.zone}</td>
                  <td style={{ textTransform: 'capitalize' }}>{b.bin_type}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="progress-bar" style={{ width: 100 }}>
                        <div className={`progress-fill ${getFillColor(b.current_fill_level)}`} style={{ width: `${b.current_fill_level}%` }} />
                      </div>
                      <span style={{ fontSize: '0.75rem' }}>{b.current_fill_level}%</span>
                    </div>
                  </td>
                  <td>{b.capacity_kg} kg</td>
                  <td><span className={`badge-status badge-${b.status}`}>{b.status}</span></td>
                  <td style={{ fontSize: '0.78rem', maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.address}</td>
                  {hasRole('admin', 'supervisor') && (
                    <td>
                      <button className="btn btn-sm btn-secondary" onClick={() => handleEdit(b)} style={{ marginRight: 4 }}><FaEdit /></button>
                      {hasRole('admin') && <button className="btn btn-sm btn-danger" onClick={() => handleDelete(b.id)}><FaTrash /></button>}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {pagination.pages > 1 && (
          <div style={{ padding: '12px 16px', display: 'flex', justifyContent: 'center', gap: 8 }}>
            {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
              <button key={p} className={`btn btn-sm ${p === pagination.current_page ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilters({ ...filters, page: p })}>
                {p}
              </button>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editBin ? 'Edit Bin' : 'Add New Bin'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <div className="form-group">
              <label>Bin Code</label>
              <input className="form-control" value={form.bin_code || ''} onChange={(e) => setForm({ ...form, bin_code: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Latitude</label>
              <input className="form-control" type="number" step="0.0001" value={form.latitude || ''} onChange={(e) => setForm({ ...form, latitude: parseFloat(e.target.value) })} />
            </div>
            <div className="form-group">
              <label>Longitude</label>
              <input className="form-control" type="number" step="0.0001" value={form.longitude || ''} onChange={(e) => setForm({ ...form, longitude: parseFloat(e.target.value) })} />
            </div>
            <div className="form-group">
              <label>Address</label>
              <input className="form-control" value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Zone</label>
              <select className="form-control" value={form.zone || ''} onChange={(e) => setForm({ ...form, zone: e.target.value })}>
                <option value="Zone-A">Zone A</option>
                <option value="Zone-B">Zone B</option>
                <option value="Zone-C">Zone C</option>
                <option value="Zone-D">Zone D</option>
              </select>
            </div>
            <div className="form-group">
              <label>Bin Type</label>
              <select className="form-control" value={form.bin_type || ''} onChange={(e) => setForm({ ...form, bin_type: e.target.value })}>
                <option value="general">General</option>
                <option value="recyclable">Recyclable</option>
                <option value="organic">Organic</option>
                <option value="hazardous">Hazardous</option>
              </select>
            </div>
            <div className="form-group">
              <label>Capacity (kg)</label>
              <input className="form-control" type="number" value={form.capacity_kg || ''} onChange={(e) => setForm({ ...form, capacity_kg: parseFloat(e.target.value) })} />
            </div>
            <button className="btn btn-primary" onClick={handleSave} style={{ width: '100%' }}>{editBin ? 'Update' : 'Create'}</button>
          </div>
        </div>
      )}
    </div>
  );
}
