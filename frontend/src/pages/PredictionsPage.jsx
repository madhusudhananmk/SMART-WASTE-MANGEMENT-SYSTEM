import React, { useState, useEffect } from 'react';
import { predictionService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { FaBrain, FaExclamationTriangle } from 'react-icons/fa';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

export default function PredictionsPage() {
  const { hasRole } = useAuth();
  const [atRisk, setAtRisk] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedBin, setSelectedBin] = useState(null);
  const [predictions, setPredictions] = useState(null);

  const loadAtRisk = () => {
    setLoading(true);
    predictionService.getAtRisk(7).then((res) => {
      setAtRisk(res.data.data);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { loadAtRisk(); }, []);

  const handleGenerateAll = async () => {
    setGenerating(true);
    try {
      await predictionService.generateAll();
      toast.success('Predictions generated for all bins');
      loadAtRisk();
    } catch {
      toast.error('Error generating predictions');
    } finally {
      setGenerating(false);
    }
  };

  const handleViewPrediction = async (binId) => {
    setSelectedBin(binId);
    try {
      const res = await predictionService.getPrediction(binId);
      setPredictions(res.data.data);
    } catch {
      toast.error('Error loading predictions');
    }
  };

  const confidenceColor = (score) => {
    if (score >= 0.8) return '#2ecc71';
    if (score >= 0.6) return '#f39c12';
    return '#e74c3c';
  };

  return (
    <div>
      <h1 className="page-title">AI Waste Predictions</h1>
      <div className="toolbar">
        <p style={{ fontSize: '0.85rem', color: '#6c757d' }}>
          <FaBrain style={{ marginRight: 6 }} /> Machine learning predictions for waste fill levels
        </p>
        {hasRole('admin') && (
          <button className="btn btn-primary" onClick={handleGenerateAll} disabled={generating}>
            {generating ? 'Generating...' : 'Generate All Predictions'}
          </button>
        )}
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <h3 className="card-title"><FaExclamationTriangle style={{ color: '#e74c3c', marginRight: 8 }} /> Bins at Risk of Overflow (Next 7 Days)</h3>
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Bin ID</th>
                <th>Predicted Fill</th>
                <th>Predicted Date</th>
                <th>Confidence</th>
                <th>Model</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6"><div className="spinner" /></td></tr>
              ) : atRisk.length === 0 ? (
                <tr><td colSpan="6" style={{ textAlign: 'center', padding: 40 }}>No bins at risk</td></tr>
              ) : atRisk.map((p) => (
                <tr key={p.id}>
                  <td><strong>Bin #{p.bin_id}</strong></td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="progress-bar" style={{ width: 100 }}>
                        <div className={`progress-fill ${p.predicted_fill_level >= 90 ? 'red' : 'orange'}`} style={{ width: `${Math.min(100, p.predicted_fill_level)}%` }} />
                      </div>
                      <span>{p.predicted_fill_level}%</span>
                    </div>
                  </td>
                  <td>{p.predicted_collection_date}</td>
                  <td>
                    <span style={{ color: confidenceColor(p.confidence_score), fontWeight: 700 }}>
                      {(p.confidence_score * 100).toFixed(1)}%
                    </span>
                  </td>
                  <td>{p.model_version}</td>
                  <td>
                    <button className="btn btn-sm btn-secondary" onClick={() => handleViewPrediction(p.bin_id)}>
                      View History
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {predictions && predictions.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Prediction History - Bin #{selectedBin}</h3>
            <button className="btn btn-sm btn-secondary" onClick={() => { setPredictions(null); setSelectedBin(null); }}>Close</button>
          </div>
          <div style={{ maxWidth: 600, margin: '0 auto' }}>
            <Line
              data={{
                labels: predictions.map((p, i) => `Prediction ${i + 1}`),
                datasets: [
                  {
                    label: 'Predicted Fill Level',
                    data: predictions.map(p => p.predicted_fill_level),
                    borderColor: '#e94560',
                    backgroundColor: 'rgba(233,69,96,0.1)',
                    fill: true,
                    tension: 0.4,
                  },
                  {
                    label: 'Confidence',
                    data: predictions.map(p => p.confidence_score * 100),
                    borderColor: '#00b4d8',
                    borderDash: [5, 5],
                    tension: 0.4,
                  },
                ],
              }}
              options={{
                responsive: true,
                plugins: { legend: { position: 'bottom' } },
                scales: { y: { beginAtZero: true, max: 100 } },
              }}
            />
          </div>
          <div className="table-container" style={{ marginTop: 16 }}>
            <table>
              <thead><tr><th>Predicted Fill</th><th>Collection Date</th><th>Confidence</th><th>Generated</th></tr></thead>
              <tbody>
                {predictions.map((p) => (
                  <tr key={p.id}>
                    <td>{p.predicted_fill_level}%</td>
                    <td>{p.predicted_collection_date}</td>
                    <td style={{ color: confidenceColor(p.confidence_score) }}>{(p.confidence_score * 100).toFixed(1)}%</td>
                    <td>{p.created_at}</td>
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
