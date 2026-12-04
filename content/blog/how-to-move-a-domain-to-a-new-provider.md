---
title: "How to move a domain to a new provider"
description: "Learn whether you need a new domain owner or a new provider, then move registrars while protecting website and email DNS."
slug: "how-to-move-a-domain-to-a-new-provider"
cluster: "guides"
answer: "To move a domain to a new registrar, confirm access and transfer eligibility, protect the existing website and email settings, unlock the domain, and use its authorization code at the new provider. A domain transfer does not move website files or mailboxes. Keep old services active until you have verified the transfer and every service that depends on the domain."
lead: Front Step Sites is a done-for-you website service for small businesses in the US, at $99 a year with the domain included and no setup fee.
mobileWideTable: "true"
launchCtaInBody: "true"
published: "2026-09-26"
updated: "2026-12-04"
---

## What moves and what does not

| Part | What the registrar transfer changes | What still needs a separate plan |
|---|---|---|
| Registration and billing | Moves domain registration and future renewal management to the destination registrar | Confirm the registrant, renewal settings, billing owner, and recovery access in the new account |
| DNS | May keep the same nameservers, but that depends on both providers and the current DNS service | Record and verify website, mail, verification, and subdomain records before changing nameservers |
| Website files | Does not copy the site, database, images, or hosting account | Back up and migrate the website separately if the host is changing |
| Email and mailboxes | Does not copy messages, mailboxes, aliases, or email settings | Preserve mail DNS and make mailbox backups or a migration plan when the email provider is changing |
| Booking or portal subdomains | Does not move the service behind a subdomain | Preserve each subdomain's DNS record and confirm the destination service still works |
| Old subscriptions | Does not cancel registrar, hosting, email, DNS, security, or support subscriptions | Cancel only after every dependent website, mailbox, form, and subdomain passes |

## New owner or new registrar? Choose the right transfer

| Change | What changes | Who confirms the procedure | Website and email DNS |
|---|---|---|---|
| Registrant change | The person or business holding the registration rights changes | The current registrar | Should normally be preserved, but confirm before approving the change |
| Same-registrar account move | Control moves between accounts at the same registrar; ask whether the registrant details also change | The current registrar | Should normally be preserved, but confirm the account move does not alter DNS service or nameservers |
| Registrar transfer | Registration management moves to a different registrar; this does not by itself change the registrant | The current and destination registrars | Should normally be preserved, but both providers must confirm the nameserver and DNS arrangement |

If the person or business that should hold the registration is changing, contact the current registrar for its registrant-change or account-move process. If only the registrar is changing, continue with the preflight below.

## Domain transfer preflight checklist

| Step | Evidence to retain | Owner |
|---|---|---|
| 1. Confirm registrant and recovery access | The registrant is correct, the business can sign in, and account recovery works | Business owner |
| 2. Check the domain ending, renewal date, and transfer-lock eligibility | Both providers confirm the rules and timing for this domain | Business owner |
| 3. Record nameservers plus website, mail, verification, and subdomain DNS | A complete, securely stored DNS export or record list exists | Technical owner |
| 4. Make appropriate website and mailbox backups | Restorable website and mailbox copies exist where the services are also moving | Website and email owners |
| 5. Unlock the domain and obtain the authorization code securely | The code is available only inside the approved transfer process or secure credential storage | Business owner |
| 6. Start the transfer at the destination provider | The destination account shows the transfer and required confirmations | Business owner |
| 7. Verify the registrant, www and non-www website, HTTPS, form delivery, inbound and outbound mail, and subdomains | Each check has a dated pass result | Business and technical owners |
| 8. Cancel an old service only after every dependent service passes | The handover record shows no website, mail, DNS, form, or subdomain dependency remains | Business owner |

[Download the fictional domain transfer preflight CSV](/assets/domain-transfer-preflight.csv). It is an ungated example with no credentials, authorization code, customer data, or live domain.

{{launch-cta}}

A domain transfer is the process of moving a domain's registration from one registrar to another. How do you do that without losing your website or email? First, find out which part you are actually moving: the domain registration, the website, the email service, or all three. They can share one bill, but they are different services and need separate checks.

## Decide whether you need a domain transfer at all

The registrar manages your domain registration and renewal. Your website host stores or serves the site. Your email provider runs the mailboxes. DNS is the set of directions that connects the domain to those services.

Changing website providers does not always require changing registrars. You may be able to leave the domain where it is and update the website's DNS records. Ask the new website provider which change is required before starting a transfer.

A registration transfer by itself does not copy your website, messages, booking system, or customer data. ICANN explains that domain registration and services such as hosting and email are separate in its [guide to domain names](https://www.icann.org/resources/pages/about-domain-names-2018-08-30-en).

Write down the intended outcome in plain language: "Keep the same domain and email, move the website, and change who renews the domain." The [plain-English hosting guide](/blog/what-website-hosting-is-in-plain-english/) can help you identify which company handles each part.

## Confirm ownership, account access, and timing

Sign into the account that controls the domain. Confirm that you can receive account messages and complete any security checks. A web designer's invoice is not the same as access to the registrar account.

Check the registered holder information and renewal date. If ownership or access is unclear, resolve it with the provider before planning the move. The [domain ownership guide](/blog/who-owns-your-domain-name-and-why-it-matters/) explains why the registered name and account control matter.

Check eligibility before changing registration contact details. ICANN describes possible 60-day restrictions after initial registration or a previous transfer, plus a 60-day lock after certain registrant changes. Some registrars offer an advance opt-out for the change-of-registrant lock; do not assume yours does. See [ICANN's transfer FAQ](https://www.icann.org/resources/pages/name-holder-faqs-2017-10-10-en).

Rules can differ by domain ending, particularly country-code domains, so ask both providers about your exact domain. If contact details are wrong, ask how to correct them and what that means for timing. Keep registration details accurate and allow for any resulting delay.

Do not leave the process until the final day before renewal. Ask what must remain active and what charges apply before proceeding, without assuming that a transfer cancels every old subscription.

## Save the settings that keep the business running

Before changing anything, record the current registrar, nameservers, DNS provider, website host, and email provider. Export the DNS records if possible, or ask your provider for a complete copy.

Nameservers identify where the domain's DNS directions are managed. Changing them can affect more than the website. Website records, email routing, verification records, and subdomains may all depend on the existing setup. [Cloudflare's DNS record guide](https://www.cloudflare.com/learning/dns/dns-records/) explains the main record types.

Ask the person handling the move to preserve:

- Website records, including the main domain and its www version.
- Email routing and email authentication records.
- Booking, portal, or other subdomain records.
- Verification records used by connected business tools.
- Any forwarding arrangements the business still uses.

Keep website and mailbox backups where appropriate, especially if those services are also moving. A list of DNS records is not a backup of the site or your messages.

If DNSSEC, a protection used with DNS, is enabled, ask the providers to coordinate it during the move. Do not guess at security settings while changing nameservers.

## Start the registrar transfer through the new provider

Once the preparation is complete, follow the destination registrar's instructions for your domain. The usual process for a domain such as a .com includes unlocking it for transfer and obtaining its authorization code from the current registrar.

The authorization code may also be called an Auth-Code, EPP code, or transfer code. Treat it like a sensitive account credential. Enter it through the new registrar's transfer process, not in a public message or shared project document.

Review and complete the required confirmations from the providers. A pending request is not a completed transfer, so check the status in the account rather than relying only on the first email. These steps are covered in [ICANN's transfer guidance](https://www.icann.org/resources/pages/name-holder-faqs-2017-10-10-en).

Ask whether the existing nameservers will stay in place and whether the old DNS service remains active after transfer. Do not assume either answer. If the destination requires a DNS change, prepare the replacement records before making the switch.

Keep a record of who is responsible for each step and how to reach support if a confirmation fails. You do not need to share your full account password with everyone involved.

## Test the website and email before canceling anything

After the transfer completes, confirm that the domain appears in the new account with the correct holder details, renewal settings, and contact information. Enable the account protections and domain lock appropriate to the new provider.

Then test the services separately:

1. Open the website with and without www.
2. Check that secure pages open without a certificate warning.
3. Visit important service pages and existing links.
4. Submit a contact form and confirm delivery.
5. Send email to and from an outside address.
6. Check booking pages, portals, and other subdomains.

If you changed DNS, different networks may temporarily use different cached information. Ask the provider to check the live records rather than assuming every failure will resolve by waiting.

Keep the old services until their replacements are verified and no remaining service depends on them. If the website is moving too, follow the [guide to switching website providers](/blog/how-to-switch-website-providers-without-losing-google-rankings/) for page addresses and redirects.

## Keep a simple handover record

Store the new registrar name, renewal date, account recovery method, and support route somewhere the business can access. Keep credentials in a secure password manager, not in the handover notes themselves.

Record which old subscriptions were canceled and which remain necessary. Email hosting or DNS may still be with the previous company even after the domain registration has moved.

If a former designer manages part of the setup, request the specific access or information you need. The [guide to leaving a web designer](/blog/how-to-leave-a-web-designer-and-keep-your-domain-and-site/) can help you organize that handover without confusing domain ownership with website files.

## Frequently asked questions

### How long does a domain transfer take?

Timing varies by registrar, domain ending, lock state, and the confirmations required. Check the current instructions and transfer status with both providers instead of relying on one universal promise.

### Will my email addresses change when I transfer the domain?

They do not have to change. Keep the existing email service and required DNS records active, or arrange a separate mailbox migration. Test incoming and outgoing mail before canceling anything.

### Can I move my website while the domain is transfer-locked?

A registrar transfer lock does not necessarily prevent a website move. Ask whether you can update the relevant DNS records while keeping registration where it is. Your provider should confirm the options for your domain's current status.

### Does transferring the domain give me a new website?

No, the transfer changes who manages the domain registration. Website content, hosting, and any redesign need their own arrangements. Confirm exactly what the new provider is delivering.

### Does transferring a domain to a new registrar change its owner?

No. A registrar transfer changes the company that manages the registration; it does not by itself change the registrant. If the person or business holding the registration rights also needs to change, ask the current registrar which separate process applies.

### Can I give a domain to a new owner without moving registrars?

Often, yes, through the registrar's registrant-change or same-registrar account-move process. The current registrar must confirm which procedure applies and whether the registrant details, account, DNS service, or nameservers will change.

## The short version

Separate the domain transfer from website and email moves, preserve the settings, and test every service before canceling old accounts. Keep ownership and renewal access under your control. With [Front Step Sites](/), the domain is registered in your own name, and you can leave and take it with no transfer fee.
