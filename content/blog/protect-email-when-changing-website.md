---
title: "How to protect business email during a website change"
description: "Separate website changes from mailbox changes and prepare the provider checks that keep business email working."
slug: "protect-email-when-changing-website"
cluster: "guides"
answer: "Before changing a website, identify the email provider and preserve the domain settings it requires. Coordinate any DNS change with the responsible providers, keep existing services active, and test incoming and outgoing email before canceling an old service."
published: "2026-12-20"
updated: "2026-12-20"
---

Protect business email during a website change by identifying which company runs the mailboxes and which domain settings connect them. A new website does not require new email addresses, but careless changes to shared settings can affect delivery. Plan the website and email responsibilities separately.

## Establish what is actually moving

Write a one-sentence scope such as “Move the website while keeping the current domain registration and email provider.” Ask both providers to confirm that understanding. If email is moving too, treat it as a separate mailbox migration rather than assuming website files include messages.

Record the registrar, DNS provider, website host, and email provider. If one bill covers several services, ask what happens to each when the website leaves. Do not cancel a bundle until you know which remaining services depend on it.

## Give the technical owner a preservation checklist

The business owner does not need to guess at individual DNS values. Ask the person handling the change to document the existing settings and confirm the exact changes required by the new website provider.

- Preserve email routing and email verification settings.
- Identify any aliases or forwarding arrangements still used.
- Confirm whether the current DNS service remains available.
- Keep mailbox subscriptions active unless a separate move is planned.
- Arrange appropriate backups if mailboxes are changing providers.

Do not copy settings from a generic example or delete unfamiliar records because they look unrelated to the website. Ask the responsible provider to explain their purpose.

## Schedule a test that covers real use

Before the change, send an ordinary test message from an outside address to the business and reply to it. Record the result. Repeat after the website change so you can distinguish a new problem from an existing one.

Test the website contact form separately. A mailbox can receive normal mail while form notifications fail, or the reverse. Confirm the destination address and check that replying to an inquiry reaches the intended customer address.

## Keep a short handover record

Record who made the change, when it happened, what was changed, and which tests passed. Use harmless test messages, not customer information. If something fails, provide the exact time and observed behavior to support rather than repeatedly changing settings yourself.

Front Step Sites can point an existing domain at the new site or arrange a domain move. Discuss the existing email setup before that work begins. The published website bundle should not be treated as a promise to migrate or host every separate email service.

## Frequently asked questions

### Does changing my website provider change my email address?

Not necessarily. You can often keep the same address and email provider while changing the website. The providers should confirm the required domain settings for your actual setup.

### Can I cancel the old host once the new homepage opens?

Only after checking every service that depends on the old account. The homepage working does not prove that email, DNS, forms, or subdomains are independent.

Read the [domain-transfer guide](/blog/how-to-move-a-domain-to-a-new-provider/) if registration management is changing as well as the website.
