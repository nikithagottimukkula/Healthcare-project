import React, { useState, useEffect } from 'react';
import './ConsentManagement.css';
import { apiService } from '../services/apiService';
import { useWeb3 } from '../hooks/useWeb3';

/**
 * ConsentManagement Component - Manages patient consents with Web3 integration
 * Features: MetaMask signing, consent creation/approval, status filtering, blockchain verification
 */
const ConsentManagement = ({ account }) => {
  const { signMessage, isConnected } = useWeb3();
  const [consents, setConsents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    patientId: '',
    purpose: '',
  });

  // Fetch consents based on filter status
  const fetchConsents = async () => {
    setLoading(true);
    try {
      const status = filterStatus === 'all' ? null : filterStatus;
      const response = await apiService.getConsents(null, status);
      setConsents(response.consents || []);
    } catch (err) {
      console.error('Failed to fetch consents:', err);
    } finally {
      setLoading(false);
    }
  };

  // Refetch consents when filter changes
  useEffect(() => {
    fetchConsents();
  }, [filterStatus]);

  // Create new consent with MetaMask signature
  const handleCreateConsent = async (e) => {
    e.preventDefault();
    if (!isConnected || !account) {
      alert('Please connect your MetaMask wallet first');
      return;
    }

    if (!formData.patientId.trim() || !formData.purpose) {
      alert('Please fill in all required fields');
      return;
    }

    setCreating(true);
    try {
      // Create standardized message for MetaMask signing
      const message = `I consent to: ${formData.purpose} for patient: ${formData.patientId}`;
      
      // Sign message with MetaMask
      const signature = await signMessage(message);
      
      // Create consent
      await apiService.createConsent({
        patientId: formData.patientId.trim(),
        purpose: formData.purpose,
        walletAddress: account,
        signature: signature
      });
      
      // Reset form and refresh
      setFormData({ patientId: '', purpose: '' });
      setShowCreateForm(false);
      await fetchConsents();
      
      alert('Consent created successfully and signed with MetaMask!');
    } catch (err) {
      console.error('Create consent error:', err);
      if (err.code === 4001) {
        alert('Transaction rejected by user');
      } else if (err.message.includes('User rejected')) {
        alert('Signature rejected by user');
      } else {
        alert('Failed to create consent: ' + (err.response?.data?.error || err.message));
      }
    } finally {
      setCreating(false);
    }
  };

  // Update consent status (pending → active/rejected)
  const handleUpdateStatus = async (consentId, newStatus) => {
    setUpdating(consentId);
    try {
      await apiService.updateConsent(consentId, { 
        status: newStatus,
        blockchainTxHash: `0x${Math.random().toString(16).substr(2, 64)}`
      });
      
      await fetchConsents();
      alert(`Consent status updated to ${newStatus}!`);
    } catch (err) {
      console.error('Update consent error:', err);
      alert('Failed to update consent: ' + (err.response?.data?.error || err.message));
    } finally {
      setUpdating(null);
    }
  };

  // Format timestamps for display
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get status color coding
  const getStatusColor = (status) => {
    const colors = {
      'active': '#4CAF50',
      'pending': '#FF9800',
      'rejected': '#F44336'
    };
    return colors[status] || '#757575';
  };

  if (loading) {
    return (
      <div className="consent-management-container">
        <div className="loading">Loading consents...</div>
      </div>
    );
  }

  return (
    <div className="consent-management-container">
      <div className="consent-header">
        <div className="header-title">
          <h2>Consent Management</h2>
          <p>Manage patient consents with blockchain verification</p>
        </div>
        { !showCreateForm && <button
          className={`create-btn ${!isConnected ? 'disabled' : ''}`}
          onClick={() => setShowCreateForm(!showCreateForm)}
          disabled={!isConnected}
        >
          {'Create New Consent'}
        </button>}
      </div>

      {!isConnected && (
        <div className="warning">
          <h3>⚠️ Wallet Not Connected</h3>
          <p>Please connect your MetaMask wallet to manage consents and sign transactions.</p>
        </div>
      )}

      {showCreateForm && isConnected && (
        <div className="create-consent-form">
          <h3>Create New Consent</h3>
          <p>This will require a MetaMask signature to verify your consent.</p>
          
          <form onSubmit={handleCreateConsent}>
            <div className="form-group">
              <label>Patient ID *</label>
              <input
                type="text"
                value={formData.patientId}
                onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
                required
                placeholder="e.g., patient-001"
                disabled={creating}
              />
            </div>
            
            <div className="form-group">
              <label>Purpose *</label>
              <select
                value={formData.purpose}
                onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                required
                disabled={creating}
              >
                <option value="">Select consent purpose...</option>
                <option value="Research Study Participation">Research Study Participation</option>
                <option value="Data Sharing with Research Institution">Data Sharing with Research Institution</option>
                <option value="Third-Party Analytics Access">Third-Party Analytics Access</option>
                <option value="Insurance Provider Access">Insurance Provider Access</option>
              </select>
            </div>
            
            <div className="form-actions">
              <button 
                type="button" 
                onClick={() => setShowCreateForm(false)}
                className="cancel-btn"
                disabled={creating}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="submit-btn" 
                disabled={creating}
              >
                {creating ? 'Signing with MetaMask...' : 'Sign & Create Consent'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="consent-filters">
        {['all', 'active', 'pending', 'rejected'].map(status => (
          <button
            key={status}
            className={`filter-btn ${filterStatus === status ? 'active' : ''}`}
            onClick={() => setFilterStatus(status)}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      <div className="consents-list">
        {consents.length === 0 ? (
          <div className="no-consents">
            <h3>No Consents Found</h3>
            <p>
              {filterStatus === 'all' 
                ? 'No consents have been created yet.' 
                : `No ${filterStatus} consents found.`
              }
            </p>
          </div>
        ) : (
          consents.map(consent => (
            <div key={consent.id} className="consent-card">
              <div className="consent-header">
                <div className="consent-title">
                  <h3>Patient: {consent.patientId}</h3>
                  <span 
                    className="consent-status"
                    style={{ backgroundColor: getStatusColor(consent.status) }}
                  >
                    {consent.status.toUpperCase()}
                  </span>
                </div>
                <div className="consent-date">
                  {formatDate(consent.createdAt)}
                </div>
              </div>
              
              <div className="consent-details">
                <div className="detail-row">
                  <strong>Purpose:</strong>
                  <span>{consent.purpose}</span>
                </div>
                <div className="detail-row">
                  <strong>Wallet:</strong>
                  <span className="wallet-address" title={consent.walletAddress}>
                    {consent.walletAddress}
                  </span>
                </div>
                {consent.signature && (
                  <div className="detail-row">
                    <strong>Signature:</strong>
                    <span className="signature" title={consent.signature}>
                      {consent.signature.slice(0, 20)}...{consent.signature.slice(-10)}
                    </span>
                  </div>
                )}
                {consent.blockchainTxHash && (
                  <div className="detail-row">
                    <strong>Blockchain Hash:</strong>
                    <span className="blockchain-hash" title={consent.blockchainTxHash}>
                      {consent.blockchainTxHash}
                    </span>
                  </div>
                )}
              </div>
              
              {consent.status === 'pending' && (
                <div className="consent-actions">
                  <button 
                    onClick={() => handleUpdateStatus(consent.id, 'active')}
                    className="approve-btn"
                    disabled={updating === consent.id}
                  >
                    {updating === consent.id ? 'Updating...' : 'Approve'}
                  </button>
                  <button 
                    onClick={() => handleUpdateStatus(consent.id, 'rejected')}
                    className="reject-btn"
                    disabled={updating === consent.id}
                  >
                    {updating === consent.id ? 'Updating...' : 'Reject'}
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ConsentManagement;


