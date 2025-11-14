'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import MerchantLayout from './components/MerchantLayout';
import Link from 'next/link';
import { merchantsApi } from '@/lib/api/merchants';
import type { Transaction } from '@/lib/api/merchants';

export default function MerchantDashboard() {
  const { data: merchantData, isLoading } = useQuery({
    queryKey: ['merchant-dashboard'],
    queryFn: async () => {
      return await merchantsApi.getDashboard();
    },
  });

  const { data: transactionsData } = useQuery({
    queryKey: ['merchant-recent-transactions'],
    queryFn: async () => {
      const data = await merchantsApi.getTransactions({ limit: 5 });
      return data.transactions;
    },
  });

  const recentTransactions = transactionsData || [];

  const statCards = [
    {
      title: 'Account Balance',
      value: `$${parseFloat(merchantData?.balance || '0').toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      icon: '💰',
      color: 'green',
      link: null,
    },
    {
      title: "Today's Transactions",
      value: merchantData?.todayTransactions || 0,
      subtitle: `$${(merchantData?.todayVolume || 0).toLocaleString()}`,
      icon: '💳',
      color: 'blue',
      link: '/merchant/transactions',
    },
    {
      title: 'Pending Payments',
      value: merchantData?.pendingPayments || 0,
      subtitle: `$${(merchantData?.pendingAmount || 0).toLocaleString()}`,
      icon: '⏳',
      color: 'orange',
      link: '/merchant/transactions?status=PENDING',
    },
    {
      title: 'Account Status',
      value: merchantData?.status || 'PENDING',
      icon: '✅',
      color: merchantData?.status === 'ACTIVE' ? 'green' : 'orange',
      link: null,
    },
  ];

  const formatTimeAgo = (date: Date) => {
    const minutes = Math.floor((Date.now() - date.getTime()) / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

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
      <div className="dashboard-container">
        {/* Welcome Section */}
        <div className="dashboard-header">
          <div>
            <h2 className="dashboard-title">
              Welcome back, {merchantData?.businessName || 'Merchant'}!
            </h2>
            <p className="dashboard-subtitle">
              Manage your payments, track transactions, and monitor your account
            </p>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="stats-grid">
          {statCards.map((card, index) => {
            const CardContent = (
              <div className={`stat-card stat-card-${card.color}`}>
                <div className="stat-card-header">
                  <div className="stat-icon">{card.icon}</div>
                  <div className="stat-card-info">
                    <h3 className="stat-title">{card.title}</h3>
                    <div className="stat-value">{card.value}</div>
                    {card.subtitle && (
                      <div className="stat-change stat-change-positive">
                        {card.subtitle}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );

            return card.link ? (
              <Link key={index} href={card.link} className="stat-card-link">
                {CardContent}
              </Link>
            ) : (
              <div key={index}>{CardContent}</div>
            );
          })}
        </div>

        {/* Quick Actions and Recent Transactions */}
        <div className="dashboard-grid">
          {/* Quick Actions */}
          <div className="dashboard-card">
            <div className="card-header">
              <h3 className="card-title">Quick Actions</h3>
            </div>
            <div className="actions-grid">
              <Link href="/merchant/receive" className="action-card">
                <div className="action-icon">💰</div>
                <div className="action-content">
                  <h4>Receive Payment</h4>
                  <p>Generate payment links or QR codes</p>
                </div>
                <div className="action-arrow">→</div>
              </Link>
              <Link href="/merchant/send" className="action-card">
                <div className="action-icon">📤</div>
                <div className="action-content">
                  <h4>Send Payment</h4>
                  <p>Transfer funds to another account</p>
                </div>
                <div className="action-arrow">→</div>
              </Link>
              <Link href="/merchant/transactions" className="action-card">
                <div className="action-icon">💳</div>
                <div className="action-content">
                  <h4>View All Transactions</h4>
                  <p>See complete transaction history</p>
                </div>
                <div className="action-arrow">→</div>
              </Link>
              <Link href="/merchant/settings" className="action-card">
                <div className="action-icon">⚙️</div>
                <div className="action-content">
                  <h4>Account Settings</h4>
                  <p>Manage your account preferences</p>
                </div>
                <div className="action-arrow">→</div>
              </Link>
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="dashboard-card">
            <div className="card-header">
              <h3 className="card-title">Recent Transactions</h3>
              <Link href="/merchant/transactions" className="view-all-link">
                View All →
              </Link>
            </div>
            <div className="activity-list">
              {isLoading ? (
                <div className="loading-state">Loading transactions...</div>
              ) : recentTransactions && recentTransactions.length > 0 ? (
                recentTransactions.map((transaction) => (
                  <div key={transaction.id} className="activity-item">
                    <div className="activity-icon">
                      {transaction.type === 'INCOMING' && '💰'}
                      {transaction.type === 'OUTGOING' && '📤'}
                      {transaction.type === 'ADJUSTMENT' && '⚙️'}
                    </div>
                    <div className="activity-content">
                      <div className="activity-text">
                        <strong>
                          {transaction.type === 'INCOMING' ? '+' : '-'}$
                          {parseFloat(transaction.amount).toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </strong>{' '}
                        {transaction.description || 'Transaction'}
                        <span className="payment-method" style={{ marginLeft: '0.5rem' }}>
                          {getPaymentMethodIcon(transaction.paymentMethod)}
                        </span>
                      </div>
                      <div className="activity-time">
                        <span className={`status-badge ${getStatusBadge(transaction.status)}`}>
                          {transaction.status}
                        </span>{' '}
                        • {formatTimeAgo(new Date(transaction.createdAt))}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">No recent transactions</div>
              )}
            </div>
          </div>
        </div>

        {/* Account Status Banner */}
        {merchantData?.status !== 'ACTIVE' && (
          <div
            className="info-card"
            style={{
              background: 'rgba(210, 153, 34, 0.1)',
              borderColor: 'var(--pontemesto-warning)',
            }}
          >
            <div className="info-icon">⚠️</div>
            <div className="info-content">
              <h3>Account Pending Approval</h3>
              <p>
                Your account is currently pending approval. You&apos;ll be able to
                process payments once your account is approved by an administrator.
              </p>
            </div>
          </div>
        )}
      </div>
    </MerchantLayout>
  );
}
