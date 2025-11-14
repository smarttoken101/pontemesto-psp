'use client';

import { useState } from 'react';

interface MerchantProfile {
  id: string;
  businessName: string;
  balance: string;
}

interface BalanceAdjustmentModalProps {
  merchant: MerchantProfile;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function BalanceAdjustmentModal({
  merchant,
  onClose,
  onSuccess,
}: BalanceAdjustmentModalProps) {
  const [adjustmentType, setAdjustmentType] = useState<'ADD' | 'REMOVE'>('ADD');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [errors, setErrors] = useState<{ amount?: string; reason?: string }>({});

  const validateForm = () => {
    const newErrors: { amount?: string; reason?: string } = {};
    const amountValue = parseFloat(amount);
    
    if (!amount || isNaN(amountValue) || amountValue <= 0) {
      newErrors.amount = 'Please enter a valid amount greater than 0';
    }
    
    if (!reason.trim() || reason.trim().length < 10) {
      newErrors.reason = 'Reason must be at least 10 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      setShowConfirmation(true);
    }
  };

  const currentBalance = parseFloat(merchant.balance);
  const adjustmentAmount = parseFloat(amount) || 0;
  const newBalance =
    adjustmentType === 'ADD'
      ? currentBalance + adjustmentAmount
      : currentBalance - adjustmentAmount;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Adjust Merchant Balance</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Merchant</span>
              <span className="text-sm font-semibold text-gray-900">{merchant.businessName}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">Current Balance</span>
              <span className="text-sm font-semibold text-gray-900">${currentBalance.toFixed(2)}</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Adjustment Type</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setAdjustmentType('ADD')}
                className={`px-4 py-3 rounded-lg border-2 font-medium ${
                  adjustmentType === 'ADD'
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-200 bg-white text-gray-700'
                }`}
              >
                Add Funds
              </button>
              <button
                type="button"
                onClick={() => setAdjustmentType('REMOVE')}
                className={`px-4 py-3 rounded-lg border-2 font-medium ${
                  adjustmentType === 'REMOVE'
                    ? 'border-red-500 bg-red-50 text-red-700'
                    : 'border-gray-200 bg-white text-gray-700'
                }`}
              >
                Remove Funds
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            {errors.amount && <p className="mt-1 text-sm text-red-600">{errors.amount}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reason <span className="text-red-500">*</span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter the reason for this balance adjustment..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.reason && <p className="mt-1 text-sm text-red-600">{errors.reason}</p>}
          </div>

          {amount && !isNaN(parseFloat(amount)) && parseFloat(amount) > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-blue-900">New Balance:</span>
                <span className="font-bold text-blue-900">${newBalance.toFixed(2)}</span>
              </div>
            </div>
          )}
        </form>

        <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            className={`px-4 py-2 text-white rounded-lg ${
              adjustmentType === 'ADD' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
            }`}
          >
            {adjustmentType === 'ADD' ? 'Add Funds' : 'Remove Funds'}
          </button>
        </div>

        {showConfirmation && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg max-w-md w-full mx-4 p-6">
              <h3 className="text-lg font-semibold mb-4">Confirm Adjustment</h3>
              <p className="text-gray-600 mb-4">
                {adjustmentType === 'ADD' ? 'Add' : 'Remove'} ${parseFloat(amount).toFixed(2)}{' '}
                {adjustmentType === 'ADD' ? 'to' : 'from'} {merchant.businessName}?
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowConfirmation(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    try {
                      const { adminApi } = await import('@/lib/api/admin');
                      await adminApi.adjustBalance(merchant.id, {
                        type: adjustmentType,
                        amount: parseFloat(amount),
                        reason,
                      });
                      setShowConfirmation(false);
                      onSuccess?.();
                      onClose();
                      alert('Balance adjusted successfully!');
                    } catch (error: any) {
                      alert(error.message || 'Failed to adjust balance');
                    }
                  }}
                  className="px-4 py-2 text-white bg-blue-600 rounded-lg"
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
