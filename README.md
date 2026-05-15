# Dropboard Admin

This project contains the admin panel code, separated from the main Dropboard website. All admin-related routes, utilities, and API endpoints have been moved here.

## Structure
- `app/admin/` — All admin panel pages and logic
- `lib/` — Admin-specific utilities (auth, rate-limit, sanitize, etc.)
- `app/api/admin-login/` — Admin authentication API
- `app/components/` — Admin-only components

## Setup
1. Copy your environment variables from the main project (e.g., Supabase keys).
2. Install dependencies: `npm install`
3. Run the admin panel: `npm run dev`

## Notes
- The main Dropboard website no longer contains any admin panel code.
- Update your deployment scripts to deploy this project separately from the main site.
