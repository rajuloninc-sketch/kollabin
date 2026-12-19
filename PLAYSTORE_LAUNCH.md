# Launching Kollabin on Google Play Store

Everything needed in the codebase for Google Play Store compliance and Android packaging is now built:
- **PWA Manifest & Icons**: `src/app/manifest.ts` (`/manifest.webmanifest`), `public/sw.js`, and launcher icons in `public/icons/`.
- **Mandatory Store Legal Pages**: `/privacy` (`src/app/privacy/page.tsx`) and `/terms` (`src/app/terms/page.tsx`).
- **In-App Account Deletion**: `/settings` (`src/app/settings/page.tsx` + `POST /api/account/delete` + `public.delete_own_account()`).
- **In-App Block & Report Moderation**: `SafetyActions` on profiles, collab briefs, and 1:1 chats (`blocked_users` & `reports` tables with RLS).
- **Digital Asset Links Template**: `public/.well-known/assetlinks.json`.

---

## Step 1: Deploy Kollabin to Vercel (Live HTTPS)

1. Push this repo to GitHub and import it in **Vercel**.
2. Set these Environment Variables in Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://hapesvpcsegujpnxdwsm.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = `sb_publishable_xzMQbiqBAS4y6JaWiUXF7A_ei_aLL6V`
   - `NEXT_PUBLIC_APP_URL` = `https://your-domain.com` (or `https://kollabin.vercel.app`)
   - *(Optional)* `INSTAGRAM_CLIENT_ID`, `INSTAGRAM_CLIENT_SECRET`, `INSTAGRAM_REDIRECT_URI`
3. In **Supabase Dashboard → Authentication → URL Configuration**:
   - Set **Site URL** to `https://your-domain.com`
   - Add `https://your-domain.com/auth/callback` to **Redirect URLs**
4. *(Recommended)* In **Supabase Dashboard → Authentication**:
   - Enable **Leaked Password Protection**
   - Configure custom SMTP (e.g., Resend) for reliable signup emails
   - Connect Twilio if using Phone OTP

---

## Step 2: Generate the Signed Android App Bundle (`.aab`)

### Option A: Bubblewrap TWA (Fastest & Cleanest for Play Store)
1. Install Bubblewrap CLI globally:
   ```bash
   npm install -g @bubblewrap/cli
   ```
2. Initialize the Android TWA project from your live Vercel manifest:
   ```bash
   mkdir kollabin-android && cd kollabin-android
   bubblewrap init --manifest="https://your-domain.com/manifest.webmanifest"
   ```
   - Package ID: `app.kollabin.android`
   - App name: `Kollabin`
   - Display mode: `standalone`
   - Theme color: `#0F3D2E`
3. Build the signed Play Store bundle (`.aab`) and APK:
   ```bash
   bubblewrap build
   ```
   This outputs `app-release-bundle.aab` plus your signing keystore (`android.keystore` — keep this file safe!).

### Option B: Capacitor Android (If You Add Native Plugins Later)
Use the included `capacitor.config.ts`:
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
npx cap open android
```
Then in Android Studio: **Build → Generate Signed Bundle / APK → Android App Bundle (`.aab`)**.

---

## Step 3: Link Your App Domain (`assetlinks.json`)
To remove the Chrome URL bar inside the Android TWA app:
1. Upload your `.aab` to Google Play Console (Internal Testing track).
2. In **Play Console → Setup → App integrity → App signing**, copy the **SHA-256 certificate fingerprint**.
3. Paste it into `public/.well-known/assetlinks.json` replacing `REPLACE_WITH_YOUR_PLAY_CONSOLE_APP_SIGNING_SHA256_FINGERPRINT` and redeploy Vercel.
4. Verify `https://your-domain.com/.well-known/assetlinks.json` returns valid JSON (`200 OK`).

---

## Step 4: Google Play Console Checklist
1. **Store Listing**:
   - App Icon: `512x512` (`public/icons/icon-512.png`)
   - Feature Graphic (`1024x500`) + 2–8 mobile screenshots
   - Privacy Policy URL: `https://your-domain.com/privacy`
2. **App Content → Data Safety & Account Deletion**:
   - Account deletion URL: `https://your-domain.com/settings` (and documented at `/privacy`)
   - Declare Email/Phone, User Profile Info, Photos, and Messages (encrypted in transit via HTTPS)
3. **Closed Testing (New Personal Developer Accounts)**:
   - Run a **Closed Testing** track with at least **12 opted-in testers for 14 consecutive days** before applying for **Production** access.
