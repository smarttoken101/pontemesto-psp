'use client';

import MerchantLayout from '../components/MerchantLayout';

export default function MerchantSettingsPage() {
  return (
    <MerchantLayout>
      <div className="admin-page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Account Settings</h1>
            <p className="page-subtitle">
              Manage your account information and preferences
            </p>
          </div>
        </div>

        <div className="info-card">
          <div className="info-icon">⚙️</div>
          <div className="info-content">
            <h3>Settings Coming Soon</h3>
            <p>
              Account settings and configuration options will be available here. This will include:
            </p>
            <ul style={{ marginTop: '1rem', paddingLeft: '1.5rem', color: 'var(--pontemesto-text-muted)' }}>
              <li>Business information management</li>
              <li>Banking details</li>
              <li>Payment gateway configuration</li>
              <li>API keys and webhooks</li>
              <li>Notification preferences</li>
            </ul>
          </div>
        </div>
      </div>
    </MerchantLayout>
  );
}

