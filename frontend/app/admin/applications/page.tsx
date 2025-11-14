'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AdminLayout from '../components/AdminLayout';
import { adminApi } from '@/lib/api/admin';
import type { MerchantApplication } from '@/lib/api/admin';

export default function ApplicationsPage() {
  const [selectedApplication, setSelectedApplication] = useState<MerchantApplication | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const queryClient = useQueryClient();

  const { data: applications = [], isLoading, refetch } = useQuery({
    queryKey: ['pending-applications'],
    queryFn: async () => {
      return await adminApi.getApplications();
    },
  });

  const approveMutation = useMutation({
    mutationFn: (applicationId: string) => adminApi.approveApplication(applicationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending-applications'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      setShowDetailsModal(false);
      alert('Application approved successfully!');
    },
    onError: (error: any) => {
      alert(error.message || 'Failed to approve application');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ applicationId, reason }: { applicationId: string; reason: string }) =>
      adminApi.rejectApplication(applicationId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending-applications'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      setShowRejectModal(false);
      setRejectionReason('');
      setShowDetailsModal(false);
      alert('Application rejected.');
    },
    onError: (error: any) => {
      alert(error.message || 'Failed to reject application');
    },
  });

  const handleApprove = async (applicationId: string) => {
    if (confirm('Are you sure you want to approve this application?')) {
      approveMutation.mutate(applicationId);
    }
  };

  const handleReject = async () => {
    if (!selectedApplication || !rejectionReason.trim()) {
      alert('Please provide a rejection reason (minimum 10 characters)');
      return;
    }

    if (rejectionReason.trim().length < 10) {
      alert('Rejection reason must be at least 10 characters');
      return;
    }

    if (confirm('Are you sure you want to reject this application?')) {
      rejectMutation.mutate({
        applicationId: selectedApplication.id,
        reason: rejectionReason.trim(),
      });
    }
  };

  return (
    <AdminLayout>
      <div className="admin-page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Merchant Applications</h1>
            <p className="page-subtitle">
              Review and approve pending merchant account applications
            </p>
          </div>
          <div className="page-stats">
            <div className="stat-badge">
              <span className="stat-badge-label">Pending</span>
              <span className="stat-badge-value">{isLoading ? '...' : applications.length}</span>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="loading-state">Loading applications...</div>
        ) : applications.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>No Pending Applications</h3>
            <p>All merchant applications have been processed.</p>
          </div>
        ) : (
          <div className="applications-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Business Name</th>
                  <th>Business Type</th>
                  <th>Contact Email</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app.id}>
                    <td>
                      <div className="table-cell-primary">{app.businessName}</div>
                    </td>
                    <td>{app.businessType}</td>
                    <td>{app.email}</td>
                    <td>
                      {new Date(app.submittedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                    <td>
                      <span className="status-badge status-pending">Pending</span>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          onClick={() => {
                            setSelectedApplication(app);
                            setShowDetailsModal(true);
                          }}
                          className="btn-secondary"
                        >
                          View Details
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Application Details Modal */}
        {showDetailsModal && selectedApplication && (
          <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Application Details</h2>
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
                      <div>{selectedApplication.businessName}</div>
                    </div>
                    <div className="detail-item">
                      <label>Business Type</label>
                      <div>{selectedApplication.businessType}</div>
                    </div>
                    <div className="detail-item">
                      <label>Contact Email</label>
                      <div>{selectedApplication.email}</div>
                    </div>
                    <div className="detail-item">
                      <label>Contact Phone</label>
                      <div>{selectedApplication.contactPhone}</div>
                    </div>
                    <div className="detail-item full-width">
                      <label>Address</label>
                      <div>{selectedApplication.address}</div>
                    </div>
                  </div>
                </div>
                <div className="detail-section">
                  <h3>Banking Information</h3>
                  <div className="detail-grid">
                    <div className="detail-item">
                      <label>Bank Name</label>
                      <div>{selectedApplication.bankName}</div>
                    </div>
                    <div className="detail-item">
                      <label>Account Number</label>
                      <div>{selectedApplication.bankAccountNumber}</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  onClick={() => {
                    setSelectedApplication(selectedApplication);
                    setShowRejectModal(true);
                  }}
                  className="btn-danger"
                >
                  Reject Application
                </button>
                <button
                  onClick={() => handleApprove(selectedApplication.id)}
                  className="btn-primary"
                >
                  Approve Application
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Rejection Modal */}
        {showRejectModal && selectedApplication && (
          <div className="modal-overlay" onClick={() => setShowRejectModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Reject Application</h2>
                <button
                  onClick={() => setShowRejectModal(false)}
                  className="modal-close"
                >
                  ×
                </button>
              </div>
              <div className="modal-body">
                <p>
                  Please provide a reason for rejecting{' '}
                  <strong>{selectedApplication.businessName}</strong>&apos;s application.
                </p>
                <div className="form-group">
                  <label htmlFor="rejectionReason">Rejection Reason *</label>
                  <textarea
                    id="rejectionReason"
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Enter the reason for rejection..."
                    rows={4}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  onClick={() => setShowRejectModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReject}
                  disabled={!rejectionReason.trim()}
                  className="btn-danger"
                >
                  Confirm Rejection
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

