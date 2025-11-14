'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link href="/" className="navbar-brand">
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
        </Link>

        <div className={`navbar-menu ${isMenuOpen ? 'active' : ''}`}>
          <Link href="/" className="navbar-link">
            Home
          </Link>
          <Link href="/#features" className="navbar-link">
            Features
          </Link>
          <Link href="/#solutions" className="navbar-link">
            Solutions
          </Link>
          <Link href="/login" className="navbar-link navbar-link-primary">
            Login
          </Link>
          <Link href="/login?register=true" className="navbar-button">
            Get Started
          </Link>
        </div>

        <button
          className="navbar-toggle"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </nav>
  );
}

