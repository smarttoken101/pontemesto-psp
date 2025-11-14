'use client';

import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section">
          <div className="footer-brand">
            <div className="logo">
              <svg
                width="32"
                height="32"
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
            <span className="brand-text">PONTEMESTO</span>
          </div>
          <p className="footer-description">
            Unified payments and treasury platform for modern businesses. Secure,
            compliant, and scalable payment solutions.
          </p>
        </div>

        <div className="footer-section">
          <h3 className="footer-title">Platform</h3>
          <ul className="footer-links">
            <li>
              <Link href="/merchant">Merchant Portal</Link>
            </li>
            <li>
              <Link href="/admin">Admin Console</Link>
            </li>
            <li>
              <Link href="/#features">Features</Link>
            </li>
            <li>
              <Link href="/#solutions">Solutions</Link>
            </li>
          </ul>
        </div>

        <div className="footer-section">
          <h3 className="footer-title">Company</h3>
          <ul className="footer-links">
            <li>
              <Link href="/#about">About Us</Link>
            </li>
            <li>
              <Link href="/#contact">Contact</Link>
            </li>
            <li>
              <Link href="/#security">Security</Link>
            </li>
            <li>
              <Link href="/#compliance">Compliance</Link>
            </li>
          </ul>
        </div>

        <div className="footer-section">
          <h3 className="footer-title">Support</h3>
          <ul className="footer-links">
            <li>
              <Link href="/#docs">Documentation</Link>
            </li>
            <li>
              <Link href="/#api">API Reference</Link>
            </li>
            <li>
              <Link href="/#help">Help Center</Link>
            </li>
            <li>
              <Link href="/#status">Status</Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} PONTEMESTO. All rights reserved.</p>
        <div className="footer-legal">
          <Link href="/#privacy">Privacy Policy</Link>
          <Link href="/#terms">Terms of Service</Link>
        </div>
      </div>
    </footer>
  );
}

