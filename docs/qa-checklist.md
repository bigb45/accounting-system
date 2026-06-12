# Manual QA Checklist

Run this against a staging or disposable local database before production release. Test Chrome, Safari/WebKit, and mobile width. Keep Basic Auth enabled if the app is reachable outside localhost.

## Smoke

- [ ] `/` dashboard loads and shows revenue today/month, outstanding balance, active subscriptions, customer count, and revenue by service.
- [ ] Navigation works for customers, invoices, subscriptions, services, and export.
- [ ] `npm run build` succeeds.

## Customers

- [ ] Create a customer with Arabic names and a phone number.
- [ ] Empty customer fields are rejected.
- [ ] Search works by first name, last name, and partial phone number.
- [ ] Edit customer details and confirm the profile updates.
- [ ] Customer profile shows invoice history and active subscriptions.
- [ ] Duplicate phone behavior is understood and acceptable for launch.

## Services

- [ ] Create a service with Arabic name and price.
- [ ] Edit a service price; old invoices keep their snapshot price.
- [ ] Archive a service; it disappears from the new invoice form.
- [ ] Restore an archived service.

## Invoices

- [ ] Create an invoice with one item.
- [ ] Create an invoice with multiple items.
- [ ] Create an invoice with discount and discount reason.
- [ ] Create with initial partial payment; balance and payment history are correct.
- [ ] Create with full payment; balance is zero.
- [ ] Discount greater than subtotal floors total at zero.
- [ ] Monthly, bi-monthly, and tri-monthly diet plans create subscriptions.
- [ ] Non-diet services do not create subscriptions.
- [ ] Quantity greater than one extends subscription duration.
- [ ] Print view hides navigation and action controls.
- [ ] Partial payment decreases balance and dashboard revenue updates.
- [ ] Full payment closes the invoice.
- [ ] Overpayment via browser DevTools is rejected server-side.
- [ ] Rapid double-submit payment does not overpay.

## Subscriptions

- [ ] Active subscriptions show when `active = true` and `endDate` is in the future.
- [ ] Expired subscriptions show when `endDate` is in the past.

## Export

- [ ] Customer CSV downloads.
- [ ] Invoice CSV downloads for all invoices.
- [ ] Invoice CSV downloads for a selected month.
- [ ] Invalid month query falls back gracefully.
- [ ] CSV opens in Excel with readable Arabic text.
- [ ] Names with commas, quotes, or spreadsheet formula prefixes export safely.

## Edge Cases

- [ ] Invalid customer ID returns a 404 page.
- [ ] Invalid invoice ID returns a 404 page.
- [ ] Long notes and discount reasons display correctly.
- [ ] Concurrent edits in two tabs do not crash the app.
