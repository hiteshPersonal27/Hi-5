# Hi-5 Solutions - Laptop Storefront & Repair Management

[![React](https://img.shields.io/badge/React-18-blue)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-5-purple)](https://vitejs.dev)
[![Supabase](https://img.shields.io/badge/Supabase-Backend-green)](https://supabase.com)
[![License](https://img.shields.io/badge/License-MIT-yellow)](#license)

A modern, production-ready e-commerce application for managing a laptop storefront with integrated inventory management, admin dashboard, and real-time updates. Built with React, Vite, and Supabase for optimal performance and scalability.

---

## Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Environment Setup](#-environment-setup)
- [Project Structure](#-project-structure)
- [Development](#-development)
- [Database Schema](#-database-schema)
- [Authentication & Authorization](#-authentication--authorization)
- [Deployment](#-deployment)
- [Production Considerations](#-production-considerations)
- [API & Configuration](#-api--configuration)
- [Security](#-security)
- [Contributing](#-contributing)
- [Troubleshooting](#-troubleshooting)
- [Support](#-support)
- [License](#-license)

---

## Features

### Public Features
- **Responsive Storefront** - Mobile-optimized product catalog and services listing
- **Product Listings** - Browse available laptops with detailed specifications
- **Service Pages** - Information about repair and maintenance services
- **Contact Integration** - Direct WhatsApp integration for customer inquiries
- **Service Cards** - Categorized repair and support services

### Admin Features
- **Protected Dashboard** - Role-based access control for administrators
- **Inventory Management** - Full CRUD operations for laptop listings
- **Image Management** - Upload and manage product images (JPG/PNG/WebP, max 5MB)
- **Real-time Updates** - Instant synchronization across users via Supabase Realtime
- **User Authentication** - Secure admin login with session management

### Technical Features
- **Real-time Database Sync** - Supabase PostgreSQL with Row-Level Security
- **Cloud Storage** - Integrated image hosting via Supabase Storage
- **SPA Routing** - Client-side routing with fallback for SPA deployments
- **Development Fallback** - Local sample data for offline development (dev mode only)
- **Production-Grade Security** - Environment-based configuration, RLS policies, and role-based access

---

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Frontend Framework** | React | 18.2.0+ |
| **Build Tool** | Vite | 5.0.0+ |
| **Routing** | React Router DOM | 7.16.0+ |
| **Backend/Database** | Supabase (PostgreSQL) | Latest |
| **Authentication** | Supabase Auth | Built-in |
| **File Storage** | Supabase Storage | Built-in |
| **Deployment** | Vercel | - |
| **Runtime** | Node.js | 18.0.0+ |
| **Package Manager** | npm | 9.0.0+ |

---

## Prerequisites

Before you begin, ensure you have the following installed and configured:

### System Requirements
- **Node.js**: Version 18.0.0 or higher
- **npm**: Version 9.0.0 or higher
- **Git**: For version control

### External Services
1. **Supabase Account**
   - Create a free account at [supabase.com](https://supabase.com)
   - Create a new project
   - Note your Project URL and Anon Key

2. **Vercel Account** (for production deployment)
   - Sign up at [vercel.com](https://vercel.com)
   - Connect your GitHub repository

3. **GitHub Account** (for repository management)
   - Required for Vercel integration

### Verify Prerequisites
```bash
node --version    # Should be v18.0.0 or higher
npm --version     # Should be v9.0.0 or higher
git --version     # Should be installed
```

---

## Installation

### Step 1: Clone the Repository
```bash
git clone https://github.com/yourusername/hi-5-solutions.git
cd hi-5-solutions
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Create Environment Configuration
Create a `.env` file in the project root directory:

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-publishable-key
```

**Finding Your Credentials:**
1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Navigate to **Settings → API**
4. Copy the **Project URL** and **Anon (public) Key**

### Step 4: Start Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:5173/`

---

## Environment Setup

### Development Environment Variables
```env
# Required for Supabase connection
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJxxxxxxx...
```

### Environment Variable Guidelines
- **DO** prefix Vite environment variables with `VITE_`
- **DO** add `.env` to `.gitignore` (already configured)
- **DO** commit `.env.example` with placeholder values for documentation
- **DON'T** commit actual `.env` files with real credentials
- **DON'T** expose sensitive keys in version control

### Verifying Configuration
```bash
# Test Supabase connection (within app context)
npm run dev
# Check browser console for connection status
```

---

## Project Structure

```
hi-5-solutions/
├── public/                    # Static assets
├── src/
│   ├── components/
│   │   ├── Contact.jsx       # Contact section component
│   │   ├── Hero.jsx          # Hero/banner section
│   │   ├── LaptopCard.jsx    # Individual laptop product card
│   │   ├── Laptops.jsx       # Laptop listing page
│   │   ├── Services.jsx      # Services section
│   │   ├── WhatsAppButton.jsx # WhatsApp contact widget
│   │   └── admin/
│   │       ├── AdminDashboard.jsx   # Admin control panel
│   │       ├── AdminLogin.jsx       # Admin login page
│   │       └── ProtectedRoute.jsx   # Route protection HOC
│   ├── data/
│   │   └── laptops.js        # Sample/fallback laptop data
│   ├── utils/
│   │   ├── supabaseClient.js # Supabase client initialization
│   │   └── whatsapp.js       # WhatsApp integration utilities
│   ├── App.jsx               # Main app component with routing
│   ├── App.css               # Global styles
│   ├── config.js             # Shop configuration
│   └── main.jsx              # React entry point
├── docs/
│   ├── implementation-plan.md           # Project roadmap
│   ├── requirements-localhost.txt       # Setup requirements
│   └── supabase-production-hardening.sql # Security SQL
├── .env                      # Environment variables (gitignored)
├── .env.example              # Environment template
├── .gitignore                # Git ignore rules
├── index.html                # HTML entry point
├── package.json              # Project dependencies
├── vite.config.js            # Vite configuration
├── vercel.json               # Vercel deployment config
└── README.md                 # This file
```

---

## Development

### Available Commands

```bash
# Start development server with hot reload
npm run dev

# Build for production
npm run build

# Preview production build locally
npm run preview
```

### Development Features
- **Hot Module Replacement (HMR)** - Instant page updates during development
- **Source Maps** - Easy debugging with full source code access
- **Fallback Data** - Local sample laptops data when Supabase is unavailable (dev only)
- **Fast Build** - Vite's optimized build process

### Code Organization Best Practices
- Components are feature-based (organized by functionality)
- Utility functions are centralized in `/src/utils/`
- Configuration is centralized in `config.js` for easy customization
- Static data samples are in `/src/data/` for reference

---

## Database Schema

### Laptops Table
```sql
CREATE TABLE public.laptops (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  name TEXT NOT NULL,
  brand TEXT,
  model TEXT,
  price DECIMAL(10, 2),
  processor TEXT,
  ram_gb INT,
  storage_gb INT,
  display_size DECIMAL(3, 1),
  condition TEXT,
  image_url TEXT,
  description TEXT,
  in_stock BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Row-Level Security (RLS) Policies
- **Read**: Public read access for all authenticated users
- **Create/Update/Delete**: Admin role only (`app_metadata.role = 'admin'`)
- **Storage Policies**: Admin-only upload/update/delete for `laptop-images` bucket

### Storage Bucket
- **Bucket Name**: `laptop-images`
- **Path Format**: `/[laptop-id]/[image-name]`
- **Allowed Types**: JPG, PNG, WebP
- **Max File Size**: 5 MB
- **Access**: Admin-only write; public read

---

## Authentication & Authorization

### Admin Authentication Flow
1. User navigates to `/admin/login`
2. Enters email and password
3. Supabase authenticates against user credentials
4. System verifies `app_metadata.role = 'admin'`
5. Session token stored in local storage
6. Dashboard accessible via `ProtectedRoute` component

### Role-Based Access Control (RBAC)
- **Admin Role**: Full access to dashboard and inventory management
- **User Role**: Read-only access to public content
- **Guest**: Anonymous public content only

### Setting Up Admin User
```sql
-- In Supabase, add admin metadata to user
UPDATE auth.users 
SET app_metadata = jsonb_set(app_metadata, '{role}', '"admin"')
WHERE email = 'admin@example.com';
```

### Session Management
- Sessions persist via Supabase session token
- Auto-logout on token expiration
- Manual logout via admin dashboard

---

## Deployment

### Deploy to Vercel (Recommended)

#### Option 1: Using Vercel Dashboard
1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "Add New..." → "Project"
4. Select your GitHub repository
5. Vercel will auto-detect Vite configuration
6. Add environment variables in Project Settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
7. Click "Deploy"

#### Option 2: Using Vercel CLI
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Deploy to production
vercel --prod
```

### Pre-Deployment Checklist
- [ ] Environment variables configured in Vercel
- [ ] Supabase RLS policies are active
- [ ] Admin user created in Supabase
- [ ] Database migrations applied
- [ ] Build command: `npm run build`
- [ ] Output directory: `dist`

### Deployment Configuration (vercel.json)
The project includes `vercel.json` with SPA routing rewrites:
```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

---

## Production Considerations

### Environment-Based Behavior

#### Development Mode
- Fallback to local sample data if Supabase is unavailable
- Full console logging for debugging
- Source maps enabled for easier debugging

#### Production/Preview Mode
- **No fallback data** - Users see unavailable message if database is down
- **RLS policies enforced** - All database access validated server-side
- **Strict error handling** - Safe error messages without sensitive details

### Data Caching Strategy
- Product listings cache dynamically based on Supabase Realtime updates
- Images served through Supabase CDN for optimal performance
- Consider implementing browser cache headers for static assets

### Performance Optimization
- Vite automatically optimizes and minifies builds
- Lazy load components where applicable
- Image optimization: Use appropriate formats and sizes
- Monitor bundle size with `npm run build` output

---

## API & Configuration

### Shop Configuration (config.js)
All shop details are centralized and easily customizable:

```javascript
const config = {
  whatsappNumber: "919876543210",        // WhatsApp business number
  shopName: "Hi-5 Solutions",            // Store name
  tagline: "Your Trusted Partner...",    // Shop tagline
  phoneNumber: "+91 90031 96001",        // Contact phone
  email: "hi5solutions21@gmail.com",     // Contact email
  address: "6/1, Radial house, ...",     // Physical address
};
```

**To customize the shop:**
1. Open `src/config.js`
2. Update relevant fields
3. Changes reflect throughout the app

### Supabase Client (supabaseClient.js)
- Centralized Supabase initialization
- Configured with environment variables
- Handles authentication and database queries
- Used across all components

### WhatsApp Integration (whatsapp.js)
- Generates WhatsApp chat links
- Phone number from config
- Direct messaging capability

---

## Security

### Security Best Practices Implemented

1. **Environment Variables**
   - Sensitive keys stored in `.env`
   - `.env` excluded from version control
   - Vite's environment variable prefixing for client-side safety

2. **Database Security**
   - Row-Level Security (RLS) enabled on all tables
   - Admin role validation for write operations
   - Public read-only access for product listings

3. **Authentication**
   - Supabase Auth handles password hashing
   - Session tokens managed securely
   - Protected admin routes with `ProtectedRoute` component

4. **File Upload**
   - File type validation (JPG, PNG, WebP only)
   - File size limits (5 MB maximum)
   - Admin-only access to upload functionality

5. **CORS & Storage**
   - Supabase handles CORS automatically
   - Storage bucket policies enforce access rules

### SQL Hardening
- See [supabase-production-hardening.sql](docs/supabase-production-hardening.sql) for advanced security configurations

### Recommendations
- Regularly update dependencies: npm update
- Enable Supabase activity logging in production
- Monitor authentication attempts
- Keep `.env` credentials rotated regularly
- Use strong admin passwords

---

## Contributing

We welcome contributions! Please follow these guidelines:

### Getting Started
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Make your changes
4. Test thoroughly in development mode
5. Commit with clear messages: `git commit -m "Add feature description"`
6. Push to your fork: `git push origin feature/your-feature`
7. Create a Pull Request with detailed description

### Code Standards
- Write clean, readable code
- Follow existing code style and structure
- Add comments for complex logic
- Test all changes locally before submitting
- Update documentation if needed

### Issue Reporting
- Use GitHub Issues for bug reports
- Include steps to reproduce
- Specify your environment (Node version, OS, etc.)
- Attach error logs or screenshots if relevant

---

## Troubleshooting

### Common Issues

#### Issue: "Module not found" error
```bash
# Solution: Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

#### Issue: Cannot connect to Supabase
- Verify environment variables in `.env`
- Check Supabase project URL and key are correct
- Ensure Supabase project is active
- Check network connectivity

#### Issue: Admin login not working
```sql
-- Verify admin user exists
SELECT email, app_metadata FROM auth.users WHERE email = 'admin@email.com';

-- Update user to have admin role
UPDATE auth.users 
SET app_metadata = jsonb_set(app_metadata, '{role}', '"admin"')
WHERE email = 'admin@example.com';
```

#### Issue: Images not uploading
- Check file size (max 5 MB)
- Verify file format (JPG, PNG, WebP only)
- Ensure Supabase Storage bucket exists and is named `laptop-images`
- Check Storage RLS policies are configured correctly

#### Issue: Build fails on Vercel
- Verify all environment variables are set in Vercel dashboard
- Check `package.json` scripts section
- Ensure Node.js version is 18+
- Review build logs in Vercel dashboard

### Getting Help
- Check [Supabase Documentation](https://supabase.com/docs)
- Review [Vite Documentation](https://vitejs.dev)
- Check [React Documentation](https://react.dev)
- Open an Issue on GitHub

---

## Support

For support, please reach out through:

- **Email**: hi5solutions21@gmail.com
- **Phone**: +91 90031 96001
- **WhatsApp**: [Chat with us](https://wa.me/919003196001)
- **GitHub Issues**: Report bugs and request features

---

## License

This project is licensed under the MIT License - see the LICENSE file for details.

### MIT License Summary
- Free to use, modify, and distribute
- Can be used commercially
- No warranty provided
- Original author not liable

---

## Additional Resources

- [React Documentation](https://react.dev)
- [Vite Guide](https://vitejs.dev)
- [Supabase Documentation](https://supabase.com/docs)
- [React Router Documentation](https://reactrouter.com)
- [Vercel Deployment Guide](https://vercel.com/docs)

---

## Roadmap

See [implementation-plan.md](docs/implementation-plan.md) for planned features and improvements.

---

**Last Updated**: June 2026  
**Version**: 1.0.0

Use the SQL script at [docs/supabase-production-hardening.sql](docs/supabase-production-hardening.sql) for:
- `public.laptops` table creation (if missing)
- grants and RLS policies using `app_metadata.role = admin`
- storage policies for `laptop-images` bucket (admin-only writes)
- admin role migration from user metadata to app metadata

Additional dashboard settings:
- Disable public sign-up (Auth settings)
- Keep `laptop-images` bucket public for storefront image delivery
- Set bucket limits:
  - max size: `5 MB`
  - MIME types: `image/jpeg,image/png,image/webp`
- Ensure Realtime is enabled for `public.laptops`

## Deploying to Vercel

1. Import repo `hiteshPersonal27/Hi-5` in Vercel.
2. Use framework preset: `Vite`.
3. Build settings:
   - Build command: `npm run build`
   - Output directory: `dist`
4. Set production environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Keep Supabase credentials out of preview deployments if you want preview branches to be read-only/no-backend.

Routing is handled by [vercel.json](vercel.json), so direct refreshes on nested routes work.

## Verification Checklist

1. Run:
```bash
npm run build
```
2. Verify routes:
   - `/`
   - `/laptops`
   - `/admin/login`
3. Verify `/admin/dashboard` redirects to login when unauthenticated.
4. Verify admin login, add/edit/delete laptop, and image upload.
5. Verify storefront reflects latest changes.

## Project Structure

```text
src/
  components/
    Hero.jsx
    Services.jsx
    Laptops.jsx
    LaptopCard.jsx
    Contact.jsx
    WhatsAppButton.jsx
    admin/
      AdminLogin.jsx
      AdminDashboard.jsx
      ProtectedRoute.jsx
  data/
    laptops.js
  utils/
    supabaseClient.js
    whatsapp.js
  App.jsx
  App.css
  config.js
  main.jsx
docs/
  implementation-plan.md
  requirements-localhost.txt
  supabase-production-hardening.sql
public/
  favicon.svg
vercel.json
```

Note: `requirements.txt` is intentionally not kept at repository root to avoid Vercel detecting this as a Python project.

## Scripts

- `npm run dev` - start local development server
- `npm run build` - create production build
- `npm run preview` - preview production build locally

## License

MIT
