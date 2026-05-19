# ITSM ERP System - Production Deployment Runbook

**Current Date:** May 17, 2026  
**Stack:** Node.js + Express (Backend) | React 18 (Frontend) | MySQL (Database)  
**Deployment Target:** Render (Backend) + Vercel (Frontend) + Aiven (MySQL)

---

## Table of Contents
1. [Database Setup (Aiven MySQL)](#1-database-setup-aiven-mysql)
2. [Backend Deployment (Render)](#2-backend-deployment-render)
3. [Frontend Deployment (Vercel)](#3-frontend-deployment-vercel)
4. [Post-Deployment Verification](#4-post-deployment-verification)
5. [Troubleshooting & Support](#5-troubleshooting--support)

---

## 1. Database Setup (Aiven MySQL)

### Step 1.1: Create Aiven Account & MySQL Service

1. **Sign up for Aiven** at https://console.aiven.io/signup
2. **Create a new MySQL service:**
   - Click "Create Service" → Select "MySQL"
   - **Service name:** `itsm-erp-db`
   - **Cloud provider:** AWS (or your preference)
   - **Region:** Choose closest to your users (e.g., us-east-1)
   - **Service plan:** `Hobbyist (free tier)` - sufficient for MVP
   - Click "Create Service"

3. **Wait for service to initialize** (5-10 minutes)

### Step 1.2: Retrieve Connection Details

1. In Aiven console, select your MySQL service
2. Navigate to **"Connection Information"** tab
3. Copy the following:
   - **Host:** (e.g., `mysql-12345678.a.aivencloud.com`)
   - **Port:** (typically `3306`)
   - **Username:** `avnadmin` (default admin user)
   - **Password:** (shown in "Default password" or reset it)
   - **Database name:** `defaultdb` (or create a new one)

### Step 1.3: Initialize Database Schema

1. **Download and install MySQL Workbench** (free tool) or use command line

   **Option A: Using MySQL Workbench**
   - Open MySQL Workbench → "Database" → "New Connection"
   - **Connection Name:** ITSM-Aiven-Prod
   - **Hostname:** (paste Aiven host)
   - **Port:** 3306
   - **Username:** avnadmin
   - **Password:** (paste password)
   - Click "Test Connection" → "OK"
   - Right-click connection → "Edit Connection" → Check "Store in Vault" → OK
   - Double-click to connect
   - File → "Open SQL Script" → Select `database.sql` from your project
   - Execute (Ctrl+Shift+Enter)

   **Option B: Using Command Line (macOS/Linux)**
   ```bash
   mysql -h mysql-12345678.a.aivencloud.com \
         -u avnadmin \
         -p \
         defaultdb < database.sql
   ```
   (Paste password when prompted)

   **Option C: Using MySQL Command Line (Windows)**
   ```cmd
   mysql -h mysql-12345678.a.aivencloud.com -u avnadmin -p defaultdb < database.sql
   ```

2. **Verify schema was created:**
   ```sql
   SHOW TABLES;
   -- Should display: users, customers, devices, tickets, invoices, invoice_items, audit_logs
   ```

3. **Verify seed data:**
   ```sql
   SELECT * FROM users;
   -- Should show admin@itsm.local and john.smith@itsm.local
   ```

### Step 1.4: Create Additional Database Users (Recommended)

For security, create separate users for app and backup:

```sql
-- Application user (read/write)
CREATE USER 'itsm_app'@'%' IDENTIFIED BY 'your_secure_password_12345';
GRANT ALL PRIVILEGES ON defaultdb.* TO 'itsm_app'@'%';
FLUSH PRIVILEGES;

-- Backup user (read-only)
CREATE USER 'itsm_backup'@'%' IDENTIFIED BY 'your_backup_password_67890';
GRANT SELECT, LOCK TABLES ON defaultdb.* TO 'itsm_backup'@'%';
FLUSH PRIVILEGES;
```

---

## 2. Backend Deployment (Render)

### Step 2.1: Prepare Backend for Deployment

1. **Update backend `.env` file with production values:**

   ```env
   # Database (from Aiven)
   DB_HOST=mysql-12345678.a.aivencloud.com
   DB_PORT=3306
   DB_USER=itsm_app
   DB_PASSWORD=your_secure_password_12345
   DB_NAME=defaultdb
   DB_POOL_LIMIT=5

   # JWT
   JWT_SECRET=generate_a_long_random_string_here_min_32_chars_CHANGETOPROD1234567890
   JWT_EXPIRY=24h

   # Server
   PORT=5000
   NODE_ENV=production
   CORS_ORIGIN=https://your-frontend-domain.vercel.app

   # Email (use Gmail or similar)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your-notification-email@gmail.com
   EMAIL_PASSWORD=your_app_specific_password
   EMAIL_FROM=noreply@itsm-erp.com

   APP_NAME=ITSM ERP System
   APP_URL=https://your-backend-domain.onrender.com
   ```

   **Generate JWT_SECRET:**
   ```bash
   # Linux/macOS
   openssl rand -base64 32

   # Or use Node.js
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

2. **Verify package.json has start script:**
   ```json
   "scripts": {
     "start": "node index.js",
     "dev": "nodemon index.js"
   }
   ```

3. **Create `.gitignore` in server directory:**
   ```
   node_modules/
   .env
   .DS_Store
   *.log
   ```

4. **Push code to GitHub:**
   ```bash
   cd server
   git init
   git add .
   git commit -m "Initial backend commit"
   git branch -M main
   git remote add origin https://github.com/your-username/itsm-erp.git
   git push -u origin main
   ```

### Step 2.2: Deploy to Render

1. **Sign up for Render** at https://render.com (free tier available)

2. **Connect GitHub account:**
   - Dashboard → "Settings" → "Connected Services"
   - Click "Connect GitHub"
   - Authorize and select repository

3. **Create Web Service:**
   - Dashboard → "New Web Service"
   - **Repository:** Select `itsm-erp`
   - **Name:** `itsm-erp-backend`
   - **Root Directory:** `server`
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `node index.js`
   - **Plan:** Free (or Starter for better uptime)

4. **Add Environment Variables:**
   - In Render dashboard, go to Web Service → "Environment"
   - Add all variables from `.env`:
     - `DB_HOST`
     - `DB_PORT`
     - `DB_USER`
     - `DB_PASSWORD`
     - `DB_NAME`
     - `JWT_SECRET`
     - `NODE_ENV=production`
     - `CORS_ORIGIN`
     - `EMAIL_*` (email config)
     - etc.

5. **Deploy:**
   - Click "Create Web Service"
   - Render will automatically build and deploy
   - **Wait ~3-5 minutes for build completion**
   - Once deployed, you'll see URL like: `https://itsm-erp-backend.onrender.com`

### Step 2.3: Configure CORS & Database Connection

1. **Note your backend URL:** (e.g., `https://itsm-erp-backend.onrender.com`)

2. **Test backend health:**
   ```bash
   curl https://itsm-erp-backend.onrender.com/api/health
   # Should return: {"success":true,"message":"Server is running",...}
   ```

3. **Update CORS_ORIGIN environment variable in Render:**
   - Set to your frontend URL (will do in next section after frontend deployment)

---

## 3. Frontend Deployment (Vercel)

### Step 3.1: Prepare Frontend for Deployment

1. **Update client `.env.production`:**

   ```env
   VITE_API_BASE_URL=https://itsm-erp-backend.onrender.com
   VITE_APP_NAME=ITSM ERP System
   ```

2. **Update `vite.config.js` for production:**
   - Already configured in the template

3. **Verify `package.json` build script:**
   ```json
   "scripts": {
     "dev": "vite",
     "build": "vite build",
     "preview": "vite preview"
   }
   ```

4. **Create `.gitignore` in client directory:**
   ```
   node_modules/
   dist/
   .env.local
   .DS_Store
   *.log
   ```

5. **Push code to GitHub:**
   ```bash
   cd client
   git add .
   git commit -m "Initial frontend commit"
   git push
   ```

### Step 3.2: Deploy to Vercel

1. **Sign up for Vercel** at https://vercel.com (free tier available)

2. **Import GitHub Project:**
   - Dashboard → "Import Project"
   - **From Git Repository** → Select your repo
   - **Framework Preset:** Vite
   - **Root Directory:** `client`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`

3. **Add Environment Variables:**
   - Set `VITE_API_BASE_URL=https://itsm-erp-backend.onrender.com`

4. **Deploy:**
   - Click "Deploy"
   - **Wait ~2-3 minutes for build**
   - Once complete, you'll get a URL like: `https://itsm-erp.vercel.app`

### Step 3.3: Update Backend CORS

1. **Go back to Render backend service**
2. **Update environment variable:**
   - `CORS_ORIGIN=https://itsm-erp.vercel.app`
3. **Redeploy** (automatic after env change)

---

## 4. Post-Deployment Verification

### Step 4.1: Test Database Connection

1. **Connect to Aiven MySQL from production:**
   ```bash
   mysql -h mysql-12345678.a.aivencloud.com \
         -u itsm_app \
         -p \
         defaultdb
   
   SELECT COUNT(*) FROM users;  -- Should return 2
   SELECT COUNT(*) FROM customers;  -- Should return 1
   ```

### Step 4.2: Test Backend API

1. **Test health endpoint:**
   ```bash
   curl https://itsm-erp-backend.onrender.com/api/health
   ```

2. **Test login:**
   ```bash
   curl -X POST https://itsm-erp-backend.onrender.com/api/auth/login \
        -H "Content-Type: application/json" \
        -d '{"email":"admin@itsm.local","password":"admin123"}'
   
   # Should return: {"success":true,"token":"eyJ...","user":{...}}
   ```

3. **Test protected route (use token from login above):**
   ```bash
   curl https://itsm-erp-backend.onrender.com/api/customers \
        -H "Authorization: Bearer YOUR_TOKEN_HERE"
   
   # Should return list of customers
   ```

### Step 4.3: Test Frontend Application

1. **Visit frontend URL:** https://itsm-erp.vercel.app
2. **Try login:**
   - Email: `admin@itsm.local`
   - Password: `admin123`
   - Should redirect to `/admin/dashboard`
3. **Verify dashboard loads:**
   - Metrics cards should show data
   - Recent tickets table should populate
4. **Test navigation:**
   - Click "Customers" → should load customer list
   - Click "Devices" → should load devices
   - Click "Tickets" → should load tickets
   - Click "Invoices" → should load invoices

### Step 4.4: Test Email Notifications

1. **Create a ticket from admin dashboard**
2. **Check email inbox** for ticket created notification
3. **Update ticket status** to "In Progress"
4. **Verify status change email** was sent

### Step 4.5: Test PDF Generation

1. **Create an invoice:**
   - Go to Invoices page
   - Click "New Invoice"
   - Select a ticket, add line items
   - Click "Create Invoice"
2. **Download PDF:**
   - Find invoice in list
   - Click download icon
   - Verify PDF opens correctly

---

## 5. Troubleshooting & Support

### Common Issues

#### **Backend won't start**
- **Check logs:** In Render dashboard, go to "Logs" tab
- **Common cause:** Database connection failed
  - Verify `DB_HOST`, `DB_USER`, `DB_PASSWORD` in environment variables
  - Verify database user has permissions: `GRANT ALL ON defaultdb.* TO 'itsm_app'@'%';`
  - Test MySQL connection manually from your machine

#### **Frontend shows blank page**
- **Check browser console:** F12 → Console tab for errors
- **Check API connection:** 
  - Verify `VITE_API_BASE_URL` is correct in Vercel env vars
  - Try accessing API endpoint directly from browser
- **Clear cache & reload:** Ctrl+Shift+R (hard refresh)

#### **CORS errors in browser console**
- **Update CORS_ORIGIN** in Render environment variables
- **Redeploy** backend after changing CORS_ORIGIN
- **Common mistake:** Trailing slash in URL (should be without)

#### **Email not sending**
- **Verify email credentials** in environment variables
- **For Gmail:** Use app-specific password (not account password)
  - Enable 2FA on Gmail account
  - Generate app password: https://myaccount.google.com/apppasswords
- **Check spam folder** for emails
- **Test email manually:**
  ```bash
  curl -X POST https://itsm-erp-backend.onrender.com/api/test-email \
       -H "Authorization: Bearer YOUR_TOKEN"
  ```

#### **Invoice PDF download fails**
- **Check pdfkit installation:** `npm list pdfkit` in server directory
- **Verify invoice exists** with line items
- **Check server logs** for errors

### Performance Optimization Tips

1. **Database indexing:** Already configured in `database.sql`
2. **Connection pooling:** Already configured (max 5 connections in production)
3. **Frontend caching:** Vercel automatically caches static assets
4. **API response caching:** Consider Redis for frequently accessed data (future enhancement)

### Backup Strategy

**Automated backups with Aiven:**
1. In Aiven console → Your MySQL service → "Backups"
2. **Automatic backups** are enabled by default (7-day retention)
3. **Manual backup:**
   ```bash
   mysqldump -h mysql-12345678.a.aivencloud.com \
             -u itsm_backup \
             -p \
             defaultdb > backup_$(date +%Y%m%d_%H%M%S).sql
   ```

### Monitoring & Alerts

**Render:**
- Set up email alerts for deploy failures
- Monitor uptime in dashboard

**Vercel:**
- Monitor deployment status
- Check analytics for frontend performance

**Aiven:**
- Monitor database disk usage
- Set alerts for high CPU usage

---

## Deployment Checklist

- [ ] Aiven MySQL service created and schema initialized
- [ ] Backend environment variables configured
- [ ] Backend deployed to Render and health check passes
- [ ] Frontend environment variables configured
- [ ] Frontend deployed to Vercel
- [ ] CORS updated on backend to match frontend URL
- [ ] Login functionality tested
- [ ] Dashboard metrics display correctly
- [ ] CRUD operations (Customers, Devices, Tickets, Invoices) work
- [ ] PDF generation works
- [ ] Email notifications sent successfully
- [ ] Mobile responsiveness verified
- [ ] Performance acceptable (< 3s page load time)

---

## Support & Escalation

- **Render Support:** https://render.com/support
- **Vercel Support:** https://vercel.com/support
- **Aiven Support:** https://aiven.io/support
- **Backend logs:** Render Dashboard → Service → Logs
- **Frontend errors:** Browser DevTools → Console tab

---

**Deployment Date:** ________________  
**Deployed By:** ________________  
**Notes:** ________________________________________________________________

