# Putting MedWise Bug & Drug online: step by step

You do not need to touch any code. Everything below happens in websites you already use (Netlify, Firebase, Razorpay) and at your domain provider. It takes about 45 minutes, done once.

**How it fits together:** for now, Bug & Drug runs **privately on its own address**, `https://medwise-bug-and-drug.netlify.app`. It is separate from your main MedWise site: there is no tab or link to it there, so your ECG users won't see it. Only people you send the link to can find it. When you are ready to launch, the last step below puts it at `yourdomain/bug-and-drug`, beside the ECG course, with a **Bug & Drug** tab on the main page.

Bug & Drug needs a small server for sign-in and payments, so it is its own Netlify site, built from the `bug-and-drug` folder of the MedWise repository. It shares the ECG course's Firebase project and Razorpay account, so one MedWise login works for both.

## Step 1. Create the Bug & Drug site on Netlify (10 minutes)

Your main site stays exactly as it is: nothing is merged into it.

1. Go to **app.netlify.com** and sign in.
2. Click **Add new project** (or **Add new site**) → **Import an existing project** → **GitHub**.
3. Choose the **MedWise** repository.
4. On the settings screen:
   - **Branch to deploy:** `claude/blissful-fermi-eh5haq`, the branch with the Bug & Drug work. Your main site keeps deploying from `main`, so it doesn't change.
   - **Base directory:** `bug-and-drug` (this matters).
   - Leave **Build command** and **Publish directory** as Netlify fills them in. They come from `bug-and-drug/netlify.toml`.
5. Click **Deploy**.
6. **Name the site `medwise-bug-and-drug`:** **Site configuration** → **General** → **Site details** → **Change site name**. If the name is taken, pick another; this guide then means your name wherever it says `medwise-bug-and-drug`.
7. After 3–5 minutes, open `https://medwise-bug-and-drug.netlify.app` on your phone. The free content works now; sign-in and payments switch on after steps 2–4.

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
1. **Authentication** → **Settings** → **Authorized domains** → **Add domain**.
2. Type `medwise-bug-and-drug.netlify.app` → **Add**. Your main address is already listed, from the ECG course.

**2d. Database protection rules** (updated for Bug & Drug; they keep the ECG course's rules too)
1. **Firestore Database** → **Rules** tab.
2. On GitHub, open the file `firestore.rules` at the top of the MedWise repository, on the branch `claude/blissful-fermi-eh5haq`. Copy all of it. It only adds protection for Bug & Drug's records; the ECG course's rules are unchanged.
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
| `BD_ACCESS_CODES` | e.g. `WARDROUND:100, GUIDE2026:5` | Access codes for the box on the Pricing page. Each is `CODE` or `CODE:limit` (how many people may use it). A code unlocks the full plan for a year. Leave empty for no codes; change it any time and redeploy |
| `NEXT_PUBLIC_SITE_URL` | `https://medwise-bug-and-drug.netlify.app` (at launch: your main address, see step 8) | Link previews on WhatsApp and Instagram |
| `LEGAL_NAME` | Dr Omprakash Solanke (or your registered business name, as on Razorpay) | Policy pages, which Razorpay checks |
| `SUPPORT_EMAIL` | your support email | Contact and policy pages |
| `SUPPORT_PHONE` | your support phone | Contact page (Razorpay asks for it) |
| `BUSINESS_ADDRESS` | your registered address | Contact page (Razorpay asks for it) |
| `WHATSAPP_URL` | your WhatsApp community link (optional) | Shown on `/links` and Contact |
| `INSTAGRAM_URL` | your Instagram profile link (optional) | Shown on `/links` |

Then: **Deploys** → **Trigger deploy** → **Deploy site**. Wait 3–5 minutes.

## Step 5. Test it yourself, in test mode (10 minutes)

1. On your phone, open `https://medwise-bug-and-drug.netlify.app` → the person icon (top right) → **Continue with Google**.
2. Go to **Pricing** → **Pay ₹499 and unlock**. In test mode, Razorpay shows test options: choose **UPI**, enter `success@razorpay`, and pay. No real money moves in test mode.
3. You should land on your account page with "Founding Member" and every lesson open.
4. Open `https://medwise-bug-and-drug.netlify.app/bug-and-drug/admin`: you should see 1 sign-up, 1 payment and ₹499.

The test ₹499 counts towards the 500 founding places. Before going live, ask Claude to reset the counter, or delete the document `bdStats/founding` in Firebase → Firestore.

## Step 6. Share it privately

Send `https://medwise-bug-and-drug.netlify.app` to anyone you want to try it (reviewers, colleagues, a few students). It is not linked from your main site or Instagram, so no one else will find it.

## Step 7. Going live with real payments

Do this after step 5 worked.

1. In Razorpay, finish the account activation (KYC) if it isn't already done for the ECG course. Razorpay checks that the site has the Terms, Privacy, Refund, Delivery and Contact pages: they are linked in the footer of every page.
2. Switch Razorpay to **Live mode** → **API Keys** → **Generate Live Key**.
3. In Netlify, replace `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` with the live values.
4. In Live mode, **Webhooks** → **Add New Webhook** with the same URL and event (**order.paid**), and a new secret. Put that secret in `RAZORPAY_WEBHOOK_SECRET`.
5. Reset the founding counter (see step 5), then trigger a deploy.
6. Make one real ₹499 payment yourself and check that it unlocks. You can refund it from the Razorpay dashboard afterwards.

## Step 8. Launch on the main MedWise site (when you are ready)

Ask Claude: **"Launch Bug & Drug on the main site."** Claude will then:
1. Add the **Bug & Drug** tab to your main page's menu and footer.
2. Add the rule that serves Bug & Drug at `yourdomain/bug-and-drug`. Visitors only ever see your main address.
3. Open a pull request for you to merge into `main`.

Then you change one setting: `NEXT_PUBLIC_SITE_URL` = `https://yourdomain` in the Bug & Drug Netlify site, followed by **Trigger deploy**.

After launch, use these Instagram links:

- **Bio:** `https://yourdomain/bug-and-drug/links?utm_source=instagram&utm_medium=bio`
- **A Reel or story**, with the Reel's name so the admin page shows which Reel brought people: `https://yourdomain/bug-and-drug/reference?utm_source=instagram&utm_campaign=clarithro-mrsa`

---

## Settings you can change yourself, later

- **Prices and founding places:** `bug-and-drug/content/settings.json` (`introPrice`, `introLimit`, `regularPrice`). Ask Claude, or edit on GitHub; the site updates on the next deploy.
- **Lessons, quizzes, drugs, coverage:** the files in `bug-and-drug/content/` and `bug-and-drug/data/`.
