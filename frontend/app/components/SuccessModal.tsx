'use client';

import { useEffect } from 'react';

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  message: string;
  autoClose?: boolean;
  autoCloseDelay?: number;
}

export default function SuccessModal({
  isOpen,
  onClose,
  title = 'Success!',
  message,
  autoClose = true,
  autoCloseDelay = 5000,
}: SuccessModalProps) {
  useEffect(() => {
    if (isOpen && autoClose) {
      const timer = setTimeout(() => {
        onClose();
      }, autoCloseDelay);
      return () => clearTimeout(timer);
    }
  }, [isOpen, autoClose, autoCloseDelay, onClose]);

  if (!isOpen) return null;

  return (
    <div className="success-modal-overlay" onClick={onClose}>
      <div className="success-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="success-modal-icon">
          <svg
            width="64"
            height="64"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="32" cy="32" r="32" fill="url(#successGradient)" />
            <path
              d="M20 32L28 40L44 24"
              stroke="white"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <defs>
              <linearGradient id="successGradient" x1="0" y1="0" x2="64" y2="64">
                <stop offset="0%" stopColor="#238636" />
                <stop offset="100%" stopColor="#2ea043" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <h2 className="success-modal-title">{title}</h2>
        <p className="success-modal-message">{message}</p>
        <button onClick={onClose} className="success-modal-button">
          Got it
        </button>
        {autoClose && (
          <div className="success-modal-progress">
            <div className="success-modal-progress-bar" />
          </div>
        )}
      </div>
    </div>
  );
}

