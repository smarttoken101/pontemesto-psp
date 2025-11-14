'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import AdminLayout from '../components/AdminLayout';
import BalanceAdjustmentModal from '../components/BalanceAdjustmentModal';

interface MerchantProfile {
  id: string;
  businessName: string;
  businessType: string;
  balance: string;
  status: 'PENDING' | 'ACTIVE' | 'REJECTED' | 'SUSPENDED';
  createdAt: string;
  user?: {
    email: string;
  };
}

export default function MerchantManagementPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedMerchant, setSelectedMerchant] = useState<MerchantProfile | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showBalanceModal, setShowBalanceModal] = useState(false);
  const limit = 10;

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['merchants', searchTerm, statusFilter, currentPage],
    queryFn: async () => {
      const { adminApi } = await import('@/lib/api/admin');
      return await adminApi.getMerchants({
        search: searchTerm || undefined,
        status: statusFilter || undefined,
        page: currentPage,
        limit,
      });
    },
  });

  const merchants = data?.merchants || [];
  const totalPages = data?.totalPages || 1;

  const handleViewDetails = (merchant: MerchantProfile) => {
    setSelectedMerchant(merchant);
    setShowDetailsModal(true);
  };

  const handleAdjustBalance = (merchant: MerchantProfile) => {
    setSelectedMerchant(merchant);
    setShowBalanceModal(true);
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      ACTIVE: 'status-active',
      PENDING: 'status-pending',
      REJECTED: 'status-rejected',
      SUSPENDED: 'status-suspended',
    };
    return styles[status as keyof typeof styles] || 'status-pending';
  };

  return (
    <AdminLayout>
      <div className="admin-page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Merchant Management</h1>
            <p className="page-subtitle">Search, view, and manage merchant accounts</p>
          </div>
        </div>

        {/* Filters */}
        <div className="filters-card">
          <div className="filters-grid">
            <div className="filter-group">
              <label className="filter-label">Search Merchants</label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by business name or email..."
                className="filter-input"
              />
            </div>
            <div className="filter-group">
              <label className="filter-label">Filter by Status</label>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="filter-select"
              >
                <option value="">All Statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="PENDING">Pending</option>
                <option value="REJECTED">Rejected</option>
                <option value="SUSPENDED">Suspended</option>
              </select>
            </div>
          </div>
        </div>

        {/* Merchants Table */}
        <div className="table-card">
          {isLoading ? (
            <div className="loading-state">Loading merchants...</div>
          ) : merchants.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🏪</div>
              <h3>No Merchants Found</h3>
              <p>
                {searchTerm || statusFilter
                  ? 'Try adjusting your search or filters'
                  : 'No merchants registered yet'}
              </p>
            </div>
          ) : (
            <>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Business Name</th>
                    <th>Email</th>
                    <th>Status</th>
                    <th>Balance</th>
                    <th>Registered</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {merchants.map((merchant) => (
                    <tr key={merchant.id}>
                      <td>
                        <div className="table-cell-primary">{merchant.businessName}</div>
                        <div className="table-cell-secondary">{merchant.businessType}</div>
                      </td>
                      <td>{merchant.user?.email || 'N/A'}</td>
                      <td>
                        <span className={`status-badge ${getStatusBadge(merchant.status)}`}>
                          {merchant.status}
                        </span>
                      </td>
                      <td>
                        <div className="table-cell-primary">
                          ${parseFloat(merchant.balance).toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </div>
                      </td>
                      <td>
                        {new Date(merchant.createdAt).toLocaleDateString()}
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            onClick={() => handleViewDetails(merchant)}
                            className="btn-secondary"
                          >
                            View
                          </button>
                          {merchant.status === 'ACTIVE' && (
                            <button
                              onClick={() => handleAdjustBalance(merchant)}
                              className="btn-primary"
                            >
                              Adjust Balance
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="pagination">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="pagination-btn"
                  >
                    Previous
                  </button>
                  <span className="pagination-info">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="pagination-btn"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Merchant Details Modal */}
        {showDetailsModal && selectedMerchant && (
          <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Merchant Details</h2>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="modal-close"
                >
                  ×
                </button>
              </div>
              <div className="modal-body">
                <div className="detail-section">
                  <h3>Business Information</h3>
                  <div className="detail-grid">
                    <div className="detail-item">
                      <label>Business Name</label>
                      <div>{selectedMerchant.businessName}</div>
                    </div>
                    <div className="detail-item">
                      <label>Business Type</label>
                      <div>{selectedMerchant.businessType}</div>
                    </div>
                    <div className="detail-item">
                      <label>Email</label>
                      <div>{selectedMerchant.user?.email || 'N/A'}</div>
                    </div>
                    <div className="detail-item">
                      <label>Status</label>
                      <div>
                        <span className={`status-badge ${getStatusBadge(selectedMerchant.status)}`}>
                          {selectedMerchant.status}
                        </span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <label>Current Balance</label>
                      <div className="balance-amount">
                        ${parseFloat(selectedMerchant.balance).toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </div>
                    </div>
                    <div className="detail-item">
                      <label>Registered</label>
                      <div>
                        {new Date(selectedMerchant.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="btn-secondary"
                >
                  Close
                </button>
                {selectedMerchant.status === 'ACTIVE' && (
                  <button
                    onClick={() => {
                      setShowDetailsModal(false);
                      handleAdjustBalance(selectedMerchant);
                    }}
                    className="btn-primary"
                  >
                    Adjust Balance
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Balance Adjustment Modal */}
        {showBalanceModal && selectedMerchant && (
          <BalanceAdjustmentModal
            merchant={selectedMerchant}
            onClose={() => {
              setShowBalanceModal(false);
              setSelectedMerchant(null);
            }}
            onSuccess={() => {
              refetch();
            }}
          />
        )}
      </div>
    </AdminLayout>
  );
}
