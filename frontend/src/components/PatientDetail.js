import React, { useState, useEffect } from 'react';
import './PatientDetail.css';
import { apiService } from '../services/apiService';

/**
 * PatientDetail Component - Displays detailed patient information and medical records
 * Features: Tabbed interface, formatted dates, record type styling, blockchain hash display
 */
const PatientDetail = ({ patientId, onBack }) => {
  const [patient, setPatient] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('info');

  // Fetch patient data and medical records on component mount or patientId change
  useEffect(() => {
    const fetchPatientData = async () => {
      if (!patientId) return;
      
      setLoading(true);
      try {
        // Parallel API calls for better performance
        const [patientData, recordsData] = await Promise.all([
          apiService.getPatient(patientId),
          apiService.getPatientRecords(patientId)
        ]);
        setPatient(patientData);
        setRecords(recordsData.records || []);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPatientData();
  }, [patientId]);

  // Format date strings for display
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Get color coding for different record types
  const getRecordTypeColor = (type) => {
    const colors = {
      'diagnostic': '#4CAF50',
      'lab results': '#2196F3',
      'prescription': '#FF9800',
      'surgery': '#F44336',
      'consultation': '#9C27B0'
    };
    return colors[type.toLowerCase()] || '#757575';
  };

  if (loading) {
    return (
      <div className="patient-detail-container">
        <div className="loading">Loading patient details...</div>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="patient-detail-container">
        <div className="error">
          <h3>Error loading patient</h3>
          <p>{error || 'Patient not found'}</p>
          <button onClick={onBack} className="back-btn">← Back to List</button>
        </div>
      </div>
    );
  }

  return (
    <div className="patient-detail-container">
      <div className="patient-detail-header">
        <button onClick={onBack} className="back-btn">← Back to List</button>
        <div className="patient-title">
          <h1>{patient.name}</h1>
          <span className="patient-id-badge">{patient.patientId}</span>
        </div>
      </div>

      <div className="patient-tabs">
        <button 
          className={`tab ${activeTab === 'info' ? 'active' : ''}`}
          onClick={() => setActiveTab('info')}
        >
          Patient Information
        </button>
        <button 
          className={`tab ${activeTab === 'records' ? 'active' : ''}`}
          onClick={() => setActiveTab('records')}
        >
          Medical Records ({records.length})
        </button>
      </div>

      <div className="patient-detail-content">
        {activeTab === 'info' && (
          <div className="patient-info-section">
            <div className="info-cards">
              <div className="info-card">
                <h3>Personal Information</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <label>Full Name:</label>
                    <span>{patient.name}</span>
                  </div>
                  <div className="info-item">
                    <label>Date of Birth:</label>
                    <span>{formatDate(patient.dateOfBirth)}</span>
                  </div>
                  <div className="info-item">
                    <label>Gender:</label>
                    <span>{patient.gender}</span>
                  </div>
                  <div className="info-item">
                    <label>Patient ID:</label>
                    <span>{patient.patientId}</span>
                  </div>
                </div>
              </div>

              <div className="info-card">
                <h3>Contact Information</h3>
                <div className="contact-info-grid">
                  <div className="info-item">
                    <label>Email:</label>
                    <span>{patient.email}</span>
                  </div>
                  <div className="info-item">
                    <label>Phone:</label>
                    <span>{patient.phone}</span>
                  </div>
                  <div className="grid-occupy-space info-item">
                    <label>Address:</label>
                    <span>{patient.address}</span>
                  </div>
                </div>
              </div>

              <div className="info-card">
                <h3>Blockchain Information</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <label>Wallet Address:</label>
                    <span className="wallet-address" title={patient.walletAddress}>
                      {patient.walletAddress}
                    </span>
                  </div>
                  <div className="info-item">
                    <label>Registration Date:</label>
                    <span>{formatDate(patient.createdAt)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'records' && (
          <div className="patient-records-section">
            {records.length === 0 ? (
              <div className="no-records">
                <h3>No Medical Records</h3>
                <p>No medical records found for this patient.</p>
              </div>
            ) : (
              <div className="records-list">
                {records.map(record => (
                  <div key={record.id} className="record-card">
                    <div className="record-header">
                      <div className="record-title">
                        <h3>{record.title}</h3>
                        <span 
                          className="record-type"
                          style={{ backgroundColor: getRecordTypeColor(record.type) }}
                        >
                          {record.type}
                        </span>
                      </div>
                      <div className="record-date">
                        {formatDate(record.date)}
                      </div>
                    </div>
                    
                    <div className="record-details">
                      <div className="record-info">
                        <div className="info-row">
                          <span><strong>Doctor:</strong> {record.doctor}</span>
                          <span><strong>Hospital:</strong> {record.hospital}</span>
                        </div>
                        <div className="info-row">
                          <span><strong>Status:</strong> 
                            <span className={`status ${record.status}`}>{record.status}</span>
                          </span>
                        </div>
                      </div>
                      
                      {record.description && (
                        <div className="record-description">
                          <strong>Description:</strong>
                          <p>{record.description}</p>
                        </div>
                      )}
                      
                      {record.blockchainHash && (
                        <div className="blockchain-info">
                          <strong>Blockchain Hash:</strong>
                          <span className="blockchain-hash" title={record.blockchainHash}>
                            {record.blockchainHash}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientDetail;


