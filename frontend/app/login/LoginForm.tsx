'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api/auth';
import { clearAuth } from '@/lib/auth';
import SuccessModal from '../components/SuccessModal';

interface LoginFormProps {
  searchParams?: { register?: string };
}

export default function LoginForm({ searchParams }: LoginFormProps) {
  const router = useRouter();
  const isRegister = searchParams?.register === 'true';

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    businessName: '',
    businessType: '',
    contactPhone: '',
    address: '',
    bankAccountNumber: '',
    bankName: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (isRegister) {
        // Validate registration form
        if (formData.password !== formData.confirmPassword) {
          setError('Passwords do not match');
          setIsLoading(false);
          return;
        }

        if (!formData.businessName || !formData.businessType || !formData.contactPhone || 
            !formData.address || !formData.bankAccountNumber || !formData.bankName) {
          setError('Please fill in all required fields');
          setIsLoading(false);
          return;
        }

        // Register new merchant
        await authApi.register({
          email: formData.email,
          password: formData.password,
          businessName: formData.businessName,
          businessType: formData.businessType,
          contactPhone: formData.contactPhone,
          address: formData.address,
          bankAccountNumber: formData.bankAccountNumber,
          bankName: formData.bankName,
        });

        // Show success modal
        setShowSuccessModal(true);
      } else {
        // Login
        const response = await authApi.login({
          email: formData.email,
          password: formData.password,
        });

        // Redirect based on user role
        if (response.user.role === 'ADMIN') {
          router.push('/admin');
        } else {
          router.push('/merchant');
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="logo-large">
            <svg
              width="48"
              height="48"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect width="32" height="32" rx="8" fill="url(#gradient)" />
              <path
                d="M8 16L14 10L18 14L24 8"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <defs>
                <linearGradient id="gradient" x1="0" y1="0" x2="32" y2="32">
                  <stop offset="0%" stopColor="#1f6feb" />
                  <stop offset="100%" stopColor="#fca311" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <h1 className="login-title">
            {isRegister ? 'Create Your Account' : 'Welcome Back'}
          </h1>
          <p className="login-subtitle">
            {isRegister
              ? 'Join PONTEMESTO and start accepting payments today'
              : 'Sign in to your PONTEMESTO account'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="error-message">{error}</div>}

          {isRegister && (
            <>
              <div className="form-group">
                <label htmlFor="businessName">Business Name *</label>
                <input
                  type="text"
                  id="businessName"
                  value={formData.businessName}
                  onChange={(e) =>
                    setFormData({ ...formData, businessName: e.target.value })
                  }
                  required
                  placeholder="Acme Inc."
                />
              </div>

              <div className="form-group">
                <label htmlFor="businessType">Business Type *</label>
                <input
                  type="text"
                  id="businessType"
                  value={formData.businessType}
                  onChange={(e) =>
                    setFormData({ ...formData, businessType: e.target.value })
                  }
                  required
                  placeholder="Retail, E-commerce, etc."
                />
              </div>

              <div className="form-group">
                <label htmlFor="contactPhone">Contact Phone *</label>
                <input
                  type="tel"
                  id="contactPhone"
                  value={formData.contactPhone}
                  onChange={(e) =>
                    setFormData({ ...formData, contactPhone: e.target.value })
                  }
                  required
                  placeholder="+1234567890"
                />
              </div>

              <div className="form-group">
                <label htmlFor="address">Business Address *</label>
                <input
                  type="text"
                  id="address"
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  required
                  placeholder="123 Main St, City, Country"
                />
              </div>

              <div className="form-group">
                <label htmlFor="bankAccountNumber">Bank Account Number *</label>
                <input
                  type="text"
                  id="bankAccountNumber"
                  value={formData.bankAccountNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, bankAccountNumber: e.target.value })
                  }
                  required
                  placeholder="1234567890"
                />
              </div>

              <div className="form-group">
                <label htmlFor="bankName">Bank Name *</label>
                <input
                  type="text"
                  id="bankName"
                  value={formData.bankName}
                  onChange={(e) =>
                    setFormData({ ...formData, bankName: e.target.value })
                  }
                  required
                  placeholder="Bank Name"
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              required
              placeholder="you@example.com"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              required
              placeholder="••••••••"
              minLength={8}
            />
          </div>

          {isRegister && (
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                value={formData.confirmPassword}
                onChange={(e) =>
                  setFormData({ ...formData, confirmPassword: e.target.value })
                }
                required
                placeholder="••••••••"
                minLength={8}
              />
            </div>
          )}

          {!isRegister && (
            <div className="form-options">
              <label className="checkbox-label">
                <input type="checkbox" />
                <span>Remember me</span>
              </label>
              <Link href="/#forgot-password" className="forgot-password">
                Forgot password?
              </Link>
            </div>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={isLoading}
          >
            {isLoading ? 'Processing...' : isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div className="login-footer">
          <p>
            {isRegister ? 'Already have an account? ' : "Don't have an account? "}
            <Link
              href={isRegister ? '/login' : '/login?register=true'}
              className="link-primary"
            >
              {isRegister ? 'Sign in' : 'Sign up'}
            </Link>
          </p>
        </div>
      </div>

      {/* Success Modal */}
      <SuccessModal
        isOpen={showSuccessModal}
        onClose={() => {
          setShowSuccessModal(false);
          router.push('/login');
        }}
        title="Registration Successful!"
        message="Your merchant account has been created successfully. Please wait for admin approval. You will receive an email notification once your account has been approved."
        autoClose={true}
        autoCloseDelay={6000}
      />
    </div>
  );
}

