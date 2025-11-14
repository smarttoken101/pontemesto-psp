'use client';

import { useState } from 'react';
import MerchantLayout from '../components/MerchantLayout';

export default function ReceivePaymentPage() {
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'STRIPE' | 'ALIPAY' | 'UNIONPAY' | 'CRYPTO'>('STRIPE');
  const [description, setDescription] = useState('');
  const [generatedLink, setGeneratedLink] = useState('');

  const handleGenerateLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      alert('Please enter a valid amount.');
      return;
    }

    try {
      const { paymentsApi } = await import('@/lib/api/payments');
      const response = await paymentsApi.receivePayment({
        amount: parseFloat(amount),
        paymentMethod,
        description: description || undefined,
      });
      setGeneratedLink(response.paymentLink);
      alert('Payment link generated successfully!');
    } catch (error: any) {
      alert(error.message || 'Failed to generate payment link');
    }
  };

  return (
    <MerchantLayout>
      <div className="admin-page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Receive Payment</h1>
            <p className="page-subtitle">
              Generate payment links or QR codes to receive payments from customers
            </p>
          </div>
        </div>

        <div className="dashboard-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
          {/* Payment Link Generator */}
          <div className="dashboard-card">
            <div className="card-header">
              <h3 className="card-title">Generate Payment Link</h3>
            </div>
            <form onSubmit={handleGenerateLink} className="login-form">
              <div className="form-group">
                <label htmlFor="amount">Amount *</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                  <input
                    type="number"
                    id="amount"
                    step="0.01"
                    min="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="filter-input"
                    style={{ paddingLeft: '2rem' }}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="paymentMethod">Payment Method *</label>
                <select
                  id="paymentMethod"
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value as 'STRIPE' | 'ALIPAY' | 'UNIONPAY' | 'CRYPTO')
                  }
                  className="filter-select"
                  required
                >
                  <option value="STRIPE">Stripe (Credit/Debit Card)</option>
                  <option value="ALIPAY">Alipay</option>
                  <option value="UNIONPAY">UnionPay</option>
                  <option value="CRYPTO">Cryptocurrency</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="description">Description</label>
                <input
                  type="text"
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Payment for services"
                  className="filter-input"
                />
              </div>

              <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                Generate Payment Link
              </button>
            </form>

            {generatedLink && (
              <div className="info-card" style={{ marginTop: '1.5rem' }}>
                <div className="info-icon">✅</div>
                <div className="info-content">
                  <h3>Payment Link Generated</h3>
                  <div style={{ marginTop: '1rem' }}>
                    <input
                      type="text"
                      value={generatedLink}
                      readOnly
                      className="filter-input"
                      style={{ marginBottom: '0.5rem' }}
                    />
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(generatedLink);
                        alert('Link copied to clipboard!');
                      }}
                      className="btn-secondary"
                    >
                      Copy Link
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Instructions */}
          <div className="dashboard-card">
            <div className="card-header">
              <h3 className="card-title">How to Receive Payments</h3>
            </div>
            <div style={{ padding: '1rem 0' }}>
              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ marginBottom: '0.5rem', color: 'var(--pontemesto-text)' }}>
                  1. Generate Payment Link
                </h4>
                <p style={{ color: 'var(--pontemesto-text-muted)', fontSize: '0.875rem' }}>
                  Enter the amount and select a payment method. Click &quot;Generate Payment Link&quot; to create a
                  shareable payment URL.
                </p>
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ marginBottom: '0.5rem', color: 'var(--pontemesto-text)' }}>
                  2. Share with Customer
                </h4>
                <p style={{ color: 'var(--pontemesto-text-muted)', fontSize: '0.875rem' }}>
                  Send the payment link to your customer via email, SMS, or embed it in your website.
                </p>
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ marginBottom: '0.5rem', color: 'var(--pontemesto-text)' }}>
                  3. Receive Payment
                </h4>
                <p style={{ color: 'var(--pontemesto-text-muted)', fontSize: '0.875rem' }}>
                  Once the customer completes the payment, funds will be added to your account balance.
                </p>
              </div>
              <div>
                <h4 style={{ marginBottom: '0.5rem', color: 'var(--pontemesto-text)' }}>
                  4. Track Transactions
                </h4>
                <p style={{ color: 'var(--pontemesto-text-muted)', fontSize: '0.875rem' }}>
                  Monitor all incoming payments in your transaction history.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MerchantLayout>
  );
}

