# Netlify Deployment Guide for NetQuests

## ⚠️ Important Considerations

### Authentication Limitation

**Your current authentication uses in-memory storage**, which means:
- ❌ User accounts will be **lost on every server restart**
- ❌ Each Netlify serverless function instance has its own memory
- ❌ Users will need to re-register frequently

**This is fine for:**
- Personal/demo use
- Testing
- Learning projects

**Not suitable for:**
- Production with real users
- Apps that need persistent user accounts

### localStorage (Works Fine!)

✅ **localStorage works perfectly on Netlify** - it's client-side storage in the browser, so it persists across sessions for each user.

---

## Step-by-Step Deployment

### Step 1: Prepare Your Code

#### 1.1 Create `netlify.toml` (Already Created)

The `netlify.toml` file has been created in your project root. It configures:
- Build command
- Next.js plugin
- Redirects

#### 1.2 Update `package.json` Build Script (Optional)

Your current build script is fine, but you can verify:

```json
{
  "scripts": {
    "build": "next build",
    "dev": "next dev",
    "start": "next start"
  }
}
```

#### 1.3 Install Netlify CLI (Optional - for local testing)

```bash
npm install -g netlify-cli
```

---

### Step 2: Push to GitHub

Netlify works best with GitHub integration:

1. **Create a GitHub repository** (if you haven't):
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/yourusername/netquests.git
   git push -u origin main
   ```

2. **Make sure `.env.local` is in `.gitignore`**:
   ```
   .env.local
   .env*.local
   ```

---

### Step 3: Deploy to Netlify

#### Option A: Deploy via Netlify Dashboard (Recommended)

1. **Go to [netlify.com](https://netlify.com)** and sign up/login

2. **Click "Add new site" → "Import an existing project"**

3. **Connect to GitHub**:
   - Authorize Netlify to access your GitHub
   - Select your `netquests` repository

4. **Configure build settings**:
   - **Build command**: `npm run build` (or `pnpm build` if using pnpm)
   - **Publish directory**: `.next` (Netlify plugin handles this automatically)
   - **Base directory**: (leave empty unless your Next.js app is in a subfolder)

5. **Set Environment Variables**:
   - Click "Show advanced" → "New variable"
   - **Key**: `AUTH_SECRET`
   - **Value**: Generate a random secret:
     ```bash
     # Run this locally to generate a secret:
     node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
     ```
   - Copy the output and paste as the value
   - Click "Deploy site"

#### Option B: Deploy via Netlify CLI

1. **Login to Netlify**:
   ```bash
   netlify login
   ```

2. **Initialize site**:
   ```bash
   netlify init
   ```
   - Follow prompts to connect to Git or create new site

3. **Set environment variable**:
   ```bash
   netlify env:set AUTH_SECRET "your-generated-secret-here"
   ```

4. **Deploy**:
   ```bash
   netlify deploy --prod
   ```

---

### Step 4: Verify Deployment

1. **Check build logs** in Netlify dashboard
   - Look for any errors
   - Build should complete successfully

2. **Visit your site**:
   - Netlify provides a URL like `https://your-site-name.netlify.app`
   - Try logging in with any email/password

3. **Test functionality**:
   - ✅ Login should work (creates account in memory)
   - ✅ localStorage should persist your data
   - ✅ All pages should load
   - ⚠️ If you refresh or server restarts, you'll need to login again

---

## Environment Variables Setup

### Required Variables

| Variable | Description | How to Generate |
|----------|-------------|-----------------|
| `AUTH_SECRET` | Secret key for NextAuth.js JWT signing | `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` |

### Setting in Netlify Dashboard

1. Go to **Site settings** → **Environment variables**
2. Click **Add variable**
3. Add `AUTH_SECRET` with your generated value
4. **Redeploy** for changes to take effect

---

## How It Works on Netlify

### Serverless Functions

Netlify runs Next.js as serverless functions:
- Each API route becomes a serverless function
- `/api/auth/[...nextauth]` runs as a function
- Functions can restart, losing in-memory data

### Client-Side Storage

✅ **localStorage works perfectly**:
- Stored in user's browser
- Persists across sessions
- Each user has their own data
- Not affected by server restarts

### Authentication Flow

1. User logs in → NextAuth creates session (JWT token)
2. Session stored in HTTP-only cookie
3. Middleware checks session on each request
4. ✅ **This works on Netlify!**

⚠️ **User accounts reset** when:
- Serverless function restarts
- New deployment happens
- Function times out

---

## Troubleshooting

### Build Fails

**Error: "Module not found"**
- Make sure all dependencies are in `package.json`
- Run `npm install` locally to verify

**Error: "AUTH_SECRET is missing"**
- Set `AUTH_SECRET` in Netlify environment variables
- Redeploy after setting

### Login Doesn't Work

**Users keep getting logged out:**
- This is expected with in-memory auth
- Consider implementing database auth (see "Future Improvements")

**Redirect loops:**
- Check middleware configuration
- Verify `AUTH_SECRET` is set correctly

### localStorage Not Working

**Data disappears:**
- Check browser console for errors
- Verify you're not in incognito mode
- Check if browser allows localStorage

---

## Future Improvements for Production

### 1. Add Database for Authentication

Replace in-memory storage with a database:

**Option A: Supabase (Recommended)**
```typescript
// Install: npm install @supabase/supabase-js
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_KEY!
)

async function getUser(email: string) {
  const { data } = await supabase
    .from('users')
    .select('*')
    .eq('email', email)
    .single()
  return data
}
```

**Option B: MongoDB**
```typescript
// Install: npm install mongodb
import { MongoClient } from 'mongodb'

const client = new MongoClient(process.env.MONGODB_URI!)
await client.connect()
const db = client.db('netquests')
const users = db.collection('users')
```

**Option C: PostgreSQL (via Prisma)**
```typescript
// Install: npm install @prisma/client prisma
import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function getUser(email: string) {
  return await prisma.user.findUnique({ where: { email } })
}
```

### 2. Use Netlify Functions for Data

For server-side data storage, use Netlify Functions:

```typescript
// netlify/functions/save-data.ts
export const handler = async (event) => {
  // Save to database
  return {
    statusCode: 200,
    body: JSON.stringify({ success: true })
  }
}
```

### 3. Add Rate Limiting

Protect your API routes:

```typescript
// Use Netlify's built-in rate limiting
// Or add middleware for rate limiting
```

---

## Alternative: Deploy to Vercel

**Vercel** (made by Next.js creators) might be easier:

1. **Push to GitHub** (same as above)

2. **Go to [vercel.com](https://vercel.com)**

3. **Import project** from GitHub

4. **Set environment variables**:
   - `AUTH_SECRET`

5. **Deploy** - That's it!

**Vercel advantages:**
- Built specifically for Next.js
- Automatic optimizations
- Better Next.js support
- Free tier is generous

---

## Summary

### ✅ What Works on Netlify:
- Next.js App Router
- NextAuth.js authentication (sessions work)
- localStorage (client-side data)
- All your pages and components
- Middleware route protection

### ⚠️ What Has Limitations:
- In-memory user storage (resets on restart)
- User accounts are temporary

### 🎯 Quick Start:
1. Push code to GitHub
2. Connect to Netlify
3. Set `AUTH_SECRET` environment variable
4. Deploy!

### 📝 Next Steps for Production:
1. Add database (Supabase, MongoDB, or PostgreSQL)
2. Replace in-memory auth with database
3. Add proper error handling
4. Add rate limiting

---

## Need Help?

- **Netlify Docs**: https://docs.netlify.com/
- **Next.js on Netlify**: https://docs.netlify.com/integrations/frameworks/nextjs/
- **NextAuth.js Docs**: https://next-auth.js.org/

