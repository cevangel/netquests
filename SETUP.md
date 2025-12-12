# Setup Guide - Authentication

## Environment Variables

Create a `.env.local` file in the root directory:

```bash
# NextAuth.js Configuration
# Generate a secret: openssl rand -base64 32
# Or use any random string (minimum 32 characters recommended)
AUTH_SECRET=your-random-secret-key-here-minimum-32-chars

# For production, also set:
# NEXTAUTH_URL=https://yourdomain.com
```

### Generating AUTH_SECRET

**Linux/Mac:**
```bash
openssl rand -base64 32
```

**Windows (PowerShell):**
```powershell
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | % {[char]$_})
```

**Or use an online generator:**
- https://generate-secret.vercel.app/32

## First Run

1. Install dependencies: `pnpm install`
2. Create `.env.local` with `AUTH_SECRET`
3. Run: `pnpm dev`
4. Navigate to http://localhost:3000
5. You'll be redirected to `/login`
6. Enter any email and password (min 6 chars) to create your account
7. You'll be automatically logged in and redirected to `/dashboard`

## User Management

**Current Implementation (Demo):**
- Users are stored in-memory (lost on server restart)
- Auto-registration on first login
- Passwords hashed with bcryptjs

**For Production:**
- Replace in-memory store with database (PostgreSQL, MongoDB, etc.)
- Add proper signup flow
- Add email verification
- Add password reset


