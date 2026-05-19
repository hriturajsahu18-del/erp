# ITSM ERP System - Complete IT Service Management Platform

A production-ready, full-stack IT Service Management (ITSM) ERP system built with modern technologies. Zero-cost deployment on Render, Vercel, and Aiven.

## 🎯 Features

### Core Functionality
- **User Authentication:** JWT-based role-based access control (Admin, Technician, Customer)
- **Ticket Management:** Complete lifecycle tracking with warranty validation
- **Customer Management:** CRM with device inventory per customer
- **Device Management:** Warranty tracking and status monitoring
- **Invoice Generation:** Automatic PDF generation with item-level tax calculation
- **Audit Logging:** Complete compliance trail for all operations
- **Email Notifications:** Transactional emails for key events
- **Advanced Filtering:** Multi-field search and filtering on all entities
- **Pagination:** Offset-based pagination for large datasets
- **Responsive Design:** Mobile-first UI with Tailwind CSS

### Role-Based Features
- **Admin Dashboard:** Overview metrics, ticket management, financial reporting
- **Technician Dashboard:** Task board with Kanban-style workflow
- **Audit Viewer:** Full audit trail access (admin-only)

---

## 🏗️ Architecture

### Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Frontend** | React.js | 18.2+ |
| **State Management** | Redux | 4.2+ |
| **HTTP Client** | Axios | 1.6+ |
| **Styling** | Tailwind CSS | 3.3+ |
| **Backend** | Node.js + Express | 18+, 4.18+ |
| **Database** | MySQL | 8.0+ |
| **ORM/Query** | Raw mysql2 | 3.6+ |
| **Authentication** | JWT + bcrypt | 9.1+, 5.1+ |
| **PDF Generation** | PDFKit | 0.13+ |
| **Email** | Nodemailer | 6.9+ |
| **Security** | Helmet | 7.1+ |
| **CORS** | cors | 2.8+ |

### System Architecture

```
┌─────────────────────┐
│   FRONTEND (React)  │
│  - Redux Store      │
│  - Tailwind UI      │
│  - Protected Routes │
└──────────┬──────────┘
           │ HTTPS/JSON
┌──────────▼──────────┐
│  BACKEND (Express)  │
│  - JWT Auth         │
│  - REST API         │
│  - Audit Logging    │
│  - Email Service    │
│  - PDF Generation   │
└──────────┬──────────┘
           │ TCP/3306
┌──────────▼──────────┐
│   DATABASE (MySQL)  │
│  - 7 Core Tables    │
│  - Audit Trail      │
│  - Indexed Queries  │
└─────────────────────┘
```

---

## 📦 Project Structure

```
erp/
├── server/                          # Backend (Node.js)
│   ├── config/
│   │   └── db.js                   # MySQL connection pool
│   ├── middleware/
│   │   ├── auth.js                 # JWT & role verification
│   │   ├── errorHandler.js         # Global error handling
│   │   └── auditLog.js             # Audit trail middleware
│   ├── models/
│   │   └── database.js             # Query helpers
│   ├── controllers/
│   │   ├── authController.js       # Login/Register
│   │   ├── customerController.js   # Customer CRUD
│   │   ├── deviceController.js     # Device CRUD
│   │   ├── ticketController.js     # Ticket management + warranty
│   │   ├── invoiceController.js    # Invoice + PDF + tax calc
│   │   └── auditController.js      # Audit log retrieval
│   ├── routes/
│   │   ├── auth.js
│   │   ├── customers.js
│   │   ├── devices.js
│   │   ├── tickets.js
│   │   ├── invoices.js
│   │   └── audit.js
│   ├── utils/
│   │   └── emailService.js         # Nodemailer integration
│   ├── index.js                    # Express server entry point
│   ├── .env                        # Environment variables
│   └── package.json
│
├── client/                          # Frontend (React)
│   ├── src/
│   │   ├── components/
│   │   │   ├── ProtectedRoute.jsx  # Route guards
│   │   │   ├── Toast.jsx           # Notifications
│   │   │   ├── DashboardCard.jsx   # Metric cards
│   │   │   └── ... (other reusable components)
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx       # Auth entry
│   │   │   ├── AdminDashboard.jsx  # Admin metrics
│   │   │   ├── TechnicianDashboard.jsx # Tech tasks
│   │   │   ├── TicketsPage.jsx     # Ticket CRUD + filtering
│   │   │   ├── CustomersPage.jsx   # Customer CRUD
│   │   │   ├── DevicesPage.jsx     # Device CRUD
│   │   │   └── InvoicesPage.jsx    # Invoice CRUD + PDF
│   │   ├── layouts/
│   │   │   ├── AuthLayout.jsx      # Login wrapper
│   │   │   └── AdminLayout.jsx     # Dashboard wrapper
│   │   ├── slices/
│   │   │   ├── authSlice.js        # Redux auth state
│   │   │   ├── ticketSlice.js      # Redux ticket state
│   │   │   ├── customerSlice.js    # Redux customer state
│   │   │   ├── deviceSlice.js      # Redux device state
│   │   │   ├── invoiceSlice.js     # Redux invoice state
│   │   │   └── uiSlice.js          # Redux UI state
│   │   ├── services/
│   │   │   └── api.js              # API endpoints
│   │   ├── hooks/
│   │   │   ├── useAuth.js          # Auth hook
│   │   │   └── useToast.js         # Toast hook
│   │   ├── utils/
│   │   │   └── axiosInstance.js    # Axios config
│   │   ├── store.js                # Redux store
│   │   ├── main.jsx                # React entry point
│   │   ├── App.jsx                 # Main app with routing
│   │   └── index.css               # Global styles
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── .env
│   └── package.json
│
├── database.sql                     # Schema + seed data
├── DEPLOYMENT_RUNBOOK.md           # Production setup guide
└── README.md                        # This file
```

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js 18+ (https://nodejs.org/)
- MySQL 8.0+ locally or MySQL Workbench
- Git

### Backend Setup

```bash
cd server

# Install dependencies
npm install

# Create and configure .env
cp .env.example .env
# Edit .env with your local MySQL credentials

# Start development server (with auto-reload)
npm run dev

# Or start production server
npm start
```

**Backend runs on:** http://localhost:5000

### Database Setup

```bash
# Create database
mysql -u root -p
> CREATE DATABASE itsm_erp_db;
> EXIT;

# Initialize schema
mysql -u root -p itsm_erp_db < database.sql
```

### Frontend Setup

```bash
cd client

# Install dependencies
npm install

# Create .env
cp .env.example .env
# VITE_API_BASE_URL should be http://localhost:5000

# Start development server with hot reload
npm run dev
```

**Frontend runs on:** http://localhost:3000

### Access Application

1. Navigate to http://localhost:3000
2. Login with demo credentials:
   - **Admin:** admin@itsm.local / admin123
   - **Tech:** john.smith@itsm.local / tech123

---

## 📊 Database Schema

### Tables (7 Core + Audit)

1. **users** - Authentication & authorization
   - Roles: admin, technician, customer
   - Passwords hashed with bcrypt

2. **customers** - Customer master data
   - Name, email, phone, address

3. **devices** - Equipment inventory
   - Serial numbers, warranty dates, status
   - Warranty status: covered, expired, unknown

4. **tickets** - Service requests
   - Status: pending, in_progress, completed, cancelled
   - Priority: low, medium, high
   - Warranty validation at ticket creation

5. **invoices** - Billing management
   - Invoice number auto-generation
   - Payment status: unpaid, paid, cancelled
   - PDF generation capability

6. **invoice_items** - Line items with tax
   - Item-level tax rates
   - Tax amount calculated per item
   - Line totals auto-computed

7. **audit_logs** - Compliance trail
   - Tracks CREATE, UPDATE, DELETE operations
   - User, timestamp, old/new values
   - IP address logging

### Key Indexes

- users.email (UNIQUE)
- customers.email, phone, name
- devices.serial_number (UNIQUE), warranty_expiry, status, customer_id
- tickets.status, priority, created_at, customer_id, technician_id
- invoices.payment_status, created_at, ticket_id
- audit_logs.entity_type, action, user_id, created_at

---

## 🔐 Security Features

1. **Authentication:** JWT tokens with expiry (24 hours)
2. **Password Hashing:** bcrypt with 10 rounds
3. **Role-Based Access:** Admin, Technician, Customer
4. **SQL Injection Prevention:** Parameterized queries
5. **CORS Protection:** Configured origins only
6. **Helmet Middleware:** Security headers
7. **Audit Trail:** All changes logged with user/timestamp
8. **Error Sanitization:** No sensitive data in responses

---

## 🌐 API Endpoints

### Authentication (Public)
```
POST   /api/auth/register       # Register user
POST   /api/auth/login          # Login (returns JWT)
```

### Customers (Protected)
```
GET    /api/customers           # List (with search & pagination)
GET    /api/customers/:id       # Get with devices
POST   /api/customers           # Create (admin)
PUT    /api/customers/:id       # Update (admin)
DELETE /api/customers/:id       # Delete (admin)
```

### Devices (Protected)
```
GET    /api/devices             # List (with filtering)
GET    /api/devices/:id         # Get
POST   /api/devices             # Create (admin)
PUT    /api/devices/:id         # Update (admin)
DELETE /api/devices/:id         # Delete (admin)
```

### Tickets (Protected)
```
GET    /api/tickets             # List (multi-field filtering)
GET    /api/tickets/:id         # Get
POST   /api/tickets             # Create (technician+)
PUT    /api/tickets/:id/status  # Update status
PUT    /api/tickets/:id/assign  # Assign technician (admin)
PUT    /api/tickets/:id/notes   # Add technical notes
DELETE /api/tickets/:id         # Delete (admin)
```

### Invoices (Protected)
```
GET    /api/invoices            # List (with filtering)
GET    /api/invoices/:id        # Get with line items
POST   /api/invoices            # Create (admin)
PUT    /api/invoices/:id/payment-status # Update status (admin)
GET    /api/invoices/:id/pdf    # Download PDF
DELETE /api/invoices/:id        # Delete unpaid (admin)
```

### Audit Logs (Protected, Admin Only)
```
GET    /api/audit-logs          # List (with filtering)
GET    /api/audit-logs/:id      # Get
GET    /api/audit-logs/export/json # Export for compliance
```

---

## 📈 Feature Highlights

### Advanced Filtering & Pagination
- **Tickets:** Filter by status, priority, customer, technician, date range
- **Pagination:** Offset-based (limit/offset params)
- **Search:** Full-text search on customer name/email/phone

### Warranty Management
- Automatic validation at ticket creation
- Flags out-of-warranty devices
- Status indicators on tickets

### Tax Calculation
- Item-level tax rates per invoice line
- Automatic tax amount computation
- Total calculations with tax included

### PDF Invoicing
- Professional invoice format
- Company header, customer info, line items
- Tax breakdown per item
- Payment terms footer

### Email Notifications
- Ticket created notification
- Status change updates
- Invoice generation notification
- Transactional email service via Nodemailer

---

## 🚢 Production Deployment

### Free-Tier Deployment Stack

1. **Database:** Aiven MySQL (Hobby-Hobbyist - Free)
2. **Backend:** Render (Free tier with auto-sleep)
3. **Frontend:** Vercel (Free tier)

**See [DEPLOYMENT_RUNBOOK.md](./DEPLOYMENT_RUNBOOK.md) for complete setup**

Quick deployment:
```bash
# 1. Set up Aiven MySQL (free tier)
# 2. Push code to GitHub
# 3. Deploy backend to Render
# 4. Deploy frontend to Vercel
# 5. Configure env variables on both platforms
```

---

## 📝 Environment Variables

### Backend (.env)
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=itsm_erp_db
JWT_SECRET=your_secret_key_min_32_chars
JWT_EXPIRY=24h
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
EMAIL_FROM=noreply@itsm.local
```

### Frontend (.env)
```env
VITE_API_BASE_URL=http://localhost:5000
VITE_APP_NAME=ITSM ERP System
```

---

## 🧪 Testing

### Manual Testing Checklist

- [ ] Login with admin credentials
- [ ] Create a customer
- [ ] Create a device for that customer
- [ ] Create a ticket with warranty validation
- [ ] Assign ticket to technician
- [ ] Update ticket status through workflow
- [ ] Create invoice with multiple line items
- [ ] Verify tax calculation
- [ ] Download invoice PDF
- [ ] Check email notifications

### API Testing with cURL

```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@itsm.local","password":"admin123"}'

# List customers (use token from above)
curl http://localhost:5000/api/customers \
  -H "Authorization: Bearer YOUR_TOKEN"

# Create ticket
curl -X POST http://localhost:5000/api/tickets \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "customer_id": 1,
    "device_id": 1,
    "issue_description": "Server down",
    "priority": "high"
  }'
```

---

## 🐛 Troubleshooting

### Common Issues

**Backend won't connect to database**
- Verify MySQL is running: `sudo systemctl status mysql`
- Check credentials in .env
- Verify database exists: `mysql -u root -p -e "SHOW DATABASES;"`

**CORS errors in browser**
- Update CORS_ORIGIN in backend .env
- Restart backend: `npm run dev`

**Login fails**
- Verify seed data: `SELECT * FROM users;`
- Check password hash: `npm run bcrypt` (optional utility)

**Email not sending**
- Check email credentials in .env
- For Gmail: Use app-specific password (not account password)
- Enable "Less secure app access" if using Gmail

**Frontend blank page**
- Check browser console (F12) for errors
- Verify VITE_API_BASE_URL is correct
- Clear cache: Ctrl+Shift+Delete

---

## 📚 Documentation

- [API Documentation](./API.md) - Endpoint specifications
- [Database Schema](./database.sql) - SQL schema
- [Deployment Runbook](./DEPLOYMENT_RUNBOOK.md) - Production setup
- [Architecture Guide](./ARCHITECTURE.md) - System design

---

## 🤝 Contributing

1. Clone repository
2. Create feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit pull request

---

## 📄 License

MIT License - See LICENSE file for details

---

## 📞 Support

For issues, questions, or suggestions:
1. Check existing documentation
2. Review GitHub issues
3. Contact development team

---

**Version:** 1.0.0  
**Last Updated:** May 17, 2026  
**Status:** Production Ready  

