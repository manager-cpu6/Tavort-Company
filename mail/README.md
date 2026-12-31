# Tavort Mail

This directory runs independently of the company website. Its public host is mail.tavort.com. The root site build does not publish this directory.

## Service

Node.js 24 Lambda uses index.handler with API Gateway HTTP API payload v2 and EventBridge SES notifications. The deployment package contains index.mjs, aws.mjs, service.mjs, auth-mail.mjs and public/ at the root. The runtime provides the AWS SDK v3 clients. ADMIN_EMAIL must be set to the owner-approved mailbox. The server never grants privileges to the first account or to an API key.

Run `node --test mail/test.mjs` at the repository root. Use the Numelixa repository for checkout tests. The tests use isolated adapters. Do not use real customer addresses or charge a real wallet for automated checks.

## Runtime requirements

- The TavortMail DynamoDB table uses string keys pk and sk and a numeric ttl. Expired items are ignored before physical deletion. Transactions use optimistic revision checks, so a conflict can return HTTP 409.
- The tavort-mail configuration set forwards delivery, delay, bounce, reject, rendering failure and complaint events to the default event bus in eu-north-1. Match only SES events for this configuration set. Suppression uses a hash of the recipient. Messages retain envelope addresses and status for 30 days. Message content is never saved in the activity table.
- The login sender is login@tavort.com. Customers prove ownership by publishing a random TXT value before creation of a separate signing identity. Keep the proof and DKIM TXT published. Sender domains must match the From address exactly. Domain transfers and retiring an existing signing identity need operator review. No custom MAIL FROM is configured.
- The browser uses a secure host-only session cookie. Use the custom HTTPS host for activation. The administrator signs in through the same form. The Admin tab lists pending accounts and verified domains. New senders need operator approval. Pause stops customer sends while leaving sign-in available.
- Numelixa checks invoice amounts server-side. Its crypto screen funds the wallet. Only explicit wallet confirmation debits the user. Returning to Billing checks the receipt. Check payment retries settlement without a second debit. Paid access lasts 30 days. UTC month and day quotas reset independently of access duration. Monthly limits are not a reservation of capacity.
- The shared guard counts reservations in the current and previous 24 UTC hour buckets, up to 44,000 and 11 per second including OTP. Leave capacity for other senders using this account. Monitor provider usage and reduce limits before onboarding high-volume senders.

## Release checks

Confirm DNS and HTTPS, verify owner sign-in, verify an independent test domain and confirm its DKIM status, then test delivery and feedback with a controlled mailbox. Validate the paired Numelixa route and an approved test invoice before accepting paid traffic. Review the published policies with the operator before launch. Never expose production secrets to preview builds.

## Verification and recovery

- Add a domain, publish the ownership TXT and check it. Publish the DKIM TXT returned by the first successful check and verify it. The DNS zone chooser changes only the displayed host, keeping the absolute name constant.
- An operator approves the workspace after verification. POST /key requires a dashboard session, a name and a domain in the active plan. It rechecks the ownership TXT, signing TXT and provider signing status before creating a key. A new key can send and read message status only on its selected domain. Legacy keys retain the workspace's verified-domain scope. Revocation remains available even while suspended.
- The auth form uses email codes. Recovery with a verified code changes the workspace session generation so earlier browser sessions and outstanding codes stop working. API keys are preserved. If a key was exposed, revoke it separately.
- The production entry point for this release retains the previously deployed network behavior from b486e22fbc74d13dc631e6700c96549ee2634348. The later proxy IP change in the repository is separate from this release.
