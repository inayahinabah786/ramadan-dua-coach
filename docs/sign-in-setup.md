# Optional sign-in: setup (about 20 minutes)

Sign-in is off until step 5. Until then the app works exactly as before and no "Save progress" button shows.

## 1. Supabase project (free)

1. Sign up at https://supabase.com and create a new project.
   - Region: **Canada (Central)**.
   - Save the database password somewhere safe (you won't need it in the app).
2. Open **SQL Editor → New query**, paste all of [`supabase/schema.sql`](../supabase/schema.sql), and press **Run**.
3. Open **Authentication → Sign In / Providers → Email**: keep Email on, and set **Email OTP Expiration** to `3600` (one hour).
4. Open **Authentication → URL Configuration**:
   - **Site URL**: the live app address, for example `https://ramadan-dua-coach.vercel.app`.
   - **Redirect URLs**: add `https://ramadan-dua-coach.vercel.app/account` and, for preview links, `https://*.vercel.app/account`.
     (When the app moves to its own domain or Cloudflare, add that address here too.)
5. Open **Authentication → Emails → Templates**. In both **Confirm signup** and **Magic Link**, replace the body with:

   ```html
   <h2>Your Du'a Coach sign-in code</h2>
   <p>Enter this code in the app to sign in:</p>
   <p style="font-size:28px;letter-spacing:6px"><strong>{{ .Token }}</strong></p>
   <p>It expires in one hour. If you didn't ask for it, you can ignore this email.</p>
   <p>The Giving Well</p>
   ```

   Subject for both: `Your Du'a Coach sign-in code`

## 2. Email sender (Resend, free: 3,000 emails a month)

Supabase's built-in sender only allows a few emails an hour, so codes need a real sender.

1. Sign up at https://resend.com, then **Domains → Add domain** → `thegivingwell.ca`.
   Add the DNS records it shows where the domain is managed (Shopify → Settings → Domains, if the domain was bought through Shopify).
2. **API Keys → Create API key** (sending access only). Copy it.
3. In Supabase: **Authentication → Emails → SMTP Settings → Enable custom SMTP**:
   - Sender email: `noreply@thegivingwell.ca`, sender name: `The Giving Well`
   - Host `smtp.resend.com`, port `465`, username `resend`, password: the Resend API key.

The Resend key goes **only into Supabase**, never into Vercel or the repo.

## 3. Google sign-in

1. Go to https://console.cloud.google.com, create a project (e.g. "Du'a Coach sign-in").
2. **Google Auth Platform → Branding**: app name `The Giving Well Du'a Coach`, support email, and the app's
   privacy page link (`…/privacy`). Audience: **External**, then **Publish app** so anyone can sign in.
   Only the basic scopes (email, openid, profile) are used, so Google doesn't need to review it.
3. **Clients → Create client → Web application**:
   - Authorized JavaScript origins: the live app address.
   - Authorized redirect URI: `https://<your-project-ref>.supabase.co/auth/v1/callback`
     (copy it from Supabase → Authentication → Sign In / Providers → Google).
4. Paste the **Client ID** and **Client secret** into Supabase → Authentication → Sign In / Providers → **Google**, and turn it on.

The Google secret goes **only into Supabase**, never into Vercel or the repo.

## 4. Copy the two public keys

Supabase → **Project Settings → API Keys** (or the **Connect** button):

- **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- **Publishable key** (starts `sb_publishable_`; the older "anon public" key also works) → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Never copy the **secret** / **service_role** key anywhere. The app doesn't need it.

## 5. Add them in Vercel

Vercel → the project → **Settings → Environment Variables**: add both names above with their values,
ticking **Preview** first (to test on the PR's preview), then **Production** once approved. Redeploy.

## Notes

- Free Supabase projects pause after 7 days with no visits. Any visit by a signed-in learner keeps it awake;
  if it does pause, restore it from the Supabase dashboard (data is kept).
- Data export: Supabase → Table Editor → `progress` → Export to CSV, or a standard Postgres dump.
