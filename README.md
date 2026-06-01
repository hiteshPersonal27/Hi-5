# Hi-5 Solutions Web App

Production-ready React + Supabase application for a laptop storefront with role-guarded inventory management.

## Overview

This project provides:
- Public storefront pages for services, contact, and laptop listings.
- Admin login and dashboard for laptop CRUD operations.
- Supabase-backed inventory, auth, realtime updates, and image storage.
- Vercel deployment configuration for SPA routing and production hosting.

## Tech Stack

- React 18
- Vite 5
- React Router DOM
- Supabase (Postgres, Auth, Storage, Realtime)
- Vercel

## Local Setup

Prerequisites are listed in [docs/requirements-localhost.txt](docs/requirements-localhost.txt).

1. Install dependencies:
```bash
npm install
```
2. Create a `.env` file in the project root:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-publishable-key
```
3. Start dev server:
```bash
npm run dev
```
4. Open:
`http://localhost:5173/`

## Production Behavior

- Admin entry is intentionally hidden from the public navbar; direct route remains `/admin/login`.
- Role authorization is validated using `session.user.app_metadata.role` only.
- In development only, laptops can fall back to local sample data when Supabase is unavailable.
- In production/preview, fallback sample inventory is disabled; users see a safe unavailable notice.
- Admin image uploads accept JPG/PNG/WebP and enforce a 5 MB size cap.

## Supabase Configuration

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
