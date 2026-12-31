# Tavort Mail

This directory runs independently of the company website. Its public host is mail.tavort.com. The root site build does not publish this directory.

## Service

Node.js 24 Lambda uses index.handler with API Gateway HTTP API payload v2 and EventBridge SES notifications. The deployment package contains index.mjs, aws.mjs, service.mjs, management.mjs, return-path.mjs, binance.mjs, auth-mail.mjs and public/ at the root. The runtime provides the AWS SDK v3 clients. ADMIN_EMAIL must be set to the owner-approved mailbox. The server never grants privileges to the first account or to an API key.

Run `node --test mail/test.mjs` at the repository root. Use the Numelixa repository for checkout tests. The tests use isolated adapters. Do not use real customer addresses or charge a real wallet for automated checks.

## Runtime requirements

- The TavortMail DynamoDB table uses string keys pk and sk and a numeric ttl. Expired items are ignored before physical deletion. Transactions use optimistic revision checks, so a conflict can return HTTP 409.
- The tavort-mail configuration set forwards delivery, delay, bounce, reject, rendering failure and complaint events to the default event bus in eu-north-1. Match only SES events for this configuration set. Suppression uses a hash of the recipient. Messages retain envelope addresses and status for 30 days. Message content is never saved in the activity table.
- The login sender is login@tavort.com. Customers prove ownership by publishing a random TXT value before creation of a separate signing identity. Keep the proof and DKIM TXT published. Sender domains must match the From address exactly. Domain transfers and retiring an existing signing identity need operator review. The return path is tavort.<sender>. New setups publish a DNS-only CNAME at this name pointing to send.tavort.com. The alias belongs on the customer return-path hostname, never on the MX target. Keep working direct customer records in place. Do not combine CNAME and other records at one owner. On send.tavort.com maintain one priority 10 MX pointing at feedback-smtp.eu-north-1.amazonses.com and a single SPF TXT of v=spf1 include:amazonses.com ~all. Activation uses REJECT_MESSAGE and requires successful provider validation. Do not change apex MX. The Domains page checks every 15 seconds while visible, rotating through pending senders.
- The browser uses a secure host-only session cookie. Use the custom HTTPS host for activation. The administrator signs in through the same form. New accounts open after email verification. Legacy review maps to active. The owner can manage access, limits, plans, domains and keys. Erase is resumable and removes workspace records while preserving the separate payment and audit ledgers, suppression, provider identities and expiring invalid sessions. Pause stops customer sends while leaving sign-in available.
- Numelixa handles only wallet invoices. Only explicit wallet confirmation debits the user. Returning to Billing checks the receipt. Check payment retries settlement without a second debit. Paid access lasts 30 days. UTC month and day quotas reset independently of access duration. Monthly limits are not a reservation of capacity.
- The shared guard counts reservations in the current and previous 24 UTC hour buckets, up to 44,000 and 11 per second including OTP. Leave capacity for other senders using this account. Monitor provider usage and reduce limits before onboarding high-volume senders.

## Release checks

Confirm DNS and HTTPS, verify owner sign-in, verify an independent test domain and confirm its DKIM status, then test delivery and feedback with a controlled mailbox. Validate the paired Numelixa route and an approved test invoice before accepting paid traffic. Review the published policies with the operator before launch. Never expose production secrets to preview builds.

## Verification and recovery

- Add a domain, publish the ownership TXT and the return-path CNAME, then leave Domains open. Publish the DKIM TXT returned by the first successful check and verify it. The DNS zone chooser changes only the displayed host, keeping the absolute name constant.
- POST /key requires a dashboard session, a name and a domain in the active plan. It rechecks the ownership TXT, signing TXT and provider signing and MAIL FROM status before creating a key. A new key can send and read message status only on its selected domain. Legacy keys retain the workspace's verified-domain scope. Revocation remains available even while suspended.
- The auth form uses email codes. Recovery with a verified code changes the workspace session generation so earlier browser sessions and outstanding codes stop working. API keys are preserved. If a key was exposed, revoke it separately.
- The production entry point for this release retains the previously deployed network behavior from b486e22fbc74d13dc631e6700c96549ee2634348. The later proxy IP change in the repository is separate from this release.

## Direct crypto checkout

Map checkout.tavort.com to the same HTTP API and stage after ACM validation. This hostname serves only static checkout assets and unguessable invoice GETs. Never place credentials in GitHub, browser code, invoice links or chat. Configure TAVORT_BINANCE_KEY and TAVORT_BINANCE_SECRET in the TavortMail Lambda environment for a dedicated read-only account. Preserve ADMIN_EMAIL. Enable TAVORT_CHECKOUT_ACTIVE=true only after HTTPS, read access and BSC deposits are confirmed available. Keep disabled otherwise. No withdrawal or trading permission is needed.

The customer transfers the displayed exact USDT amount on BSC. A disclosed 0.01–0.05 matching adjustment reserves the amount for 30 days. Only confirmed external deposits with a matching address, amount, network and invoice window are eligible. Billing checks settlement on return. Deposit IDs are consumed transactionally. Review duplicate matches, late transfers, short payments and account closures manually. No auto-refunds.
