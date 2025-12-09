import React, { useState, useEffect } from 'react';
import './TransactionHistory.css';
import { apiService } from '../services/apiService';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckCircle, faChartBar, faCoins, faExchangeAlt, faPlus, faFire, faFileAlt } from '@fortawesome/free-solid-svg-icons';

/**
 * TransactionHistory Component - Displays blockchain transaction history
 * Features: Wallet filtering, transaction type icons, address formatting, status indicators
 */
const TransactionHistory = ({ account }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');

  // Fetch transactions based on filter (all or user's wallet)
  useEffect(() => {
    const fetchTransactions = async () => {
      setLoading(true);
      try {
        const walletAddress = filter === 'my' ? account : null;
        const response = await apiService.getTransactions(walletAddress, 50);
        setTransactions(response.transactions || []);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [account, filter]);

  // Format wallet address for display
  const formatAddress = (address) => {
    if (!address) return 'N/A';
    return `${address.slice(0, 8)}...${address.slice(-6)}`;
  };

  // Format timestamp for display
  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Format cryptocurrency amounts
  const formatAmount = (amount, currency) => {
    return `${parseFloat(amount).toFixed(4)} ${currency}`;
  };

  // Get icon and color for transaction types
  const getTransactionTypeIcon = (type) => {
    const iconConfig = {
      'consent_approval': { icon: faCheckCircle, color: '#4CAF50' },
      'data_access': { icon: faChartBar, color: '#2196F3' },
      'payment': { icon: faCoins, color: '#FF9800' },
      'transfer': { icon: faExchangeAlt, color: '#9C27B0' },
      'mint': { icon: faPlus, color: '#00BCD4' },
      'burn': { icon: faFire, color: '#F44336' }
    };
    return iconConfig[type] || { icon: faFileAlt, color: '#757575' };
  };

  // Get status color coding
  const getStatusColor = (status) => {
    const colors = {
      'confirmed': '#4CAF50',
      'pending': '#FF9800',
      'failed': '#F44336'
    };
    return colors[status] || '#757575';
  };

  if (loading) {
    return (
      <div className="transaction-history-container">
        <div className="loading">Loading transactions...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="transaction-history-container">
        <div className="error">
          <h3>Error Loading Transactions</h3>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="transaction-history-container">
      <div className="transaction-header">
        <div className="header-title">
          <h2>Transaction History</h2>
          <p>Blockchain transaction records</p>
        </div>
        
        <div className="transaction-filters">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All Transactions ({transactions.length})
          </button>
          {account && (
            <button
              className={`filter-btn ${filter === 'my' ? 'active' : ''}`}
              onClick={() => setFilter('my')}
            >
              My Wallet ({formatAddress(account)})
            </button>
          )}
        </div>
      </div>

      <div className="transactions-list">
        {transactions.length === 0 ? (
          <div className="no-transactions">
            <h3>No Transactions Found</h3>
            <p>
              {filter === 'my' && account 
                ? 'No transactions found for your wallet address.' 
                : 'No transactions have been recorded yet.'
              }
            </p>
          </div>
        ) : (
          transactions.map(transaction => (
            <div key={transaction.id} className="transaction-card">
              <div className="transaction-card-header">
                <div className="transaction-title">
                  <span className="transaction-icon">
                    <FontAwesomeIcon 
                      icon={getTransactionTypeIcon(transaction.type).icon} 
                      style={{ color: getTransactionTypeIcon(transaction.type).color }}
                    />
                  </span>
                  <div className="transaction-info">
                    <h3>{transaction.type.replace('_', ' ').toUpperCase()}</h3>
                    <span className="transaction-id">ID: {transaction.id}</span>
                  </div>
                </div>
                <div className="transaction-status-container">
                  <span 
                    className="transaction-status"
                    style={{ backgroundColor: getStatusColor(transaction.status) }}
                  >
                    {transaction.status.toUpperCase()}
                  </span>
                  <div className="transaction-date">
                    {formatDate(transaction.timestamp)}
                  </div>
                </div>
              </div>
              
              <div className="transaction-details">
                <div className="transaction-flow">
                  <div className="address-container">
                    <label>From:</label>
                    <span 
                      className={`address ${transaction.from === account ? 'my-address' : ''}`}
                      title={transaction.from}
                    >
                      {transaction.from}
                      {transaction.from === account && <span className="my-label">(You)</span>}
                    </span>
                  </div>
                  <div className="flow-arrow">→</div>
                  <div className="address-container">
                    <label>To:</label>
                    <span 
                      className={`address ${transaction.to === account ? 'my-address' : ''}`}
                      title={transaction.to}
                    >
                      {transaction.to}
                      {transaction.to === account && <span className="my-label">(You)</span>}
                    </span>
                  </div>
                </div>
                
                <div className="transaction-amount">
                  <strong>Amount:</strong>
                  <span className="amount">
                    {formatAmount(transaction.amount, transaction.currency)}
                  </span>
                </div>
                
                {transaction.blockchainTxHash && (
                  <div className="blockchain-info">
                    <div className="blockchain-row">
                      <strong>Blockchain Hash:</strong>
                      <span className="blockchain-hash" title={transaction.blockchainTxHash}>
                        {transaction.blockchainTxHash}
                      </span>
                    </div>
                  </div>
                )}
                
                {transaction.blockNumber && (
                  <div className="additional-info">
                    <div className="info-grid">
                      <div className="info-item">
                        <label>Block Number:</label>
                        <span>{transaction.blockNumber.toLocaleString()}</span>
                      </div>
                      <div className="info-item">
                        <label>Gas Used:</label>
                        <span>{transaction.gasUsed?.toLocaleString() || 'N/A'}</span>
                      </div>
                      <div className="info-item">
                        <label>Gas Price:</label>
                        <span>{transaction.gasPrice ? `${(transaction.gasPrice / 1e9).toFixed(2)} Gwei` : 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TransactionHistory;


