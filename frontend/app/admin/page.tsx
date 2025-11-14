'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import AdminLayout from './components/AdminLayout';
import Link from 'next/link';
import { adminApi } from '@/lib/api/admin';

interface Activity {
  id: string;
  type: 'approval' | 'transaction' | 'adjustment' | 'registration';
  merchant: string;
  action: string;
  amount?: number;
  timestamp: Date;
}

export default function AdminDashboard() {
  const [timeRange, setTimeRange] = useState<'day' | 'week' | 'month'>('week');

  // Fetch real dashboard stats
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      return await adminApi.getDashboardStats();
    },
  });

  const { data: recentActivity, isLoading: activityLoading } = useQuery<Activity[]>({
    queryKey: ['admin-activity'],
    queryFn: async (): Promise<Activity[]> => {
      // TODO: Replace with actual API call
      return [
        {
          id: '1',
          type: 'approval' as const,
          merchant: 'Acme Corp',
          action: 'approved',
          timestamp: new Date(Date.now() - 1000 * 60 * 15),
        },
        {
          id: '2',
          type: 'transaction' as const,
          merchant: 'Tech Solutions Inc',
          action: 'payment received',
          amount: 12500,
          timestamp: new Date(Date.now() - 1000 * 60 * 30),
        },
        {
          id: '3',
          type: 'adjustment' as const,
          merchant: 'Global Trade LLC',
          action: 'balance adjusted',
          amount: 5000,
          timestamp: new Date(Date.now() - 1000 * 60 * 45),
        },
        {
          id: '4',
          type: 'registration' as const,
          merchant: 'New Business Co',
          action: 'registered',
          timestamp: new Date(Date.now() - 1000 * 60 * 60),
        },
      ];
    },
  });

  const statCards = [
    {
      title: 'Total Merchants',
      value: stats?.totalMerchants || 0,
      change: '+12%',
      changeType: 'positive',
      icon: '🏪',
      color: 'blue',
    },
    {
      title: 'Active Merchants',
      value: stats?.activeMerchants || 0,
      change: '+8%',
      changeType: 'positive',
      icon: '✅',
      color: 'green',
    },
    {
      title: 'Pending Approvals',
      value: stats?.pendingApprovals || 0,
      change: null,
      changeType: null,
      icon: '⏳',
      color: 'orange',
      link: '/admin/applications',
    },
    {
      title: 'Transaction Volume',
      value: `$${parseFloat(stats?.transactionVolume || '0').toLocaleString()}`,
      change: '+15%',
      changeType: 'positive',
      icon: '💳',
      color: 'purple',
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

  return (
    <AdminLayout>
      <div className="dashboard-container">
        {/* Header with Time Range Selector */}
        <div className="dashboard-header">
          <div>
            <h2 className="dashboard-title">Platform Overview</h2>
            <p className="dashboard-subtitle">Monitor your payment platform at a glance</p>
          </div>
          <div className="time-range-selector">
            <button
              className={timeRange === 'day' ? 'active' : ''}
              onClick={() => setTimeRange('day')}
            >
              Today
            </button>
            <button
              className={timeRange === 'week' ? 'active' : ''}
              onClick={() => setTimeRange('week')}
            >
              Week
            </button>
            <button
              className={timeRange === 'month' ? 'active' : ''}
              onClick={() => setTimeRange('month')}
            >
              Month
            </button>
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
                    {card.change && (
                      <div className={`stat-change stat-change-${card.changeType}`}>
                        {card.change} from last period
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

        {/* Charts and Activity Section */}
        <div className="dashboard-grid">
          {/* Transaction Volume Chart */}
          <div className="dashboard-card">
            <div className="card-header">
              <h3 className="card-title">Transaction Volume</h3>
              <select
                className="chart-selector"
                value={timeRange}
                onChange={(e) =>
                  setTimeRange(e.target.value as 'day' | 'week' | 'month')
                }
              >
                <option value="day">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
              </select>
            </div>
            <div className="chart-placeholder">
              <div className="chart-bars">
                {[65, 80, 45, 90, 70, 85, 95].map((height, i) => (
                  <div
                    key={i}
                    className="chart-bar"
                    style={{ height: `${height}%` }}
                  ></div>
                ))}
              </div>
              <div className="chart-labels">
                <span>Mon</span>
                <span>Tue</span>
                <span>Wed</span>
                <span>Thu</span>
                <span>Fri</span>
                <span>Sat</span>
                <span>Sun</span>
              </div>
            </div>
            <div className="chart-summary">
              <div className="summary-item">
                <span className="summary-label">Total Volume</span>
                <span className="summary-value">
                  ${(stats?.transactionVolume || 0).toLocaleString()}
                </span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Transactions</span>
                <span className="summary-value">
                  {(stats?.totalTransactions || 0).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="dashboard-card">
            <div className="card-header">
              <h3 className="card-title">Recent Activity</h3>
              <Link href="/admin/transactions" className="view-all-link">
                View All →
              </Link>
            </div>
            <div className="activity-list">
              {activityLoading ? (
                <div className="loading-state">Loading activity...</div>
              ) : recentActivity && recentActivity.length > 0 ? (
                recentActivity.map((activity) => (
                  <div key={activity.id} className="activity-item">
                    <div className="activity-icon">
                      {activity.type === 'approval' && '✅'}
                      {activity.type === 'transaction' && '💳'}
                      {activity.type === 'adjustment' && '💰'}
                      {activity.type === 'registration' && '📝'}
                    </div>
                    <div className="activity-content">
                      <div className="activity-text">
                        <strong>{activity.merchant}</strong> {activity.action}
                        {activity.amount && (
                          <span className="activity-amount">
                            {' '}
                            ${activity.amount.toLocaleString()}
                          </span>
                        )}
                      </div>
                      <div className="activity-time">
                        {formatTimeAgo(activity.timestamp)}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">No recent activity</div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <h3 className="section-title">Quick Actions</h3>
          <div className="actions-grid">
            <Link href="/admin/applications" className="action-card">
              <div className="action-icon">📝</div>
              <div className="action-content">
                <h4>Review Applications</h4>
                <p>{stats?.pendingApprovals || 0} pending approvals</p>
              </div>
              <div className="action-arrow">→</div>
            </Link>
            <Link href="/admin/merchants" className="action-card">
              <div className="action-icon">🏪</div>
              <div className="action-content">
                <h4>Manage Merchants</h4>
                <p>View and manage all merchant accounts</p>
              </div>
              <div className="action-arrow">→</div>
            </Link>
            <Link href="/admin/transactions" className="action-card">
              <div className="action-icon">💳</div>
              <div className="action-content">
                <h4>View Transactions</h4>
                <p>Monitor all platform transactions</p>
              </div>
              <div className="action-arrow">→</div>
            </Link>
            <Link href="/admin/ledger" className="action-card">
              <div className="action-icon">💰</div>
              <div className="action-content">
                <h4>Ledger Management</h4>
                <p>Adjust balances and manage funds</p>
              </div>
              <div className="action-arrow">→</div>
            </Link>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
