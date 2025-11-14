'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import AdminLayout from '../components/AdminLayout';
import { adminApi } from '@/lib/api/admin';
import type { Transaction } from '@/lib/api/admin';

export default function AdminTransactionMonitorPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const transactionsPerPage = 50;

  const { data: transactionsResponse, isLoading } = useQuery({
    queryKey: ['admin-transactions', statusFilter, paymentMethodFilter, currentPage],
    queryFn: async () => {
      return await adminApi.getTransactions({
        status: statusFilter || undefined,
        paymentMethod: paymentMethodFilter || undefined,
        page: currentPage,
        limit: transactionsPerPage,
      });
    },
    refetchInterval: autoRefresh ? 5000 : false,
  });

  const transactions = transactionsResponse?.transactions || [];

  const getStatusBadge = (status: string) => {
    const styles = {
      PENDING: 'status-pending',
      PROCESSING: 'status-processing',
      COMPLETED: 'status-active',
      FAILED: 'status-rejected',
      REFUNDED: 'status-suspended',
    };
    return styles[status as keyof typeof styles] || 'status-pending';
  };

  const getTypeBadge = (type: string) => {
    const styles = {
      INCOMING: 'status-active',
      OUTGOING: 'status-rejected',
      ADJUSTMENT: 'status-processing',
    };
    return styles[type as keyof typeof styles] || 'status-pending';
  };

  const getPaymentMethodIcon = (method: string) => {
    const icons = {
      STRIPE: '💳',
      ALIPAY: '🟡',
      UNIONPAY: '🔵',
      CRYPTO: '₿',
    };
    return icons[method as keyof typeof icons] || '💳';
  };

  return (
    <AdminLayout>
      <div className="admin-page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Transaction Monitor</h1>
            <p className="page-subtitle">
              Monitor all platform transactions in real-time
            </p>
          </div>
          <div className="page-actions">
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
              />
              <span>Auto-refresh</span>
            </label>
            <button className="btn-secondary">Export CSV</button>
          </div>
        </div>

        {/* Filters */}
        <div className="filters-card">
          <div className="filters-grid">
            <div className="filter-group">
              <label className="filter-label">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="filter-select"
              >
                <option value="">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="PROCESSING">Processing</option>
                <option value="COMPLETED">Completed</option>
                <option value="FAILED">Failed</option>
                <option value="REFUNDED">Refunded</option>
              </select>
            </div>
            <div className="filter-group">
              <label className="filter-label">Payment Method</label>
              <select
                value={paymentMethodFilter}
                onChange={(e) => {
                  setPaymentMethodFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="filter-select"
              >
                <option value="">All Methods</option>
                <option value="STRIPE">Stripe</option>
                <option value="ALIPAY">Alipay</option>
                <option value="UNIONPAY">UnionPay</option>
                <option value="CRYPTO">Crypto</option>
              </select>
            </div>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="table-card">
          {isLoading ? (
            <div className="loading-state">Loading transactions...</div>
          ) : transactions.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">💳</div>
              <h3>No Transactions Found</h3>
              <p>No transactions match your current filters.</p>
            </div>
          ) : (
            <>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Transaction ID</th>
                    <th>Merchant</th>
                    <th>Type</th>
                    <th>Method</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((transaction) => (
                    <tr key={transaction.id}>
                      <td>
                        <div className="table-cell-primary">
                          {transaction.id.substring(0, 8)}...
                        </div>
                      </td>
                      <td>{transaction.merchant?.businessName || 'N/A'}</td>
                      <td>
                        <span className={`status-badge ${getTypeBadge(transaction.type)}`}>
                          {transaction.type}
                        </span>
                      </td>
                      <td>
                        <div className="payment-method">
                          <span className="method-icon">
                            {getPaymentMethodIcon(transaction.paymentMethod)}
                          </span>
                          <span>{transaction.paymentMethod}</span>
                        </div>
                      </td>
                      <td>
                        <div className="table-cell-primary">
                          ${parseFloat(transaction.amount).toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge ${getStatusBadge(transaction.status)}`}>
                          {transaction.status}
                        </span>
                      </td>
                      <td>
                        {new Date(transaction.createdAt).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {transactionsResponse && transactionsResponse.totalPages > 1 && (
                <div className="pagination">
                  <span className="pagination-info">
                    Page {currentPage} of {transactionsResponse.totalPages} ({transactionsResponse.total} total)
                  </span>
                  <div className="flex gap-2">
                    <button
                      className="pagination-btn"
                      onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </button>
                    <button
                      className="pagination-btn"
                      onClick={() => setCurrentPage((prev) => Math.min(prev + 1, transactionsResponse.totalPages))}
                      disabled={currentPage === transactionsResponse.totalPages}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
