'use client';

import AdminLayout from '../components/AdminLayout';
import Link from 'next/link';

export default function LedgerPage() {
  return (
    <AdminLayout>
      <div className="admin-page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Ledger Management</h1>
            <p className="page-subtitle">
              Manage merchant balances and view ledger entries
            </p>
          </div>
        </div>

        <div className="info-card">
          <div className="info-icon">💰</div>
          <div className="info-content">
            <h3>Ledger Management</h3>
            <p>
              Use the{' '}
              <Link href="/admin/merchants" className="link-primary">
                Merchant Management
              </Link>{' '}
              page to adjust merchant balances. All balance adjustments are
              automatically recorded in the ledger.
            </p>
          </div>
        </div>

        <div className="quick-links">
          <Link href="/admin/merchants" className="quick-link-card">
            <div className="quick-link-icon">🏪</div>
            <div className="quick-link-content">
              <h4>Manage Merchants</h4>
              <p>View merchants and adjust balances</p>
            </div>
            <div className="quick-link-arrow">→</div>
          </Link>
          <Link href="/admin/transactions" className="quick-link-card">
            <div className="quick-link-icon">💳</div>
            <div className="quick-link-content">
              <h4>View Transactions</h4>
              <p>Monitor all platform transactions</p>
            </div>
            <div className="quick-link-arrow">→</div>
          </Link>
        </div>
      </div>
    </AdminLayout>
  );
}

