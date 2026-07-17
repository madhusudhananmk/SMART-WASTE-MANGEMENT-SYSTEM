import React, { useState, useEffect } from 'react';
import { dashboardService } from '../services/api';
import { FaRecycle, FaTruck, FaExclamationTriangle, FaCheckCircle, FaTachometerAlt, FaBolt } from 'react-icons/fa';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, ArcElement, BarElement, Tooltip, Legend, Filler } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, BarElement, Tooltip, Legend, Filler);

export default function DashboardPage() {
  const [overview, setOverview] = useState(null);
  const [wasteTrend, setWasteTrend] = useState(null);
  const [zoneStats, setZoneStats] = useState(null);
  const [binTypes, setBinTypes] = useState(null);
  const [truckUtil, setTruckUtil] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dashboardService.getOverview(),
      dashboardService.getWasteTrend(14),
      dashboardService.getZoneStats(),
      dashboardService.getBinTypeDistribution(),
      dashboardService.getTruckUtilization(),
    ]).then(([ov, wt, zs, bt, tu]) => {
      setOverview(ov.data.data);
      setWasteTrend(wt.data.data);
      setZoneStats(zs.data.data);
      setBinTypes(bt.data.data);
      setTruckUtil(tu.data.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner" />;

  const trendData = wasteTrend ? {
    labels: wasteTrend.labels.map(d => d.substring(5)),
    datasets: [{
      label: 'Waste Collected (kg)',
      data: wasteTrend.waste_kg,
      borderColor: '#00b4d8',
      backgroundColor: 'rgba(0,180,216,0.1)',
      fill: true,
      tension: 0.4,
    }],
  } : null;

  const zoneData = zoneStats ? {
    labels: zoneStats.map(z => z.zone),
    datasets: [{
      label: 'Avg Fill Level %',
      data: zoneStats.map(z => z.avg_fill_level),
      backgroundColor: ['#0f3460', '#00b4d8', '#e94560', '#2ecc71'],
    }],
  } : null;

  const typeData = binTypes ? {
    labels: binTypes.labels.map(l => l.charAt(0).toUpperCase() + l.slice(1)),
    datasets: [{
      data: binTypes.counts,
      backgroundColor: ['#0f3460', '#00b4d8', '#2ecc71', '#e74c3c'],
    }],
  } : null;

  return (
    <div>
      <h1 className="page-title">Dashboard</h1>

      {overview && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue"><FaRecycle /></div>
            <div className="stat-info">
              <h3>{overview.bins?.total}</h3>
              <p>Total Bins ({overview.bins?.active} active)</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon red"><FaExclamationTriangle /></div>
            <div className="stat-info">
              <h3>{overview.bins?.overflowing}</h3>
              <p>Overflowing Bins</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green"><FaTruck /></div>
            <div className="stat-info">
              <h3>{overview.trucks?.available}/{overview.trucks?.total}</h3>
              <p>Available Trucks</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon cyan"><FaBolt /></div>
            <div className="stat-info">
              <h3>{overview.collections?.today_waste_kg} kg</h3>
              <p>Today's Collection</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon orange"><FaTachometerAlt /></div>
            <div className="stat-info">
              <h3>{overview.bins?.avg_fill_level}%</h3>
              <p>Average Fill Level</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green"><FaCheckCircle /></div>
            <div className="stat-info">
              <h3>{overview.routes?.completed}/{overview.routes?.pending + overview.routes?.completed}</h3>
              <p>Routes Completed Today</p>
            </div>
          </div>
        </div>
      )}

      <div className="charts-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Waste Collection Trend</h3>
          </div>
          {trendData && <Line data={trendData} options={{ responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }} />}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Zone Fill Levels</h3>
          </div>
          {zoneData && <Bar data={zoneData} options={{ responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, max: 100 } } }} />}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Bin Type Distribution</h3>
          </div>
          <div style={{ maxWidth: 300, margin: '0 auto' }}>
            {typeData && <Doughnut data={typeData} options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }} />}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Truck Load Utilization</h3>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Truck</th>
                  <th>Load</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {truckUtil?.map((t) => (
                  <tr key={t.truck_code}>
                    <td>{t.truck_code}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="progress-bar" style={{ flex: 1 }}>
                          <div
                            className={`progress-fill ${t.load_percentage > 85 ? 'red' : t.load_percentage > 50 ? 'orange' : 'green'}`}
                            style={{ width: `${t.load_percentage}%` }}
                          />
                        </div>
                        <span style={{ fontSize: '0.75rem' }}>{t.load_percentage}%</span>
                      </div>
                    </td>
                    <td><span className={`badge-status badge-${t.status}`}>{t.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {overview?.notifications_unread > 0 && (
        <div className="card" style={{ borderLeft: '4px solid #e74c3c' }}>
          <p style={{ fontSize: '0.85rem' }}>
            You have <strong>{overview.notifications_unread}</strong> unread notifications.
            <a href="/notifications" style={{ marginLeft: 8, color: '#00b4d8' }}>View all</a>
          </p>
        </div>
      )}
    </div>
  );
}
