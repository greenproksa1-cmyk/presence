# Vercel Environment Variables Setup Guide
# Makkah Catering & Food Forum (presence-zgjl.vercel.app → expomakkah.com)

## Required Environment Variables

Add these variables to your Vercel project settings (Project → Settings → Environment Variables):

### Core Variables

| Variable | Value | Description |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://expomakkah.com` | Base URL for the forum. Used for all absolute URLs (ticket QR codes, OG images, sitemap links, email links). Never expose the vercel.app host. |
| `NEXT_PUBLIC_BASE_PATH` | `` (empty) OR `/` | Base path for this deployment.<br>• **Empty string `""`**: When deployed on your own domain (recommended).<br>• **`"/"`**: When this Next.js project is mounted as a sub-path under expomakkah.com (the main site handles rewrites). |
| `NEXT_PUBLIC_MAP_URL` | `https://www.google.com/maps/search/?api=1&query=Hilton+Makkah+Convention+Hall` | Fallback map link shown when no custom map URL is set in the database. |
| `SUPPORT_EMAIL` | `greenpro.ksa1@gmail.com` *(or your approved support email)* | Support contact email. Hidden from UI when empty. Used in privacy page footer and data-deletion mailto links. |
| `SUPPORT_PHONE` | `+966590401777` *(or your approved support phone)* | Support contact phone. Hidden from UI when empty. Used in privacy page footer and click-to-call links. |

### Admin Variables

| Variable | Value | Description |
|---|---|---|
| `ADMIN_EMAIL` | `admin@expomakkah.com` *(your chosen admin email)* | Used for the first admin account setup. The initial admin password must NOT be set via this env var—see "Generating bcrypt hash" below. |
| `ADMIN_PASSWORD` | **(do not set directly)** | **DO NOT set this as a plain-text env var.** Instead, generate a bcrypt hash (see below) and store only the hash. |

### Optional Integrations

| Variable | Value | Description |
|---|---|---|
| `TURNSTILE_SITE_KEY` | `your-turnstile-site-key` | Cloudflare Turnstile widget site key (optional; if omitted, reCAPTCHA/hCaptcha can be used instead, or the captcha step is skipped). |
| `TURNSTILE_SECRET_KEY` | `your-turnstile-secret-key` | Cloudflare Turnstile secret key for server-side verification (optional). |
| `NEXT_PUBLIC_ENABLE_WHATSAPP` | `false` | Set to `true` only if you have valid WhatsApp Business API credentials. WhatsApp sharing is disabled by default and hidden unless this is `true` AND WhatsApp credentials are configured. |

## Generating the bcrypt Admin Password Hash

**Never store the plain-text admin password in any environment variable or commit it to git.**

### Method 1: Using Node.js (recommended)

```bash
# Run interactively:
node -e "
const { hash } = require('bcryptjs');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

rl.question('Enter admin password: ', async (password) => {
  const hashed = await hash(password, 12); // 12 rounds is recommended
  console.log(' hashed bcrypt hash: ' + hashed);
  rl.close();
});
```

Run: `node -e "..."` and type your password when prompted. Copy the generated hash.

### Method 2: Using npm script (package.json)

Add to your `package.json` scripts:

```json
"admin:hash-password": "node -e \"const { hash } = require('bcryptjs'); require('readline').question('Enter admin password: ', async (p) => { console.log(await require('bcryptjs').hash(p, 12)); })\""
```

Run: `npm run admin:hash-password` and copy the output.

### Method 3: Using Docker/CLI

```bash
docker run --rm -it -v ~/.npmrc:/home/node/.npmrc node:20-alpine \
  sh -c "npm install -g bcryptjs && node -e \"const { hash } = require('bcryptjs'); require('readline').question('Enter admin password: ', async (p) => { console.log(await hash(p, 12)); })\""
```

### Store the Hash

Once you have the bcrypt hash (e.g., `$2b$12$K...`), set it in Vercel:

```
ADMIN_PASSWORD=$2b$12$K...
```

The admin login code in `src/lib/session.ts` will verify this hash against the password provided during login.

### Initial Admin Setup (First-Time Only)

1. Deploy the project to Vercel with the env vars above (including `ADMIN_PASSWORD` as the bcrypt hash).
2. Visit `/admin/login` on the deployed site.
3. Log in using:
   - **Email**: the value of `ADMIN_EMAIL`
   - **Password**: the plain-text password you used to generate the hash
4. After first login, you can change the password via the admin settings panel (which uses the same bcrypt verification).

### Important Security Notes

- **Do not** commit the plain-text admin password to any repository.
- **Rotate** the admin password periodically by generating a new bcrypt hash and updating `ADMIN_PASSWORD` in Vercel.
- **If you lose access**, you can reset the password by:
  1. Temporarily setting `ADMIN_EMAIL` to a different email you control.
  2. Redeploying.
  3. Using the new email to log in.
  4. Restoring `ADMIN_EMAIL` to its original value and regenerating the hash.
- **Do not** use the same bcrypt hash across different environments (dev, staging, production should each have their own hash, or you can use the same hash if the salt is consistent, but it's safer to rotate).

## Complete Env Vars Checklist

Before deploying to Vercel, verify:

```
✅ NEXT_PUBLIC_SITE_URL=https://expomakkah.com
✅ NEXT_PUBLIC_BASE_PATH=         # "" or "/"
✅ NEXT_PUBLIC_MAP_URL=https://www.google.com/maps/search/?api=1&query=Hilton+Makkah+Convention+Hall
✅ SUPPORT_EMAIL=greenpro.ksa1@gmail.com
✅ SUPPORT_PHONE=+966590401777
✅ ADMIN_EMAIL=admin@expomakkah.com
✅ ADMIN_PASSWORD=$2b$12$...   # bcrypt hash only
✅ (optional) TURNSTILE_SITE_KEY=...
✅ (optional) TURNSTILE_SECRET_KEY=...
✅ (optional) NEXT_PUBLIC_ENABLE_WHATSAPP=false
```

After setting all variables, redeploy:
```bash
vercel --prod
```

or push to your git repository (if deployed via GitHub Integration).

---

**Do not invent any contact details or legal claims.** Use only the values provided above or those explicitly approved by the project administrators.