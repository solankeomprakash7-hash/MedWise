# Putting MedWise Bug & Drug online: step by step

You do not need to touch any code. Everything below happens in websites you already use (Netlify, Firebase, Razorpay) and at your domain provider. It takes about 45 minutes, done once.

**How it fits together:** Bug & Drug opens at **`/bug-and-drug`** on your main MedWise address, beside `/ecg` and `/antibiotics`, and the main page has a **Bug & Drug** tab. Unlike the ECG course, it needs a small server for sign-in and payments, so it runs as a second Netlify site named **`medwise-bug-and-drug`**. Your main site quietly forwards `/bug-and-drug` to it, so visitors only ever see your main address.

Below, **`yourdomain`** means your main MedWise address (the one the ECG course uses).

---

## Step 1. Create the Bug & Drug site on Netlify (10 minutes)

This second Netlify site is built from the `bug-and-drug` folder of the same GitHub repository. Your main site stays exactly as it is.

1. Go to **app.netlify.com** and sign in.
2. Click **Add new project** (or **Add new site**) → **Import an existing project** → **GitHub**.
3. Choose the **MedWise** repository.
4. On the settings screen:
   - **Branch to deploy:** `main`. The Bug & Drug work must be merged into `main` first; ask Claude to open a pull request for it.
   - **Base directory:** `bug-and-drug` (this matters).
   - Leave **Build command** and **Publish directory** as Netlify fills them in. They come from `bug-and-drug/netlify.toml`.
5. Click **Deploy**.
6. **Name the site exactly `medwise-bug-and-drug`:** **Site configuration** → **General** → **Site details** → **Change site name**. Your main site forwards to `medwise-bug-and-drug.netlify.app`, so the name must match. If Netlify says the name is taken, tell Claude which name you used, and Claude will update the forwarding rule.
7. Your main site redeploys by itself when the work is merged into `main`. After both have finished (3–5 minutes), open `https://yourdomain/bug-and-drug` on your phone, or tap the new **Bug & Drug** tab. The free content works now; sign-in and payments switch on after steps 2–4.

## Step 2. Firebase: same project as the ECG course (15 minutes)

Go to **console.firebase.google.com** and open the project **medwise-ecg**.

**2a. The server key** (lets the site check sign-ins and unlock paid plans)
1. Click the gear icon ⚙ next to "Project Overview" → **Project settings** → **Service accounts** tab.
2. Click **Generate new private key** → **Generate key**. A small `.json` file downloads.
3. Open that file with Notepad (Windows) or TextEdit (Mac), select everything, and copy it.
4. In Netlify: your Bug & Drug site → **Site configuration** → **Environment variables** → **Add a variable** → key `FIREBASE_SERVICE_ACCOUNT`, value: paste. Tick **Contains secret values**. Save.
5. Delete the downloaded file from your computer afterwards. Never send it to anyone or put it in chat.

**2b. Email sign-in links**
1. Firebase → **Authentication** → **Sign-in method**.
2. Click **Email/Password** → turn on **Email link (passwordless sign-in)** → **Save**. Google sign-in is already on from the ECG course.

**2c. Allowed addresses**
Nothing to do: Bug & Drug uses your main address, which the ECG course already added under **Authentication** → **Settings** → **Authorized domains**. Check that `yourdomain` is listed there.

**2d. Database protection rules** (updated for Bug & Drug; they keep the ECG course's rules too)
1. **Firestore Database** → **Rules** tab.
2. On GitHub, open the file `firestore.rules` at the top of the MedWise repository (on the `main` branch, after merging). Copy all of it.
3. Paste it in place of the old rules → **Publish**.

## Step 3. Razorpay in test mode (10 minutes)

This is the same Razorpay account as the ECG course. The two products keep separate records, so a payment for one never unlocks the other.

1. Go to **dashboard.razorpay.com**. Switch the toggle at the top to **Test mode**.
2. **Account & Settings** → **API Keys** → **Generate Test Key**. Copy both values into Netlify environment variables:
   - `RAZORPAY_KEY_ID` = the Key Id (starts `rzp_test_`)
   - `RAZORPAY_KEY_SECRET` = the Key Secret (tick **Contains secret values**)
3. **Account & Settings** → **Webhooks** → **Add New Webhook**:
   - **Webhook URL:** `https://medwise-bug-and-drug.netlify.app/bug-and-drug/api/pay/webhook`
   - **Secret:** make up a long password (for example 30 random letters and numbers) and keep a copy.
   - **Active events:** tick only **order.paid**.
   - Save. Then add the same secret in Netlify as `RAZORPAY_WEBHOOK_SECRET`.

## Step 4. The other settings in Netlify (5 minutes)

Netlify → your Bug & Drug site → **Site configuration** → **Environment variables**. Add each of these:

| Key | Value | Why |
|---|---|---|
| `ADMIN_EMAILS` | your own Google email | Only this email can open `/admin`, and it sees every lesson unlocked |
| `NEXT_PUBLIC_SITE_URL` | `https://yourdomain` (your main address, without `/bug-and-drug`) | Link previews on WhatsApp and Instagram |
| `LEGAL_NAME` | Dr Omprakash Solanke (or your registered business name, as on Razorpay) | Policy pages, which Razorpay checks |
| `SUPPORT_EMAIL` | your support email | Contact and policy pages |
| `SUPPORT_PHONE` | your support phone | Contact page (Razorpay asks for it) |
| `BUSINESS_ADDRESS` | your registered address | Contact page (Razorpay asks for it) |
| `WHATSAPP_URL` | your WhatsApp community link (optional) | Shown on `/links` and Contact |
| `INSTAGRAM_URL` | your Instagram profile link (optional) | Shown on `/links` |

Then: **Deploys** → **Trigger deploy** → **Deploy site**. Wait 3–5 minutes.

## Step 5. Test it yourself, in test mode (10 minutes)

1. On your phone, open `https://yourdomain/bug-and-drug` → the person icon (top right) → **Continue with Google**.
2. Go to **Pricing** → **Pay ₹499 and unlock**. In test mode, Razorpay shows test options: choose **UPI**, enter `success@razorpay`, and pay. No real money moves in test mode.
3. You should land on your account page with "Founding Member" and every lesson open.
4. Open `https://yourdomain/bug-and-drug/admin`: you should see 1 sign-up, 1 payment and ₹499.

The ₹499 in step 2 counts towards the 500 founding places. Before going live, ask Claude to reset the counter, or delete the document `bdStats/founding` in Firebase → Firestore.

## Step 6. Your own address

Nothing to do. Bug & Drug already uses your main MedWise address, so there is no new domain or DNS change.

## Step 7. Going live with real payments

Do this after step 5 worked.

1. In Razorpay, finish the account activation (KYC) if it isn't already done for the ECG course. Razorpay checks that the site has the Terms, Privacy, Refund, Delivery and Contact pages: they are linked in the footer of every page.
2. Switch Razorpay to **Live mode** → **API Keys** → **Generate Live Key**.
3. In Netlify, replace `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` with the live values.
4. In Live mode, **Webhooks** → **Add New Webhook** with the same URL and event (**order.paid**), and a new secret. Put that secret in `RAZORPAY_WEBHOOK_SECRET`.
5. Reset the founding counter (see step 5), then trigger a deploy.
6. Make one real ₹499 payment yourself and check that it unlocks. You can refund it from the Razorpay dashboard afterwards.

## Step 8. Your Instagram bio link

Use this as the link in your bio:

`https://yourdomain/bug-and-drug/links?utm_source=instagram&utm_medium=bio`

For a Reel or story, add the Reel's name, so the admin page shows which Reel brought people:

`https://yourdomain/bug-and-drug/reference?utm_source=instagram&utm_campaign=clarithro-mrsa`

---

## Settings you can change yourself, later

- **Prices and founding places:** `bug-and-drug/content/settings.json` (`introPrice`, `introLimit`, `regularPrice`). Ask Claude, or edit on GitHub; the site updates on the next deploy.
- **Lessons, quizzes, drugs, coverage:** the files in `bug-and-drug/content/` and `bug-and-drug/data/`.
