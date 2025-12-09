import React, { useState, useEffect } from 'react';
import './StatsDashboard.css';
import { apiService } from '../services/apiService';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUsers, faFileAlt, faClipboardCheck, faCheckCircle, faClock, faCoins, faSync, faChartLine, faBullseye } from '@fortawesome/free-solid-svg-icons';

/**
 * StatsDashboard Component - Displays platform statistics and insights
 * Features: Real-time stats, auto-refresh, progress indicators, quick actions
 */
const StatsDashboard = ({ onNavigate }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Fetch platform statistics from API
  const fetchStats = async () => {
    setLoading(true);
    try {
      const response = await apiService.getStats();
      setStats(response);
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  // Get appropriate icon for each statistic
  const getStatIcon = (statKey) => {
    const icons = {
      totalPatients: faUsers,
      totalRecords: faFileAlt,
      totalConsents: faClipboardCheck,
      activeConsents: faCheckCircle,
      pendingConsents: faClock,
      totalTransactions: faCoins
    };
    return icons[statKey] || faChartLine;
  };

  // Get color coding for statistics
  const getStatColor = (statKey) => {
    const colors = {
      totalPatients: '#2196F3',
      totalRecords: '#4CAF50',
      totalConsents: '#FF9800',
      activeConsents: '#8BC34A',
      pendingConsents: '#FFC107',
      totalTransactions: '#9C27B0'
    };
    return colors[statKey] || '#757575';
  };

  // Format statistic names for display
  const formatStatName = (statKey) => {
    const names = {
      totalPatients: 'Total Patients',
      totalRecords: 'Medical Records',
      totalConsents: 'Total Consents',
      activeConsents: 'Active Consents',
      pendingConsents: 'Pending Consents',
      totalTransactions: 'Blockchain Transactions'
    };
    return names[statKey] || statKey;
  };

  // Calculate percentage for progress bars
  const calculatePercentage = (value, total) => {
    if (!total || total === 0) return 0;
    return Math.round((value / total) * 100);
  };

  if (loading && !stats) {
    return (
      <div className="stats-dashboard-container">
        <div className="loading">Loading platform statistics...</div>
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="stats-dashboard-container">
        <div className="error">
          <h3>Error Loading Statistics</h3>
          <p>{error}</p>
          <button onClick={fetchStats}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="stats-dashboard-container">
      <div className="dashboard-header">
        <div className="header-title">
          <h2>Platform Statistics</h2>
          <p>Real-time healthcare platform metrics</p>
        </div>
        <div className="dashboard-actions">
          <button 
            onClick={fetchStats} 
            className="refresh-btn"
            disabled={loading}
          >
            <FontAwesomeIcon icon={faSync} spin={loading} /> {loading ? 'Refreshing...' : 'Refresh'}
          </button>
          {lastUpdated && (
            <span className="last-updated">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </span>
          )}
        </div>
      </div>

      <div className="stats-grid">
        {Object.entries(stats).map(([key, value]) => (
          <div key={key} className="stat-card">
            <div className="stat-header">
              <span 
                className="stat-icon"
                style={{ backgroundColor: getStatColor(key) }}
              >
                <FontAwesomeIcon icon={getStatIcon(key)} />
              </span>
              <h3>{formatStatName(key)}</h3>
            </div>
            <div className="stat-value">
              {typeof value === 'number' ? value.toLocaleString() : value}
            </div>
            {key.includes('Consents') && stats.totalConsents > 0 && (
              <div className="stat-progress">
                <div className="progress-bar">
                  <div 
                    className="progress-fill"
                    style={{ 
                      width: `${calculatePercentage(value, stats.totalConsents)}%`,
                      backgroundColor: getStatColor(key)
                    }}
                  ></div>
                </div>
                <span className="progress-text">
                  {calculatePercentage(value, stats.totalConsents)}% of total consents
                </span>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="dashboard-insights">
        <div className="insight-card">
          <h3><FontAwesomeIcon icon={faChartLine} /> Platform Health</h3>
          <div className="insights-grid">
            <div className="insight-item">
              <label>Patient Engagement:</label>
              <span className="insight-value">
                {stats.totalRecords && stats.totalPatients 
                  ? `${(stats.totalRecords / stats.totalPatients).toFixed(1)} records per patient`
                  : 'N/A'
                }
              </span>
            </div>
            <div className="insight-item">
              <label>Consent Approval Rate:</label>
              <span className="insight-value">
                {stats.totalConsents > 0 
                  ? `${calculatePercentage(stats.activeConsents, stats.totalConsents)}%`
                  : 'N/A'
                }
              </span>
            </div>
            <div className="insight-item">
              <label>Blockchain Activity:</label>
              <span className="insight-value">
                {stats.totalTransactions > 0 ? 'Active' : 'Low'}
              </span>
            </div>
          </div>
        </div>

        <div className="insight-card">
          <h3><FontAwesomeIcon icon={faBullseye} /> Quick Actions</h3>
          <div className="action-buttons">
            <button className="action-btn" onClick={() => onNavigate('patients')}>
              <FontAwesomeIcon icon={faUsers} /> View Patients
            </button>
            <button className="action-btn" onClick={() => onNavigate('consents')}>
              <FontAwesomeIcon icon={faClipboardCheck} /> Manage Consents
            </button>
            <button className="action-btn" onClick={() => onNavigate('transactions')}>
              <FontAwesomeIcon icon={faCoins} /> View Transactions
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatsDashboard;


