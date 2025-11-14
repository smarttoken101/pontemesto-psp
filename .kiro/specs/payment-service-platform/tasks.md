# Implementation Plan

- [x] 1. Initialize project structure and setup development environment





  - Create monorepo structure with separate frontend and backend directories
  - Initialize Node.js backend with TypeScript, Express, and Prisma
  - Initialize React frontend with TypeScript, Vite, and Tailwind CSS
  - Configure ESLint and Prettier for code quality
  - Set up environment variable management (.env files)
  - _Requirements: All requirements depend on proper project setup_

- [x] 2. Setup database schema and Prisma ORM





  - Define Prisma schema with User, MerchantProfile, Transaction, BalanceAdjustment, CryptoTransaction, and PaymentGatewayConfig models
  - Configure PostgreSQL connection
  - Create initial database migration
  - Generate Prisma client
  - _Requirements: 1.1, 1.2, 2.1, 3.1, 4.1, 5.4, 6.5, 7.2, 8.3, 9.5, 10.5_

- [x] 3. Implement authentication system




  - [x] 3.1 Create User model and authentication service


    - Implement user registration logic with email validation
    - Implement password hashing using bcrypt with 12 rounds
    - Create JWT token generation and validation functions
    - Implement role-based access control (ADMIN, MERCHANT)
    - _Requirements: 1.1, 1.2, 10.1, 10.2, 10.4_
  - [x] 3.2 Create authentication API endpoints


    - POST /api/auth/register endpoint for merchant registration
    - POST /api/auth/login endpoint with credential validation
    - POST /api/auth/refresh-token endpoint for token refresh
    - GET /api/auth/me endpoint to get current user profile
    - _Requirements: 1.1, 1.2, 10.1_
  - [x] 3.3 Implement authentication middleware


    - Create JWT verification middleware
    - Create role-based authorization middleware
    - Implement account lockout after 3 failed login attempts
    - _Requirements: 10.1, 10.3, 10.4_
  - [ ]* 3.4 Write authentication tests
    - Test user registration with valid and invalid data
    - Test login with correct and incorrect credentials
    - Test JWT token generation and validation
    - Test account lockout mechanism
    - _Requirements: 10.1, 10.2, 10.3_

- [x] 4. Implement merchant profile management





  - [x] 4.1 Create MerchantProfile model and service


    - Implement merchant profile creation with pending status
    - Implement profile update functionality
    - Create balance query and update methods
    - _Requirements: 1.1, 1.2, 1.4, 1.5_
  - [x] 4.2 Create merchant registration API endpoints


    - POST /api/auth/register endpoint that creates User and MerchantProfile
    - Implement email confirmation sending within 60 seconds
    - GET /api/merchant/profile endpoint to retrieve merchant details
    - PUT /api/merchant/profile endpoint to update merchant information
    - _Requirements: 1.1, 1.2, 1.3, 1.5_
  - [ ]* 4.3 Write merchant profile tests
    - Test merchant registration flow
    - Test profile retrieval and updates
    - Test pending status restrictions
    - _Requirements: 1.1, 1.2, 1.4, 1.5_

- [x] 5. Implement admin merchant approval system





  - [x] 5.1 Create admin service for merchant management


    - Implement get pending merchants functionality
    - Implement merchant approval logic with status change and email notification
    - Implement merchant rejection logic with reason and email notification
    - Record admin identifier and timestamp for approval/rejection actions
    - _Requirements: 2.1, 2.2, 2.3, 2.4_
  - [x] 5.2 Create admin merchant management API endpoints


    - GET /api/admin/merchants/pending endpoint to list pending applications
    - PUT /api/admin/merchants/:id/approve endpoint with notification
    - PUT /api/admin/merchants/:id/reject endpoint with reason and notification
    - GET /api/admin/merchants endpoint with search and filter
    - GET /api/admin/merchants/:id endpoint to view complete registration details
    - _Requirements: 2.1, 2.2, 2.3, 2.5_
  - [ ]* 5.3 Write admin approval tests
    - Test pending merchant retrieval
    - Test approval workflow with email notification
    - Test rejection workflow with reason
    - _Requirements: 2.1, 2.2, 2.3, 2.4_

- [x] 6. Implement admin manual fund management





  - [x] 6.1 Create balance adjustment service


    - Implement add funds functionality with validation
    - Implement remove funds functionality with insufficient balance check
    - Create transaction record for each adjustment with admin ID, timestamp, amount, and reason
    - Implement email notification sending within 60 seconds
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_
  - [x] 6.2 Create admin balance adjustment API endpoints


    - POST /api/admin/merchants/:id/adjust-balance endpoint for add/remove funds
    - Validate amount and reason parameters
    - Return error for insufficient balance on removal
    - _Requirements: 3.1, 3.2, 3.3, 3.4_
  - [ ]* 6.3 Write balance adjustment tests
    - Test adding funds to merchant account
    - Test removing funds with sufficient balance
    - Test insufficient balance error handling
    - Test notification sending
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [x] 7. Implement payment gateway integrations




  - [x] 7.1 Create payment service abstraction layer


    - Define PaymentProvider interface with process, refund, and status methods
    - Implement PaymentService to coordinate between providers
    - Create fee calculation logic
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 5.3_
  - [x] 7.2 Implement Stripe payment provider


    - Integrate Stripe SDK
    - Implement payment intent creation
    - Implement webhook signature verification
    - Handle payment success and failure callbacks
    - _Requirements: 4.3, 4.5_
  - [x] 7.3 Implement Alipay payment provider


    - Integrate Alipay SDK
    - Implement payment request generation
    - Implement payment verification
    - Handle Alipay callbacks
    - _Requirements: 4.1, 4.5_
  - [x] 7.4 Implement UnionPay payment provider


    - Integrate UnionPay API
    - Implement payment form generation
    - Implement transaction verification
    - Handle UnionPay callbacks
    - _Requirements: 4.2, 4.5_
  - [ ]* 7.5 Write payment gateway integration tests
    - Test Stripe payment flow with mocked API
    - Test Alipay payment flow with mocked API
    - Test UnionPay payment flow with mocked API
    - Test webhook signature verification
    - _Requirements: 4.1, 4.2, 4.3, 4.5_
-

- [x] 8. Implement cryptocurrency payment support



  - [x] 8.1 Create crypto payment provider


    - Integrate Web3.js for Ethereum transactions
    - Integrate Bitcoin library for BTC transactions
    - Implement wallet address generation for BTC, ETH, USDT
    - Implement QR code generation for payment addresses
    - _Requirements: 9.1, 9.2_
  - [x] 8.2 Implement blockchain monitoring service


    - Create transaction monitoring for pending crypto payments
    - Implement confirmation tracking (wait for required confirmations)
    - Fetch real-time exchange rates from crypto API
    - Update merchant balance upon confirmation with fiat equivalent
    - Record crypto transaction details (type, address, hash, exchange rate)
    - _Requirements: 9.2, 9.3, 9.4, 9.5_
  - [x] 8.3 Create crypto payment API endpoints


    - POST /api/payments/crypto/generate endpoint to create payment address
    - GET /api/payments/:id/status endpoint for crypto transaction status
    - POST /api/webhooks/crypto endpoint for blockchain confirmations
    - _Requirements: 9.2, 9.3, 9.4_
  - [ ]* 8.4 Write cryptocurrency payment tests
    - Test wallet address generation
    - Test blockchain monitoring with mocked responses
    - Test exchange rate conversion
    - Test confirmation status updates
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

- [x] 9. Implement merchant payment reception




  - [x] 9.1 Create payment reception service


    - Implement payment request creation with merchant validation
    - Implement payment method selection logic
    - Calculate platform fees and net amount
    - Create transaction record with all required fields
    - _Requirements: 5.1, 5.2, 5.3, 5.4_
  - [x] 9.2 Create payment reception API endpoints


    - POST /api/payments/receive endpoint to create payment request
    - Return payment URL or crypto address based on method
    - GET /api/payments/:id/status endpoint for payment status
    - GET /api/payments/methods endpoint to list available payment methods
    - _Requirements: 5.1, 5.2_
  - [x] 9.3 Implement payment completion webhook handlers


    - POST /api/webhooks/stripe endpoint for Stripe events
    - POST /api/webhooks/alipay endpoint for Alipay notifications
    - POST /api/webhooks/unionpay endpoint for UnionPay callbacks
    - Update merchant balance within 120 seconds of successful payment
    - Send payment confirmation notification to merchant within 60 seconds
    - _Requirements: 4.5, 5.3, 5.5_
  - [ ]* 9.4 Write payment reception tests
    - Test payment request creation
    - Test payment method selection
    - Test webhook processing for each gateway
    - Test balance update timing
    - Test notification sending
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [x] 10. Implement merchant payment sending




  - [x] 10.1 Create payment sending service


    - Implement outgoing payment initiation with balance validation
    - Check merchant account balance before processing
    - Calculate transaction fees
    - Deduct amount plus fees from merchant balance
    - Create outgoing transaction record
    - _Requirements: 6.1, 6.2, 6.3, 6.5_
  - [x] 10.2 Create payment sending API endpoints


    - POST /api/payments/send endpoint with recipient details validation
    - Validate sufficient balance before processing
    - Return insufficient balance error if needed
    - Process payment through selected gateway within 300 seconds
    - _Requirements: 6.1, 6.2, 6.3, 6.4_
  - [ ]* 10.3 Write payment sending tests
    - Test outgoing payment with sufficient balance
    - Test insufficient balance error handling
    - Test fee calculation and deduction
    - Test payment processing timing
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [x] 11. Implement transaction management system




  - [x] 11.1 Create transaction service


    - Implement transaction record creation with all required fields
    - Implement transaction status update logic
    - Create transaction history query with pagination
    - Implement filtering by date range, payment method, type, and status
    - Implement CSV export generation
    - _Requirements: 5.4, 6.5, 7.2, 7.3, 7.4_
  - [x] 11.2 Create merchant transaction API endpoints


    - GET /api/merchant/transactions endpoint with pagination and filters
    - GET /api/merchant/transactions/:id endpoint for transaction details
    - GET /api/merchant/transactions/export endpoint for CSV download
    - GET /api/merchant/balance endpoint for current balance
    - _Requirements: 7.1, 7.2, 7.3, 7.4_
  - [ ]* 11.3 Write transaction management tests
    - Test transaction creation and retrieval
    - Test pagination functionality
    - Test filtering by various criteria
    - Test CSV export generation
    - _Requirements: 7.2, 7.3, 7.4_

- [x] 12. Implement admin dashboard and monitoring





  - [x] 12.1 Create admin dashboard service


    - Implement platform statistics aggregation (merchant counts by status)
    - Calculate transaction volume and count by gateway for day/week/month
    - Implement merchant search functionality
    - Create platform-wide transaction query with filters
    - Implement platform-wide CSV export
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_
  - [x] 12.2 Create admin dashboard API endpoints


    - GET /api/admin/dashboard/stats endpoint for platform statistics
    - GET /api/admin/merchants endpoint with search and filters
    - GET /api/admin/merchants/:id endpoint for merchant details and history
    - GET /api/admin/transactions endpoint with filtering
    - GET /api/admin/transactions/export endpoint for CSV download
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_
  - [ ]* 12.3 Write admin dashboard tests
    - Test statistics calculation accuracy
    - Test merchant search functionality
    - Test transaction filtering
    - Test CSV export generation
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [x] 13. Build merchant registration and authentication UI





  - [x] 13.1 Create registration form component


    - Build multi-step registration form with business information fields
    - Implement form validation for all required fields
    - Add banking details input section
    - Display success message and pending approval status after submission
    - _Requirements: 1.1, 1.2_
  - [x] 13.2 Create login page component


    - Build login form with email and password fields
    - Implement client-side validation
    - Display error messages for invalid credentials
    - Handle account lockout message display
    - Redirect to appropriate dashboard based on role
    - _Requirements: 10.1, 10.3_
  - [x] 13.3 Implement authentication state management


    - Set up React Query for authentication API calls
    - Create auth context for user state management
    - Implement protected route wrapper component
    - Handle JWT token storage and refresh
    - _Requirements: 10.1, 10.4_

- [x] 14. Build merchant dashboard UI




  - [x] 14.1 Create merchant layout and navigation


    - Build responsive layout with sidebar navigation
    - Create header with balance display and user profile
    - Implement navigation menu with dashboard, transactions, payments sections
    - _Requirements: 7.1_
  - [x] 14.2 Create merchant dashboard page


    - Display current account balance prominently
    - Show quick stats cards (today's transactions, pending payments)
    - Create recent transactions list component
    - Add payment method status indicators
    - Implement real-time balance updates using polling or WebSocket
    - _Requirements: 7.1, 7.5_
  - [x] 14.3 Create transaction history page


    - Build paginated transaction table with sorting
    - Implement filter controls (date range, payment method, type, status)
    - Add CSV export button
    - Display transaction details in expandable rows
    - _Requirements: 7.2, 7.3, 7.4_

- [x] 15. Build merchant payment UI





  - [x] 15.1 Create payment receive component


    - Build form to generate payment links
    - Display QR code for cryptocurrency payments
    - Implement payment method selection dropdown
    - Show generated payment URL or crypto address
    - _Requirements: 5.1, 5.2, 9.2_
  - [x] 15.2 Create payment send component


    - Build recipient details form with validation
    - Implement amount input with balance check
    - Create payment method selection
    - Add confirmation dialog before sending
    - Display insufficient balance error when applicable
    - _Requirements: 6.1, 6.2_

- [x] 16. Build admin dashboard UI





  - [x] 16.1 Create admin layout and navigation


    - Build admin sidebar with navigation menu
    - Create header with admin profile
    - Implement navigation to merchants, approvals, transactions, dashboard sections
    - _Requirements: 8.1_

  - [x] 16.2 Create admin dashboard page

    - Display statistics cards (total merchants, pending approvals, transaction volume)
    - Create transaction volume charts using Recharts
    - Show recent activity feed across all merchants
    - Display gateway-specific statistics
    - _Requirements: 8.1, 8.2_
  - [x] 16.3 Create merchant approval page


    - Build table of pending merchant applications
    - Display merchant registration details in modal
    - Add approve and reject action buttons
    - Implement rejection reason input dialog
    - Show success/error notifications after actions
    - _Requirements: 2.1, 2.2, 2.3, 2.5_

- [ ] 17. Build admin merchant management UI





  - [x] 17.1 Create merchant list and search page


    - Build searchable merchant table with filters
    - Implement status filter (active, pending, rejected, suspended)
    - Add pagination controls
    - Create merchant details view
    - _Requirements: 8.3_
  - [x] 17.2 Create balance adjustment component


    - Build manual balance adjustment form
    - Implement add/remove funds selection
    - Add amount input with validation
    - Require reason text input
    - Display confirmation dialog before adjustment
    - Show success notification after adjustment
    - _Requirements: 3.1, 3.2_
  - [x] 17.3 Create admin transaction monitor page


    - Build real-time transaction list with auto-refresh
    - Implement comprehensive filters (merchant, date, method, status)
    - Add CSV export functionality
    - Display transaction details in modal
    - _Requirements: 8.4, 8.5_

- [x] 18. Implement email notification system




  - [x] 18.1 Create email service


    - Set up email provider (SendGrid, AWS SES, or similar)
    - Create email templates for registration confirmation
    - Create templates for account approval/rejection
    - Create templates for balance adjustments
    - Create templates for payment confirmations
    - _Requirements: 1.3, 2.2, 2.3, 3.5, 5.5_
  - [x] 18.2 Integrate email sending into services


    - Add email sending to registration flow (within 60 seconds)
    - Add email sending to approval/rejection flow
    - Add email sending to balance adjustment flow (within 60 seconds)
    - Add email sending to payment completion flow (within 60 seconds)
    - Implement retry logic for failed email sends
    - _Requirements: 1.3, 2.2, 2.3, 3.5, 5.5_

- [x] 19. Implement security features





  - [x] 19.1 Add rate limiting and security middleware


    - Implement rate limiting per IP address
    - Add rate limiting per authenticated user
    - Configure CORS with appropriate origins
    - Add request validation middleware
    - Implement XSS protection headers
    - _Requirements: 10.1, 10.5_
  - [x] 19.2 Implement audit logging


    - Create audit log table in database
    - Log all admin actions (approvals, rejections, balance adjustments)
    - Log failed login attempts
    - Log balance changes
    - Create audit log query endpoints for admins
    - _Requirements: 2.4, 3.3, 10.3_
  - [ ]* 19.3 Write security feature tests
    - Test rate limiting enforcement
    - Test CORS configuration
    - Test audit log creation
    - Test failed login tracking
    - _Requirements: 10.1, 10.3, 10.5_

- [x] 20. Setup deployment configuration





  - [x] 20.1 Create Docker configuration


    - Write Dockerfile for backend service
    - Write Dockerfile for frontend build
    - Create docker-compose.yml for local development
    - Configure environment variables
    - _Requirements: All requirements depend on proper deployment_

  - [x] 20.2 Configure production environment

    - Set up PostgreSQL database with connection pooling
    - Configure Redis for caching and rate limiting
    - Set up environment variables for production
    - Configure SSL/TLS certificates
    - Set up monitoring and logging
    - _Requirements: All requirements depend on proper deployment_