'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import MerchantLayout from '../components/MerchantLayout';
import { merchantsApi } from '@/lib/api/merchants';
import type { Transaction } from '@/lib/api/merchants';

export default function MerchantTransactionsPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState('');

  const { data, isLoading } = useQuery<Transaction[]>({
    queryKey: ['merchant-transactions', statusFilter, typeFilter, paymentMethodFilter],
    queryFn: async (): Promise<Transaction[]> => {
      // TODO: Replace with actual API call
      return [
        {
          id: '1',
          type: 'INCOMING',
          paymentMethod: 'STRIPE',
          amount: '1250.00',
          status: 'COMPLETED',
          createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
          description: 'Payment from Customer #1234',
        },
        {
          id: '2',
          type: 'INCOMING',
          paymentMethod: 'ALIPAY',
          amount: '850.50',
          status: 'PROCESSING',
          createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
          description: 'Payment from Customer #1235',
        },
        {
          id: '3',
          type: 'OUTGOING',
          paymentMethod: 'STRIPE',
          amount: '500.00',
          status: 'COMPLETED',
          createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
          description: 'Payout to bank account',
        },
      ];
    },
  });

  const transactions = data || [];

  const getStatusBadge = (status: string) => {
    const styles = {
      COMPLETED: 'status-active',
      PROCESSING: 'status-processing',
      PENDING: 'status-pending',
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
    <MerchantLayout>
      <div className="admin-page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Transaction History</h1>
            <p className="page-subtitle">
              View and filter all your payment transactions
            </p>
          </div>
          <div className="page-actions">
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
                onChange={(e) => setStatusFilter(e.target.value)}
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
              <label className="filter-label">Type</label>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="filter-select"
              >
                <option value="">All Types</option>
                <option value="INCOMING">Incoming</option>
                <option value="OUTGOING">Outgoing</option>
                <option value="ADJUSTMENT">Adjustment</option>
              </select>
            </div>
            <div className="filter-group">
              <label className="filter-label">Payment Method</label>
              <select
                value={paymentMethodFilter}
                onChange={(e) => setPaymentMethodFilter(e.target.value)}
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
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Type</th>
                  <th>Method</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>
                      {new Date(transaction.createdAt).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td>
                      <div className="table-cell-primary">
                        {transaction.description || 'Transaction'}
                      </div>
                    </td>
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
                      <div
                        className="table-cell-primary"
                        style={{
                          color:
                            transaction.type === 'INCOMING'
                              ? 'var(--pontemesto-success)'
                              : 'var(--pontemesto-error)',
                        }}
                      >
                        {transaction.type === 'INCOMING' ? '+' : '-'}$
                        {parseFloat(transaction.amount).toLocaleString('en-US', {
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
          )}
        </div>
      </div>
    </MerchantLayout>
  );
}

