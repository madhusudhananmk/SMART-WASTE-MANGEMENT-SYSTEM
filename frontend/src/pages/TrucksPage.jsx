import React, { useState, useEffect } from 'react';
import { truckService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';

export default function TrucksPage() {
  const { hasRole } = useAuth();
  const [trucks, setTrucks] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', page: 1 });
  const [showModal, setShowModal] = useState(false);
  const [editTruck, setEditTruck] = useState(null);
  const [form, setForm] = useState({});

  const loadTrucks = () => {
    setLoading(true);
    truckService.list(filters).then((res) => {
      setTrucks(res.data.data.items);
      setPagination(res.data.data);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { loadTrucks(); }, [filters]);

  const handleCreate = () => {
    setEditTruck(null);
    setForm({ truck_code: '', plate_number: '', model: '', capacity_kg: 5000, fuel_capacity_liters: 100, fuel_type: 'diesel' });
    setShowModal(true);
  };

  const handleEdit = (truck) => {
    setEditTruck(truck);
    setForm({ ...truck });
    setShowModal(true);
  };

  const handleSave = async () => {
    try {
      if (editTruck) {
        await truckService.update(editTruck.id, form);
        toast.success('Truck updated');
      } else {
        await truckService.create(form);
        toast.success('Truck created');
      }
      setShowModal(false);
      loadTrucks();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error saving truck');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this truck?')) return;
    try {
      await truckService.delete(id);
      toast.success('Truck deleted');
      loadTrucks();
    } catch {
      toast.error('Error deleting truck');
    }
  };

  const getFuelColor = (pct) => pct > 50 ? 'green' : pct > 20 ? 'orange' : 'red';

  return (
    <div>
      <h1 className="page-title">Truck Management</h1>
      <div className="toolbar">
        <div className="toolbar-filters">
          <select className="form-control" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })} style={{ width: 150 }}>
            <option value="">All Status</option>
            <option value="available">Available</option>
            <option value="on_route">On Route</option>
            <option value="maintenance">Maintenance</option>
            <option value="offline">Offline</option>
          </select>
        </div>
        {hasRole('admin') && (
          <button className="btn btn-primary" onClick={handleCreate}><FaPlus /> Add Truck</button>
        )}
      </div>

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Plate</th>
                <th>Model</th>
                <th>Fuel</th>
                <th>Load</th>
                <th>Fuel Type</th>
                <th>Status</th>
                {hasRole('admin') && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="8"><div className="spinner" /></td></tr>
              ) : trucks.map((t) => (
                <tr key={t.id}>
                  <td><strong>{t.truck_code}</strong></td>
                  <td>{t.plate_number}</td>
                  <td>{t.model}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="progress-bar" style={{ width: 80 }}>
                        <div className={`progress-fill ${getFuelColor(t.fuel_percentage)}`} style={{ width: `${t.fuel_percentage}%` }} />
                      </div>
                      <span style={{ fontSize: '0.75rem' }}>{t.fuel_percentage}%</span>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="progress-bar" style={{ width: 80 }}>
                        <div className={`progress-fill ${t.load_percentage > 85 ? 'red' : t.load_percentage > 50 ? 'orange' : 'green'}`} style={{ width: `${t.load_percentage}%` }} />
                      </div>
                      <span style={{ fontSize: '0.75rem' }}>{t.load_percentage}%</span>
                    </div>
                  </td>
                  <td style={{ textTransform: 'uppercase', fontSize: '0.75rem' }}>{t.fuel_type}</td>
                  <td><span className={`badge-status badge-${t.status}`}>{t.status}</span></td>
                  {hasRole('admin') && (
                    <td>
                      <button className="btn btn-sm btn-secondary" onClick={() => handleEdit(t)} style={{ marginRight: 4 }}><FaEdit /></button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(t.id)}><FaTrash /></button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editTruck ? 'Edit Truck' : 'Add New Truck'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <div className="form-group">
              <label>Truck Code</label>
              <input className="form-control" value={form.truck_code || ''} onChange={(e) => setForm({ ...form, truck_code: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Plate Number</label>
              <input className="form-control" value={form.plate_number || ''} onChange={(e) => setForm({ ...form, plate_number: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Model</label>
              <input className="form-control" value={form.model || ''} onChange={(e) => setForm({ ...form, model: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Capacity (kg)</label>
              <input className="form-control" type="number" value={form.capacity_kg || ''} onChange={(e) => setForm({ ...form, capacity_kg: parseFloat(e.target.value) })} />
            </div>
            <div className="form-group">
              <label>Fuel Type</label>
              <select className="form-control" value={form.fuel_type || 'diesel'} onChange={(e) => setForm({ ...form, fuel_type: e.target.value })}>
                <option value="diesel">Diesel</option>
                <option value="electric">Electric</option>
                <option value="cng">CNG</option>
              </select>
            </div>
            <div className="form-group">
              <label>Fuel Capacity (liters)</label>
              <input className="form-control" type="number" value={form.fuel_capacity_liters || ''} onChange={(e) => setForm({ ...form, fuel_capacity_liters: parseFloat(e.target.value) })} />
            </div>
            <button className="btn btn-primary" onClick={handleSave} style={{ width: '100%' }}>{editTruck ? 'Update' : 'Create'}</button>
          </div>
        </div>
      )}
    </div>
  );
}
