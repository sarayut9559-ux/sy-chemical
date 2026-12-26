# S.Y. Chemical 2027 — assistant handoff

The Thai and English chat widgets answer a small set of general, published facts in the browser. They never quote prices, assert stock, select a dose, or provide technical or safety advice. Unknown or case-specific questions ask for the customer's email and consent, then call `POST /api/escalate`. The widget first checks `GET /api/escalate`; when the sender is not configured, it explains that automatic handoff is unavailable and offers a customer-reviewed `mailto:` draft instead.

The Vercel function emails the question and recent conversation to `Sarayutchemical@gmail.com` through Resend, with the customer email as Reply-To. It returns success only after the email API accepts the request. No email API key is shipped to the browser.

## Before enabling on a public site

1. Confirm `Sarayutchemical@gmail.com` receives a test message and has a monitored owner.
2. Verify a **sending subdomain** such as `notify.sy-chemical.com` with Resend. Add only the DNS records Resend requests for that subdomain; preserve the existing root-domain MX records and other mail settings.
3. Create a Resend **sending-only**, domain-scoped API key. In the linked Vercel project, set server-side environment variables `RESEND_API_KEY` and `RESEND_FROM_EMAIL` (for example, `S.Y. Chemical Website <website@notify.sy-chemical.com>`) for the desired environment. Do not commit a key to GitHub.
4. Deploy the preview, confirm `GET /api/escalate` returns `available: true`, submit one controlled question with a test email, verify the received message and Reply-To, then check Thai and English success and failure states. Configure platform-wide bot/rate protection before enabling automatic handoff publicly; the function's in-memory limit is per instance only.
5. Confirm the site's privacy notice covers the customer's email and chat transcript, retention and contact purpose. The widget requires an explicit consent checkbox.

No live provider credentials or DNS changes are included in this branch. Until configuration and an end-to-end test succeed, the automatic email handoff is **not live**.

## Test locally

```sh
node --test tests/escalate.test.js
```

The test mocks the mail API. It does not send real email.
