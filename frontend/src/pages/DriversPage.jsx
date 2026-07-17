import React, { useState, useEffect } from 'react';
import { driverService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';

export default function DriversPage() {
  const { hasRole } = useAuth();
  const [drivers, setDrivers] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editDriver, setEditDriver] = useState(null);
  const [form, setForm] = useState({});

  const loadDrivers = () => {
    setLoading(true);
    driverService.list({}).then((res) => {
      setDrivers(res.data.data.items);
      setPagination(res.data.data);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { loadDrivers(); }, []);

  const handleCreate = () => {
    setEditDriver(null);
    setForm({ employee_id: '', license_number: '', shift_start: '06:00', shift_end: '14:00' });
    setShowModal(true);
  };

  const handleEdit = (driver) => {
    setEditDriver(driver);
    setForm({ ...driver });
    setShowModal(true);
  };

  const handleSave = async () => {
    try {
      if (editDriver) {
        await driverService.update(editDriver.driver_id || editDriver.id, form);
        toast.success('Driver updated');
      } else {
        await driverService.create(form);
        toast.success('Driver created');
      }
      setShowModal(false);
      loadDrivers();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error saving driver');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this driver?')) return;
    try {
      await driverService.delete(id);
      toast.success('Driver deleted');
      loadDrivers();
    } catch {
      toast.error('Error deleting driver');
    }
  };

  return (
    <div>
      <h1 className="page-title">Driver Management</h1>
      <div className="toolbar">
        <div />
        {hasRole('admin') && (
          <button className="btn btn-primary" onClick={handleCreate}><FaPlus /> Add Driver</button>
        )}
      </div>

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>License</th>
                <th>Shift</th>
                <th>Rating</th>
                <th>Status</th>
                {hasRole('admin') && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="9"><div className="spinner" /></td></tr>
              ) : drivers.map((d) => (
                <tr key={d.driver_id || d.id}>
                  <td><strong>{d.employee_id}</strong></td>
                  <td>{d.full_name}</td>
                  <td>{d.email}</td>
                  <td>{d.phone}</td>
                  <td>{d.license_number}</td>
                  <td style={{ fontSize: '0.78rem' }}>{d.shift_start} - {d.shift_end}</td>
                  <td>{d.rating} ★</td>
                  <td><span className={`badge-status badge-${d.status}`}>{d.status}</span></td>
                  {hasRole('admin') && (
                    <td>
                      <button className="btn btn-sm btn-secondary" onClick={() => handleEdit(d)} style={{ marginRight: 4 }}><FaEdit /></button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(d.driver_id || d.id)}><FaTrash /></button>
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
              <h2>{editDriver ? 'Edit Driver' : 'Add New Driver'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            {!editDriver && (
              <div className="form-group">
                <label>User ID</label>
                <input className="form-control" type="number" value={form.user_id || ''} onChange={(e) => setForm({ ...form, user_id: parseInt(e.target.value) })} />
              </div>
            )}
            <div className="form-group">
              <label>Employee ID</label>
              <input className="form-control" value={form.employee_id || ''} onChange={(e) => setForm({ ...form, employee_id: e.target.value })} />
            </div>
            <div className="form-group">
              <label>License Number</label>
              <input className="form-control" value={form.license_number || ''} onChange={(e) => setForm({ ...form, license_number: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Shift Start</label>
              <input className="form-control" type="time" value={form.shift_start || '06:00'} onChange={(e) => setForm({ ...form, shift_start: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Shift End</label>
              <input className="form-control" type="time" value={form.shift_end || '14:00'} onChange={(e) => setForm({ ...form, shift_end: e.target.value })} />
            </div>
            <button className="btn btn-primary" onClick={handleSave} style={{ width: '100%' }}>{editDriver ? 'Update' : 'Create'}</button>
          </div>
        </div>
      )}
    </div>
  );
}
