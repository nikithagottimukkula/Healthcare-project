import React, { useState, useEffect, useMemo } from 'react';
import './PatientList.css';
import { apiService } from '../services/apiService';

/**
 * PatientList Component - Displays paginated list of patients with search functionality
 * Features: Real-time search, client-side pagination, clickable patient cards
 */
const PatientList = ({ onSelectPatient }) => {
  const [allPatients, setAllPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Fetch all patients on component mount
  useEffect(() => {
    const fetchAllPatients = async () => {
      setLoading(true);
      try {
        const response = await apiService.getPatients(1, 100, '');
        setAllPatients(response.patients);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAllPatients();
  }, []);

  // Filter patients based on search term
  const filteredPatients = useMemo(() => {
    if (!searchTerm.trim()) return allPatients;
    const term = searchTerm.toLowerCase();
    return allPatients.filter(patient =>
      patient.name.toLowerCase().includes(term) ||
      patient.email.toLowerCase().includes(term) ||
      patient.patientId.toLowerCase().includes(term) ||
      patient.phone.includes(term)
    );
  }, [allPatients, searchTerm]);

  // Paginate filtered results
  const paginatedPatients = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredPatients.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredPatients, currentPage]);

  const totalPages = Math.ceil(filteredPatients.length / itemsPerPage);

  // Handle search input and reset pagination
  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  if (loading) {
    return (
      <div className="patient-list-container">
        <div className="loading">Loading patients...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="patient-list-container">
        <div className="error">Error: {error}</div>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="patient-list-container">
      <div className="patient-list-header">
        <h2>Patients ({filteredPatients.length})</h2>
        <div className="search-container">
          <input
            type="text"
            placeholder="Search by name, email, ID, or phone..."
            className="search-input"
            value={searchTerm}
            onChange={handleSearch}
            autoComplete="off"
          />
        </div>
      </div>

      <div className="patient-list">
        {paginatedPatients.length === 0 ? (
          <div className="no-patients">
            {searchTerm ? `No patients found matching "${searchTerm}"` : 'No patients found'}
          </div>
        ) : (
          paginatedPatients.map(patient => (
            <div 
              key={patient.id} 
              className="patient-card"
              onClick={() => onSelectPatient(patient.id)}
            >
              <div className="patient-info">
                <h3>{patient.name}</h3>
                <div className="patient-details">
                  <p className="patient-email">{patient.email}</p>
                  <p className="patient-id">ID: {patient.patientId}</p>
                  <span className="detail-item">DOB: {new Date(patient.dateOfBirth).toLocaleDateString()}</span>
                  <span className="detail-item">Gender: {patient.gender}</span>
                  <span className="detail-item">Phone: {patient.phone}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button 
            onClick={() => setCurrentPage(1)}
            disabled={currentPage === 1}
            className="page-btn"
          >
            First
          </button>
          <button 
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={currentPage === 1}
            className="page-btn"
          >
            Previous
          </button>
          <span className="page-info">
            Page {currentPage} of {totalPages}
          </span>
          <button 
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="page-btn"
          >
            Next
          </button>
          <button 
            onClick={() => setCurrentPage(totalPages)}
            disabled={currentPage === totalPages}
            className="page-btn"
          >
            Last
          </button>
        </div>
      )}
    </div>
  );
};

export default PatientList;
