'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import MerchantLayout from '../components/MerchantLayout';

export default function SendPaymentPage() {
  const [recipientEmail, setRecipientEmail] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'STRIPE' | 'ALIPAY' | 'UNIONPAY' | 'CRYPTO'>('STRIPE');
  const [description, setDescription] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);

  const { data: balanceData } = useQuery({
    queryKey: ['merchant-balance'],
    queryFn: async () => {
      const { merchantsApi } = await import('@/lib/api/merchants');
      return await merchantsApi.getBalance();
    },
  });

  const currentBalance = parseFloat(balanceData?.balance || '0');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountValue = parseFloat(amount);
    if (amountValue > currentBalance) {
      alert('Insufficient balance');
      return;
    }
    if (!recipientEmail || !/\S+@\S+\.\S+/.test(recipientEmail)) {
      alert('Please enter a valid recipient email');
      return;
    }
    setShowConfirmation(true);
  };

  const handleConfirm = async () => {
    try {
      const { paymentsApi } = await import('@/lib/api/payments');
      await paymentsApi.sendPayment({
        recipientEmail,
        amount: parseFloat(amount),
        paymentMethod,
        description: description || undefined,
      });
      alert('Payment sent successfully!');
      setShowConfirmation(false);
      // Reset form
      setRecipientEmail('');
      setAmount('');
      setDescription('');
    } catch (error: any) {
      alert(error.message || 'Failed to send payment');
    }
  };

  return (
    <MerchantLayout>
      <div className="admin-page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Send Payment</h1>
            <p className="page-subtitle">
              Transfer funds to another account or make a payout
            </p>
          </div>
        </div>

        <div className="dashboard-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
          {/* Send Payment Form */}
          <div className="dashboard-card">
            <div className="card-header">
              <h3 className="card-title">Send Payment</h3>
            </div>

            <div style={{ padding: '1rem', background: 'var(--pontemesto-bg-light)', borderRadius: '8px', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--pontemesto-text-muted)' }}>Available Balance</span>
                <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--pontemesto-primary)' }}>
                  ${currentBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="login-form">
              <div className="form-group">
                <label htmlFor="recipientEmail">Recipient Email *</label>
                <input
                  type="email"
                  id="recipientEmail"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="recipient@example.com"
                  className="filter-input"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="amount">Amount *</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                  <input
                    type="number"
                    id="amount"
                    step="0.01"
                    min="0.01"
                    max={currentBalance}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="filter-input"
                    style={{ paddingLeft: '2rem' }}
                    required
                  />
                </div>
                {amount && parseFloat(amount) > currentBalance && (
                  <p style={{ color: 'var(--pontemesto-error)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                    Insufficient balance
                  </p>
                )}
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
                  <option value="STRIPE">Stripe (Bank Transfer)</option>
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
                  placeholder="Payment description"
                  className="filter-input"
                />
              </div>

              <button
                type="submit"
                className="btn-primary"
                style={{ width: '100%' }}
                disabled={amount && parseFloat(amount) > currentBalance}
              >
                Send Payment
              </button>
            </form>
          </div>

          {/* Instructions */}
          <div className="dashboard-card">
            <div className="card-header">
              <h3 className="card-title">Payment Instructions</h3>
            </div>
            <div style={{ padding: '1rem 0' }}>
              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ marginBottom: '0.5rem', color: 'var(--pontemesto-text)' }}>
                  Before Sending
                </h4>
                <ul style={{ color: 'var(--pontemesto-text-muted)', fontSize: '0.875rem', paddingLeft: '1.5rem' }}>
                  <li>Verify the recipient email address</li>
                  <li>Ensure you have sufficient balance</li>
                  <li>Double-check the amount</li>
                </ul>
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ marginBottom: '0.5rem', color: 'var(--pontemesto-text)' }}>
                  Processing Time
                </h4>
                <p style={{ color: 'var(--pontemesto-text-muted)', fontSize: '0.875rem' }}>
                  Payments are typically processed within 1-3 business days, depending on the payment method selected.
                </p>
              </div>
              <div>
                <h4 style={{ marginBottom: '0.5rem', color: 'var(--pontemesto-text)' }}>
                  Fees
                </h4>
                <p style={{ color: 'var(--pontemesto-text-muted)', fontSize: '0.875rem' }}>
                  Transaction fees may apply based on the payment method. Check your transaction history for detailed fee information.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Confirmation Modal */}
        {showConfirmation && (
          <div className="modal-overlay" onClick={() => setShowConfirmation(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Confirm Payment</h2>
                <button onClick={() => setShowConfirmation(false)} className="modal-close">
                  ×
                </button>
              </div>
              <div className="modal-body">
                <p>Are you sure you want to send this payment?</p>
                <div className="detail-grid" style={{ marginTop: '1rem' }}>
                  <div className="detail-item">
                    <label>Recipient</label>
                    <div>{recipientEmail}</div>
                  </div>
                  <div className="detail-item">
                    <label>Amount</label>
                    <div className="balance-amount">
                      ${parseFloat(amount).toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </div>
                  </div>
                  <div className="detail-item">
                    <label>Payment Method</label>
                    <div>{paymentMethod}</div>
                  </div>
                  {description && (
                    <div className="detail-item full-width">
                      <label>Description</label>
                      <div>{description}</div>
                    </div>
                  )}
                </div>
              </div>
              <div className="modal-footer">
                <button onClick={() => setShowConfirmation(false)} className="btn-secondary">
                  Cancel
                </button>
                <button onClick={handleConfirm} className="btn-primary">
                  Confirm Payment
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </MerchantLayout>
  );
}

