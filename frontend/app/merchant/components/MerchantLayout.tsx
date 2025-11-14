'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface MerchantLayoutProps {
  children: React.ReactNode;
}

export default function MerchantLayout({ children }: MerchantLayoutProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const navItems = [
    { href: '/merchant', label: 'Dashboard', icon: '📊' },
    { href: '/merchant/transactions', label: 'Transactions', icon: '💳' },
    { href: '/merchant/receive', label: 'Receive Payment', icon: '💰' },
    { href: '/merchant/send', label: 'Send Payment', icon: '📤' },
    { href: '/merchant/settings', label: 'Settings', icon: '⚙️' },
  ];

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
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
          {sidebarOpen && <span className="brand-text">PONTEMESTO</span>}
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-item ${isActive ? 'active' : ''}`}
              >
                <span className="nav-icon">{item.icon}</span>
                {sidebarOpen && <span className="nav-label">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="toggle-sidebar"
            aria-label="Toggle sidebar"
          >
            {sidebarOpen ? '◀' : '▶'}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        {/* Header */}
        <header className="admin-header">
          <div className="header-left">
            <h1 className="page-title">Merchant Portal</h1>
          </div>
          <div className="header-right">
            <div className="admin-profile">
              <div className="profile-avatar">M</div>
              <div className="profile-info">
                <span className="profile-name">Merchant Account</span>
                <span className="profile-role">Business Owner</span>
              </div>
            </div>
                <button
                  onClick={() => {
                    // Clear auth tokens/session
                    if (typeof window !== 'undefined') {
                      localStorage.removeItem('accessToken');
                      localStorage.removeItem('refreshToken');
                      localStorage.removeItem('user');
                    }
                    window.location.href = '/login';
                  }}
                  className="logout-button"
                >
                  Logout
                </button>
          </div>
        </header>

        {/* Page Content */}
        <div className="admin-content">{children}</div>
      </main>
    </div>
  );
}

