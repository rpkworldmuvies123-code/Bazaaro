# Bazaaro

Bazaaro is a neighbourhood marketplace demo for discovering local shops, restaurants, services and products.

## Run locally

Open `index.html` in a browser, or serve this folder with any static web server:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## What works in this demo

- Search by business, category or product, and browse category filters.
- Add products from one business to a basket, adjust quantities and see the total.
- Open a UPI payment intent addressed to the listed business, optionally show its QR image, and send the order details to the business over WhatsApp.
- Add a business listing with contact number, UPI ID, optional logo/QR image URLs and products in `Name | Price | Image URL` format.
- Business listings and basket contents are stored in the current browser using local storage.

The sample businesses and products are illustrative demo data. Images use remote Unsplash URLs.

## Important: demo, not a production marketplace

This is a static front-end prototype. A business listing is only visible in the browser where it was created; there is no shared database, account system, order management, inventory sync or payment verification. UPI payments are initiated directly to the merchant and Bazaaro does not collect or verify them. Before serving real customers, connect a secure backend and merchant onboarding, add consent/privacy and moderation controls, and verify orders and payments through an appropriate payment provider. Never collect UPI PINs or other payment credentials.
