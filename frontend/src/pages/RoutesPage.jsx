import React, { useState, useEffect } from 'react';
import { routeService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { FaMagic, FaPlay, FaCheck, FaEye } from 'react-icons/fa';

export default function RoutesPage() {
  const { hasRole } = useAuth();
  const [routes, setRoutes] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', zone: '', page: 1 });
  const [showOptimize, setShowOptimize] = useState(false);
  const [optimizeForm, setOptimizeForm] = useState({ zone: 'Zone-A' });
  const [routeDetail, setRouteDetail] = useState(null);
  const [optimizing, setOptimizing] = useState(false);

  const loadRoutes = () => {
    setLoading(true);
    routeService.list(filters).then((res) => {
      setRoutes(res.data.data.items);
      setPagination(res.data.data);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { loadRoutes(); }, [filters]);

  const handleOptimize = async () => {
    setOptimizing(true);
    try {
      const res = await routeService.optimize(optimizeForm);
      toast.success('Route optimized!');
      setShowOptimize(false);
      loadRoutes();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Optimization failed');
    } finally {
      setOptimizing(false);
    }
  };

  const handleGenerateAll = async () => {
    try {
      await routeService.generateAll();
      toast.success('All routes generated');
      loadRoutes();
    } catch {
      toast.error('Error generating routes');
    }
  };

  const handleStartRoute = async (id) => {
    try {
      await routeService.startRoute(id);
      toast.success('Route started');
      loadRoutes();
    } catch {
      toast.error('Error starting route');
    }
  };

  const handleCompleteRoute = async (id) => {
    try {
      await routeService.completeRoute(id);
      toast.success('Route completed');
      loadRoutes();
    } catch {
      toast.error('Error completing route');
    }
  };

  const handleViewRoute = async (id) => {
    try {
      const res = await routeService.get(id);
      setRouteDetail(res.data.data);
    } catch {
      toast.error('Error loading route');
    }
  };

  return (
    <div>
      <h1 className="page-title">Route Management</h1>
      <div className="toolbar">
        <div className="toolbar-filters">
          <select className="form-control" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })} style={{ width: 140 }}>
            <option value="">All Status</option>
            <option value="planned">Planned</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {hasRole('admin', 'supervisor') && (
            <button className="btn btn-primary" onClick={() => setShowOptimize(true)}><FaMagic /> Optimize Route</button>
          )}
          {hasRole('admin') && (
            <button className="btn btn-secondary" onClick={handleGenerateAll}>Generate All</button>
          )}
        </div>
      </div>

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Route Name</th>
                <th>Zone</th>
                <th>Distance</th>
                <th>Est. Time</th>
                <th>Fuel Est.</th>
                <th>Score</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="10"><div className="spinner" /></td></tr>
              ) : routes.length === 0 ? (
                <tr><td colSpan="10" style={{ textAlign: 'center', padding: 40 }}>No routes found</td></tr>
              ) : routes.map((r) => (
                <tr key={r.id}>
                  <td><strong>{r.route_code}</strong></td>
                  <td>{r.route_name}</td>
                  <td>{r.zone}</td>
                  <td>{r.planned_distance_km} km</td>
                  <td>{r.estimated_duration_min} min</td>
                  <td>{r.fuel_estimate_liters} L</td>
                  <td>
                    <span style={{ color: r.optimization_score >= 80 ? '#2ecc71' : r.optimization_score >= 60 ? '#f39c12' : '#e74c3c', fontWeight: 700 }}>
                      {r.optimization_score}
                    </span>
                  </td>
                  <td>{r.scheduled_date}</td>
                  <td><span className={`badge-status badge-${r.status}`}>{r.status}</span></td>
                  <td>
                    <button className="btn btn-sm btn-secondary" onClick={() => handleViewRoute(r.id)} title="View" style={{ marginRight: 4 }}><FaEye /></button>
                    {r.status === 'planned' && hasRole('admin', 'supervisor', 'driver') && (
                      <button className="btn btn-sm btn-success" onClick={() => handleStartRoute(r.id)} title="Start" style={{ marginRight: 4 }}><FaPlay /></button>
                    )}
                    {r.status === 'in_progress' && hasRole('admin', 'supervisor', 'driver') && (
                      <button className="btn btn-sm btn-primary" onClick={() => handleCompleteRoute(r.id)} title="Complete"><FaCheck /></button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showOptimize && (
        <div className="modal-overlay" onClick={() => setShowOptimize(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Optimize Route</h2>
              <button className="modal-close" onClick={() => setShowOptimize(false)}>&times;</button>
            </div>
            <div className="form-group">
              <label>Select Zone</label>
              <select className="form-control" value={optimizeForm.zone} onChange={(e) => setOptimizeForm({ ...optimizeForm, zone: e.target.value })}>
                <option value="Zone-A">Zone A</option>
                <option value="Zone-B">Zone B</option>
                <option value="Zone-C">Zone C</option>
                <option value="Zone-D">Zone D</option>
              </select>
            </div>
            <button className="btn btn-primary" onClick={handleOptimize} disabled={optimizing} style={{ width: '100%' }}>
              {optimizing ? 'Optimizing...' : 'Run Optimization'}
            </button>
          </div>
        </div>
      )}

      {routeDetail && (
        <div className="modal-overlay" onClick={() => setRouteDetail(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 600 }}>
            <div className="modal-header">
              <h2>{routeDetail.route_code} - {routeDetail.route_name}</h2>
              <button className="modal-close" onClick={() => setRouteDetail(null)}>&times;</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
              <div><strong>Zone:</strong> {routeDetail.zone}</div>
              <div><strong>Distance:</strong> {routeDetail.planned_distance_km} km</div>
              <div><strong>Duration:</strong> {routeDetail.estimated_duration_min} min</div>
              <div><strong>Fuel:</strong> {routeDetail.fuel_estimate_liters} L</div>
              <div><strong>Score:</strong> {routeDetail.optimization_score}</div>
              <div><strong>Status:</strong> <span className={`badge-status badge-${routeDetail.status}`}>{routeDetail.status}</span></div>
            </div>
            <h3 style={{ fontSize: '0.9rem', marginBottom: 8 }}>Bin Sequence</h3>
            <table>
              <thead>
                <tr><th>#</th><th>Bin Code</th><th>ETA</th><th>Status</th></tr>
              </thead>
              <tbody>
                {routeDetail.bins?.map((rb) => (
                  <tr key={rb.id}>
                    <td>{rb.sequence_order}</td>
                    <td>{rb.bin_code}</td>
                    <td>{rb.estimated_arrival}</td>
                    <td><span className={`badge-status badge-${rb.collection_status}`}>{rb.collection_status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
