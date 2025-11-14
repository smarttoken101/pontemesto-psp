'use client';

import Link from 'next/link';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

const features = [
  {
    icon: '💳',
    title: 'Multi-Rail Payments',
    description:
      'Accept payments via Stripe, Alipay, UnionPay, and cryptocurrency. One platform, multiple payment methods.',
  },
  {
    icon: '🔒',
    title: 'Bank-Grade Security',
    description:
      'Enterprise-level security with encryption, compliance, and fraud protection built-in.',
  },
  {
    icon: '⚡',
    title: 'Real-Time Settlement',
    description:
      'Get paid faster with instant settlement and real-time balance tracking.',
  },
  {
    icon: '🌐',
    title: 'Global Reach',
    description:
      'Accept payments from customers worldwide with multi-currency support.',
  },
  {
    icon: '📊',
    title: 'Advanced Analytics',
    description:
      'Comprehensive dashboards and reporting to track your payment performance.',
  },
  {
    icon: '🔧',
    title: 'Easy Integration',
    description:
      'Simple APIs and SDKs to integrate payments into your platform quickly.',
  },
];

const solutions = [
  {
    title: 'For Merchants',
    description:
      'Accept payments, manage balances, request payouts, and track transactions all in one place.',
    link: '/merchant',
    linkText: 'Merchant Portal →',
  },
  {
    title: 'For PSP Administrators',
    description:
      'Approve merchant applications, review compliance documents, manage ledgers, and oversee operations.',
    link: '/admin',
    linkText: 'Admin Console →',
  },
];

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main>
        {/* Hero Section */}
        <section className="hero">
          <div className="hero-container">
            <div className="hero-content">
              <div className="hero-badge">
                <span>Trusted Payment Service Provider</span>
              </div>
              <h1 className="hero-title">
                Unified Payments & Treasury Platform
              </h1>
              <p className="hero-description">
                PONTEMESTO empowers businesses with secure, compliant, and
                scalable payment solutions. Accept payments globally, manage
                crypto-fiat conversions, and streamline your financial operations
                from one powerful platform.
              </p>
              <div className="hero-actions">
                <Link href="/login?register=true" className="button-primary">
                  Get Started Free
                </Link>
                <Link href="/#features" className="button-secondary">
                  Learn More
                </Link>
              </div>
              <div className="hero-stats">
                <div className="stat">
                  <div className="stat-value">99.9%</div>
                  <div className="stat-label">Uptime</div>
                </div>
                <div className="stat">
                  <div className="stat-value">$10B+</div>
                  <div className="stat-label">Processed</div>
                </div>
                <div className="stat">
                  <div className="stat-value">150+</div>
                  <div className="stat-label">Countries</div>
                </div>
                <div className="stat">
                  <div className="stat-value">24/7</div>
                  <div className="stat-label">Support</div>
                </div>
              </div>
            </div>
            <div className="hero-visual">
              <div className="hero-card">
                <div className="card-header">
                  <div className="card-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
                <div className="card-content">
                  <div className="payment-preview">
                    <div className="payment-item">
                      <span>💳</span>
                      <div>
                        <div className="payment-name">Stripe Payment</div>
                        <div className="payment-status">Completed</div>
                      </div>
                      <div className="payment-amount">$1,250.00</div>
                    </div>
                    <div className="payment-item">
                      <span>🟡</span>
                      <div>
                        <div className="payment-name">Alipay Transfer</div>
                        <div className="payment-status">Processing</div>
                      </div>
                      <div className="payment-amount">¥8,500.00</div>
                    </div>
                    <div className="payment-item">
                      <span>₿</span>
                      <div>
                        <div className="payment-name">Bitcoin Deposit</div>
                        <div className="payment-status">Confirmed</div>
                      </div>
                      <div className="payment-amount">0.025 BTC</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="features">
          <div className="section-container">
            <div className="section-header">
              <h2 className="section-title">Powerful Features</h2>
              <p className="section-description">
                Everything you need to manage payments and grow your business
              </p>
            </div>
            <div className="features-grid">
              {features.map((feature, index) => (
                <div key={index} className="feature-card">
                  <div className="feature-icon">{feature.icon}</div>
                  <h3 className="feature-title">{feature.title}</h3>
                  <p className="feature-description">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Solutions Section */}
        <section id="solutions" className="solutions">
          <div className="section-container">
            <div className="section-header">
              <h2 className="section-title">Solutions for Everyone</h2>
              <p className="section-description">
                Tailored experiences for merchants and administrators
              </p>
            </div>
            <div className="solutions-grid">
              {solutions.map((solution, index) => (
                <div key={index} className="solution-card">
                  <h3 className="solution-title">{solution.title}</h3>
                  <p className="solution-description">{solution.description}</p>
                  <Link href={solution.link} className="solution-link">
                    {solution.linkText}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="cta">
          <div className="section-container">
            <div className="cta-content">
              <h2 className="cta-title">Ready to Get Started?</h2>
              <p className="cta-description">
                Join thousands of businesses using PONTEMESTO to process payments
                securely and efficiently.
              </p>
              <div className="cta-actions">
                <Link href="/login?register=true" className="button-primary-large">
                  Create Free Account
                </Link>
                <Link href="/login" className="button-secondary-large">
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
