# Shubhakaary Website

Responsive React + Vite event platform with customer planning tools and a role-based vendor workspace.

## Run locally

```bash
npm install
npm run dev
```

Use the local address printed by Vite. Create a production bundle with `npm run build`.

## Demo dashboards

Choose **Customer** or **Vendor** from the Sign in dialog and use **Open … demo dashboard**. Demo account details, vendor profile, services, bookings, blocked dates, offers, and portfolio images are stored in browser local storage. This allows the UI flows to be explored without a backend account.

The vendor dashboard includes overview metrics, booking status actions, services and packages, an availability calendar that prevents booking a date already in the workspace, earnings summaries, portfolio images, offers, profile editor, and settings. Payment processing, bank payouts, and live messaging are not connected.

## Connect Supabase sign-in and cloud vendor workspace

1. Create a Supabase project and run [`supabase/schema.sql`](supabase/schema.sql) in its SQL Editor.
2. Copy `.env.example` to `.env.local` and enter the project URL and **publishable** key. Do not put a service-role or secret key in the frontend.
3. In Supabase Auth → URL Configuration, set your site URL and add each local and deployed site URL as a redirect URL. For this deployment, add `https://shubhakaary.vercel.app/` plus your local Vite URL.
4. Email magic-link sign-in is available from the sign-in dialog. Supabase's default email sender has low sending limits; configure custom SMTP in Supabase for reliable production delivery.
5. Google sign-in also appears in the dialog, but it requires a Google OAuth client ID and secret in Supabase Auth → Providers and the Supabase callback URL registered in Google Cloud. Until those credentials are configured, use the email-link option.
6. Restart Vite after editing `.env.local`.

After the SQL schema is applied, vendor profile and workspace changes sync to the authenticated vendor's own Supabase rows. The dashboard keeps local demo storage available when no Supabase environment is configured. OAuth cannot complete until the project keys and Google OAuth client are supplied and enabled.

## Current demo limits

The vendor directory remains sample data. Customer and vendor dashboard data currently use browser-local demo storage. Supabase sign-in, vendor profile, and vendor workspace persistence are supported after configuration. Payment processing, payouts, realtime chat, SMS/email delivery, and uploaded media storage need separate production integrations. Portfolio images in the demo are held in local browser storage.

## Admin workspace preview

Open `/#/admin/dashboard` or choose **Admin workspace** in the website footer.
The sidebar provides sample management screens for customers, vendors, event managers,
verification, categories, bookings, urgent requests, events, finance, reviews, marketing,
assistant conversations, support, notifications, team responsibilities and settings.

Changes are saved in the current browser. Approved vendors, featured listings, active
categories and homepage announcements from the sample workspace appear on the website
in that browser after returning from the workspace. Financial reports can be downloaded
as CSV for Excel or printed to PDF.

The workspace contains illustrative records. It does not administer live accounts,
process payments, send WhatsApp messages or enforce team permissions. Production
administration requires a separate trusted backend and identity system before real
customer or vendor information is connected.
