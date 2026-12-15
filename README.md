# Bazaaro

Bazaaro is a neighbourhood marketplace starter. Once connected to Supabase, merchants can sign up, publish a storefront, upload images, manage products and track orders. Customers can search listings, place an order, then pay the merchant directly by UPI or QR.

## One-time setup

1. Create a Supabase project.
2. In **SQL Editor**, run [`supabase/schema.sql`](supabase/schema.sql). This creates the tables, row-level security policies, order RPC and public image bucket.
3. In **Project Settings → API**, copy the Project URL and the `anon`/publishable public key into [`supabase-config.js`](supabase-config.js). These are browser-side public values; **never put a service-role key in this file**.
4. In Supabase **Authentication → URL Configuration**, set the site URL to your deployed site and add its URL to the redirect allow-list. Keep email confirmation enabled; merchants confirm their email before signing in.
5. In the GitHub repository, open **Settings → Pages**, select **GitHub Actions** as the build and deployment source. The included workflow deploys the site on pushes to `main`. GitHub Pages availability for a private repository depends on your GitHub plan; if it is unavailable, deploy the same static files with another static host.
6. Replace `REPLACE_WITH_YOUR_CONTACT_EMAIL` in [`privacy.html`](privacy.html) with the email you use for marketplace privacy requests. Review the notice for your local legal requirements.

After setup, customers can browse and order as guests. The **Account** button lets a new visitor choose a separate customer or merchant account. Customers who sign in can see orders placed while signed in; merchants use their own dashboard to manage the shop, products and order counts. No application server or package installation is required.

If storefront saving shows `invalid regular expression: invalid repetition count(s)`, run [`supabase/fix-upi-constraint.sql`](supabase/fix-upi-constraint.sql) once in Supabase SQL Editor, then try saving again.

### Turn on shop approvals and the admin panel

1. In Supabase **SQL Editor**, run [`supabase/fix-upi-constraint.sql`](supabase/fix-upi-constraint.sql), [`supabase/admin-panel-upgrade.sql`](supabase/admin-panel-upgrade.sql), and [`supabase/customer-accounts-upgrade.sql`](supabase/customer-accounts-upgrade.sql), in that order. The admin upgrade adds the `Tappal` marketplace-area value while preserving existing district values; the customer upgrade links signed-in orders to customer accounts and keeps guest orders available. These scripts are safe to rerun. Existing shops stay approved; new shops wait for admin approval.
2. Create and confirm your own merchant account on the website first.
3. In [`supabase/bootstrap-admin.sql`](supabase/bootstrap-admin.sql), replace `REPLACE_WITH_YOUR_LOGIN_EMAIL` with your confirmed login email, then run the SQL in Supabase. This grants admin access to that account only; there is no public admin signup or client-side role editor.
4. Sign out and sign back in. **Admin panel** opens as its own page from the signed-in navigation. It includes shop approvals, shop and order totals, pause/resume controls and marketplace-wide order monitoring.

Bazaaro is now focused on Tappal, Aligarh. Customer browsing only shows shops saved in the Tappal area; existing shops with another district value stay unchanged and hidden until their owner edits and saves them as a Tappal business. Do this only for businesses actually in Tappal.

## Features

- Shared business and product catalogue backed by Supabase.
- Merchant email/password sign-up and sign-in; one storefront per account.
- Separate customer and merchant account choices with separate account screens; customer login is optional and guest checkout remains available.
- Merchant dashboard for editing a storefront and area, publishing/hiding products, uploading images, seeing product/order/new-order totals and managing order/payment statuses.
- Customer order history for orders placed while signed in; database row-level security restricts order and item history to the owning customer.
- Owner-controlled admin access with pending-shop approval/rejection, pause/resume, marketplace-wide order visibility and sales summaries.
- Location filtering, shop categories, search, favourites and sorting in a responsive storefront.
- Tappal, Aligarh locality filtering. Merchants can select a suggested Gram Panchayat/locality name or type a missing village; suggestions are based on the [BharatNet GP-to-villages dataset](https://github.com/thebongcook/BharatNet_GP_to_Villages/blob/master/nithin/states_wise%20%28copy%29/UP/input/143.csv) and are not an official exhaustive revenue-village directory.
- Customer basket, delivery details and persistent order creation. Product prices and order totals are calculated by the database, not trusted from the browser.
- Merchant QR displayed on the website alongside the order amount and copyable UPI ID; orders can also be sent to the merchant through WhatsApp.
- Row-level security restricts merchant data changes and order access. The browser only uses the public anon key.
- GitHub Pages deployment workflow.

## Payments and operational limits

Bazaaro does not collect money, open a UPI app, store payment credentials or verify UPI transactions. The merchant's uploaded QR is shown on the website; customers scan it in their UPI app and enter the displayed amount if their QR doesn't prefill it. On the same phone, use the UPI app's scan-from-gallery option or scan from another device. The merchant must check their UPI app and manually mark a payment as confirmed. UPI apps may independently show risk or payment warnings; Bazaaro cannot suppress or guarantee the behavior of another provider. Orders are not automatically refunded, dispatched or synced to inventory. Each merchant account manages one storefront. After the admin migration, newly submitted shops remain private until approved.

Before a public commercial launch, configure abuse controls and a moderation process, test Supabase policies in your own project, add support/terms and any locally required privacy or consumer disclosures, and consider a payment provider if you need automatic payment confirmation. Do not collect UPI PINs, card details, or bank passwords.

## Local preview

Without Supabase settings, the site shows sample listings for preview. They are local demo data and aren't shared with customers; checkout is intentionally disabled so the sample UPI details cannot receive real payments. To serve the files locally:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`.
