import React, { useState } from 'react';
import { reportService } from '../services/api';
import { toast } from 'react-toastify';
import { FaCalendarDay, FaCalendarWeek, FaCalendarAlt, FaDownload } from 'react-icons/fa';
import { Bar, Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Tooltip, Legend);

export default function ReportsPage() {
  const [activeReport, setActiveReport] = useState('daily');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const loadReport = async (type) => {
    setActiveReport(type);
    setLoading(true);
    setReportData(null);
    try {
      let res;
      if (type === 'daily') {
        res = await reportService.getDaily(selectedDate);
      } else if (type === 'weekly') {
        res = await reportService.getWeekly();
      } else {
        const now = new Date();
        res = await reportService.getMonthly(now.getMonth() + 1, now.getFullYear());
      }
      setReportData(res.data.data);
    } catch {
      toast.error('Error loading report');
    } finally {
      setLoading(false);
    }
  };

  const chartData = reportData?.daily ? {
    labels: reportData.daily.map(d => d.date?.substring(5)),
    datasets: [{
      label: 'Waste Collected (kg)',
      data: reportData.daily.map(d => d.waste_kg),
      backgroundColor: 'rgba(0,180,216,0.6)',
      borderColor: '#00b4d8',
      borderWidth: 1,
    }],
  } : reportData?.weekly ? {
    labels: reportData.weekly.map(d => `Week ${d.week}`),
    datasets: [{
      label: 'Waste Collected (kg)',
      data: reportData.weekly.map(d => d.waste_kg),
      backgroundColor: 'rgba(233,69,96,0.6)',
      borderColor: '#e94560',
      borderWidth: 1,
    }],
  } : null;

  return (
    <div>
      <h1 className="page-title">Reports</h1>
      <div className="toolbar">
        <div className="toolbar-filters">
          <button className={`btn ${activeReport === 'daily' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => loadReport('daily')}>
            <FaCalendarDay /> Daily
          </button>
          <button className={`btn ${activeReport === 'weekly' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => loadReport('weekly')}>
            <FaCalendarWeek /> Weekly
          </button>
          <button className={`btn ${activeReport === 'monthly' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => loadReport('monthly')}>
            <FaCalendarAlt /> Monthly
          </button>
        </div>
        {activeReport === 'daily' && (
          <input type="date" className="form-control" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} style={{ width: 180 }} />
        )}
      </div>

      {loading && <div className="spinner" />}

      {reportData && (
        <>
          <div className="stats-grid">
            {reportData.summary && (
              <>
                <div className="stat-card">
                  <div className="stat-icon blue">📦</div>
                  <div className="stat-info">
                    <h3>{reportData.summary.total_collections}</h3>
                    <p>Total Collections</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon green">⚖️</div>
                  <div className="stat-info">
                    <h3>{reportData.summary.total_waste_kg} kg</h3>
                    <p>Total Waste</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon orange">🗑️</div>
                  <div className="stat-info">
                    <h3>{reportData.summary.unique_bins}</h3>
                    <p>Unique Bins</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon cyan">⏱️</div>
                  <div className="stat-info">
                    <h3>{reportData.summary.total_duration_hours} hrs</h3>
                    <p>Total Duration</p>
                  </div>
                </div>
              </>
            )}
            {reportData.total_waste_kg !== undefined && (
              <>
                <div className="stat-card">
                  <div className="stat-icon blue">📦</div>
                  <div className="stat-info">
                    <h3>{reportData.total_collections}</h3>
                    <p>Total Collections</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon green">⚖️</div>
                  <div className="stat-info">
                    <h3>{reportData.total_waste_kg} kg</h3>
                    <p>Total Waste</p>
                  </div>
                </div>
                {reportData.total_trucks_used !== undefined && (
                  <div className="stat-card">
                    <div className="stat-icon orange">🚛</div>
                    <div className="stat-info">
                      <h3>{reportData.total_trucks_used}</h3>
                      <p>Trucks Used</p>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {chartData && (
            <div className="charts-grid">
              <div className="card">
                <div className="card-header">
                  <h3 className="card-title">Collection Trend</h3>
                </div>
                <Bar data={chartData} options={{ responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }} />
              </div>
            </div>
          )}

          {reportData.by_truck && (
            <div className="card" style={{ marginTop: 20 }}>
              <div className="card-header">
                <h3 className="card-title">Collection by Truck</h3>
              </div>
              <div className="table-container">
                <table>
                  <thead>
                    <tr><th>Truck</th><th>Collections</th><th>Waste (kg)</th></tr>
                  </thead>
                  <tbody>
                    {reportData.by_truck.map((t, i) => (
                      <tr key={i}>
                        <td><strong>{t.truck_code}</strong></td>
                        <td>{t.collections}</td>
                        <td>{t.waste_kg} kg</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {reportData.daily && (
            <div className="card" style={{ marginTop: 20 }}>
              <div className="card-header">
                <h3 className="card-title">Daily Breakdown</h3>
              </div>
              <div className="table-container">
                <table>
                  <thead><tr><th>Date</th><th>Collections</th><th>Waste (kg)</th></tr></thead>
                  <tbody>
                    {reportData.daily.map((d, i) => (
                      <tr key={i}><td>{d.date}</td><td>{d.collections}</td><td>{d.waste_kg} kg</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {!loading && !reportData && (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <FaCalendarDay style={{ fontSize: 40, color: '#ddd', marginBottom: 12 }} />
          <p style={{ color: '#666' }}>Select a report type to generate</p>
        </div>
      )}
    </div>
  );
}
