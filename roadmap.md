# Thai language support
- [x] Add Thai to the remembered language selection with Thai country names and typography.
- [x] Translate member and admin pages, alerts, and dynamic messages without changing account values or payment rules.
- [x] Verify Thai selection, country search, registration and reload persistence; real member sign-in and twelve member pages passed with no runtime errors or mobile overflow. No transactions submitted.

# Daily Intern work
- [x] Remove Intern expiry and lifetime cap; allow two $1 tasks every day immediately after registration, including Sundays.
- [x] Enforce account-based daily limits and rewards securely; preserve paid work rules and no Intern referral bonuses.
- [x] Eleven tests passed; existing Intern test account completed two real $1 Sunday tasks, persisted after reload; third credit rejected and no referral bonuses paid. Build OK.

# Work days for all levels
- [x] Allow Intern and V1–V8 to work Monday through Saturday, including October 17, without changing rewards or run limits.
- [x] Seven tests passed; live preview confirmed Saturday open and Sunday closed for all nine levels; build OK. No real task credit or payment was performed.

# Simplified company profiles and processing time
# Page-opening error repair
- [x] Reproduce populated Team reports crash and align report records with the connected return format.
- [x] Add retry handling for report fetch failures and remove mobile-incompatible translation lookbehind.
- [x] Verified numeric A/B/C grouping with two regression tests; signed-in populated-record rendering, related page navigation and retry recovery passed; build OK.

# Home appearance and registration passwords
- [x] Replace Home notification control with a remembered app-wide light/dark switch.
- [x] Remove extra registration password validation while preserving hosted account-security checks.
- [x] Verified signed-in Home switching, reload persistence, dark wallet history, return to light, and password-entry test; hosted password safeguards remain unchanged.

- [x] Change withdrawal processing and expiry from 72 to 36 hours; checked cutoff with an isolated test. Real external-account processing remains unverified.
- [x] Create shorter English/Arabic profiles in company voice: origin, core values, tables, Friday salaries, certificates, daily withdrawal hours and 8% tax.
- [x] Inspect all 18 revised PDF pages; correct Arabic processing-range readability and support-name direction; deliver versioned files in the existing collection.

# Company profile PDF and supplied certificates
- [x] Add both supplied certificate images to Home slideshow without cropping, with unverified-document labels.
- [x] Create detailed English and Arabic company-profile PDFs of at least 12 pages each, including operating schedules, all tables, Friday salaries, 8% withdrawal deduction and both certificates.
- [x] Inspect every PDF page and slideshow rendering; deliver PDFs in Files.

# Branded bilingual tables
- [x] Create six downloadable table images using the Valnix logo, colors and confirmed equipment schedule.
- [x] Show A 9%, B 3%, C 1% in purchase and work referral tables; align existing displayed tables.
- [x] Inspect English/Arabic text, figures, logo and image layout.

Six 1800×1440 PNG tables are saved and grouped in Files. All eight equipment rows and decimal referral figures were calculated from the shared schedule. Arabic font axes were corrected after visual inspection for readable connected lettering. Isolated Earnings checks confirmed A9/B3/C1, V1 purchase bonus 1.80 and V8 180.00, with no page errors; build OK. Changes affect displayed tables only; external commission payout logic remains unchanged and unverified.

# Profile balance and Canadian company profile
- [x] Add Total balance beside Total deposit using existing account balances without changing payment behavior.
- [x] Update company country to Canada and replace company profile photos.
- [x] Verify figures, translated labels, image loading and layout; report real-account verification limits.

Isolated profile checks confirmed approved deposits 65.00 and aggregate balance 12.00 side by side without double-counting commission. Company profile shows Canada with no Spain/Madrid references and ten loaded photo placements using three new AI-generated illustrations. Screenshots checked, no page errors, build OK. Real employee figures remain unverified without access to the external account provider; no balances or payment rules changed.

# Arabic equipment and profile update
- [x] Display paid equipment as V1–V8 without changing account level identifiers or rates.
- [x] Remove the small Join symbol overlay, translate all pages into Arabic, and set Arabic as default.
- [x] Show one Total deposit panel and the user's name above the invitation code on the profile; preserve payment behavior.
- [x] Verify navigation, Arabic text, equipment and profile presentation; report account verification limits.

Public registration and isolated employee/admin presentation checks passed with no page errors. Profile name order, approved-deposit total, nine equipment images, V1–V8 labels, Join overlay removal and Arabic navigation were checked. Real employee and admin account reads remain unverified without an external-provider session; no account balances or payment rules changed. Earlier email delivery and real-account transaction checks remain blocked as recorded below.

# Registration email verification
- [x] Configure managed sending for notify.valnixq.com and scaffold branded authentication emails.
- [ ] Activate and verify delivery: waiting for notify.valnixq.com DNS verification.
- [ ] Add compact six-digit email code input and Send button; secure contact-email verification needs a separate flow because existing account emails are synthetic phone identifiers, not inbox addresses.
- [x] Apply Valnix branding to all six managed authentication templates; verify rendering, confirmation links and unauthorized-request rejection.
- [ ] Verify real sending and code validation after sender verification and contact-email flow integration; no real emails were sent.

# Intern and withdrawal update
- [x] Set Intern to one day and two $1 tasks; align work limits and trial displays.
- [x] Apply $5 withdrawal minimum and refunded-address confirmation across existing checks and admin displays.
- [x] Verify schedule and screens with isolated checks: two $1 tasks, lifetime trial cap, exact 24-hour expiry, unchanged paid rates, Earnings copy and $5 withdrawal preset; no browser errors.
- [ ] Verify real Intern credits and withdrawals: blocked by unavailable external account access; no real account balances changed.

# New equipment schedule
- [x] Add eight paid machines with confirmed prices, daily earnings and 250-day durations; preserve Intern trial.
- [x] Align Work, Earnings, account dates and admin equipment lists with the new schedule.
- [x] Verify displayed figures, images and rounding.
- [ ] Verify external account purchase/credit support for C1–C8: blocked by unavailable external database function access and authenticated test session.

Isolated browser checks passed all eight prices, daily earnings, 250-day totals, nine loaded equipment images including Intern, purchase failure feedback, Earnings disclosure, and C8 work amounts. Three integer-cent run rewards sum exactly to each daily rate; build OK and no browser errors. The actual connected account database is external to Lovable Cloud; its upgrade_tier/complete_task implementations and tier constraints cannot be inspected or updated through this project's Cloud tools. No real balances or purchases changed. Three added machine images are AI-generated.

# Valnix logo and Earnings
- [x] Create and inspect two dimensional logo concepts; apply the strongest fit throughout app logo placements.
- [x] Rename Profit to Earnings, remove pyramids and repeated copy, restructure readable tables without changing rates.
- [x] Verify logo rendering, Earnings information, navigation and narrow-screen fit.

Selected pink-and-silver ribbon V after light/dark inspection; applied to Home, sign-in, registration, company profile, Earnings, favicon and install icons. Public logo loaded; isolated Earnings checks passed six machine rows, unchanged rates and estimates, disclosure toggle, Machines navigation and return, 360px fit, no pyramids, and no runtime errors. All required content-route metadata present; build OK. Authenticated employee viewing remains unavailable without an employee test session; no account or payment behavior changed.

# Pink background and report readability
- [x] Apply selected neon flowing strands with sharp pink/red diagonal rays and retain Sora/Manrope.
- [x] Remove Home Team income button and expand Daily work without changing figures.
- [x] Fix Team report layout and contrast; verify visible information and current app health.

Public sign-in and isolated Home/Team checks passed: stacked level figures, level selection, active filter, expanded Daily work, no Team income shortcut, running announcements, narrow-screen fit and reduced-motion fallback. No runtime errors; build OK. Real employee report reads remain unverified because no authenticated employee test session is available; no account figures or payment behavior changed.

# Join and form cleanup
- [x] Replace the Join crown with an equipment symbol and remove decorative form icons.
- [x] Integrate equipment details and purchase controls in each equipment item without changing purchase rules.
- [x] Verify public forms, equipment presentation and purchase feedback; report real-account verification limits.

Public form checks passed: decorative icons removed, password visibility and country flags/selection preserved. Isolated equipment checks passed six machine items, exact totals, integrated purchase buttons, pending-state protection and failure recovery, loaded images and mobile fit. Build OK; no page errors. Real purchases remain unverified without an authenticated external employee test account; no money or account data changed.

# Mint and rose breeze
- [x] Apply selected palette and fonts without rearranging employee screens.
- [x] Add shared floating strands and reduced-motion-safe page entrances.
- [x] Verify public navigation, visuals, support controls and current app health.

Public login-to-registration navigation passed; Sora/Manrope, three animated strand groups, reachable support, no horizontal overflow, and reduced-motion disabling were confirmed. Screenshots reviewed; no runtime errors and build OK. Authenticated home viewing remains unverified without an external employee session; account and payment behavior was unchanged.

# Profile and KYC updates
- [x] Replace profile address shortcuts with Personal information and KYC while preserving address settings.
- [x] Replace KYC email with identification document type and number.
- [x] Update earnings labels and verify the changed screens.

Build OK. Isolated browser checks passed the updated shortcuts, preserved withdrawal-address settings, earnings labels, and identification type/number save-readback with no page errors. Signed-out KYC redirects to login. Real employee saving remains unverified with the external identity provider; no real employee data changed.

# Profile and photo icons
- [x] Introduce dimensional photo icons across employee pages while retaining recognizable controls.
- [x] Preserve personal information and both address/transaction-password settings; make login password settings functional.
- [x] Add a KYC personal-details form with persistent saving and accurate submission status.
- [x] Verify navigation, saving behavior and app status; report external-account verification limits.

Real stock photographs back destination icons; utility symbols retain their meaning with depth styling. Public sign-in icons loaded and KYC redirected signed-out visitors. Isolated browser checks passed profile navigation, preserved address/PIN destinations, personal-detail save/readback/reload, save failure messaging, and current-password rejection/success, with no runtime errors. Build OK. Real authenticated saving/password changes remain unverified because an external-provider test session is unavailable; no real account data changed. KYC is self-declared personal details only, not identity verification.

# Valnix refresh
- [x] Apply selected Forest dashboard identity and Work labels across the app.
- [x] Replace old logos and install icons; update fonts and page titles.
- [x] Verify home, sign-in, registration, and shared styling without changing account or payment rules.

Visual checks passed for sign-in, registration, home, and Work, including loaded photos and scrolling announcements. Authenticated account/payment checks are unavailable for the external identity provider; no payment rules changed.

# Machine work
- [x] Cap all levels at three daily runs in the app and keep displayed earnings consistent with per-run rewards.
- [x] Replace audit tabs with Available and Completed; animate machine work through its one-minute stages.
- [x] Verify simulated completion handling and daily cap, plus the real public sign-in screen.

Build OK. Isolated browser simulation passed all progress stages, three completions, no fourth run, and failed-credit handling with no page errors. Real credit and atomic cross-device cap verification remain unavailable: the connected external database's complete_task function is not managed by this project, and no authenticated external test session is available. No real balances were changed.

# Weekly salary table
- [x] Titled levels Starter→President with 10/25/50/100/300/1000/5000 member requirements and $12–$2000 weekly rewards (+Phone/TV/Car prizes) on the Earnings page
- [x] English and Arabic verified in the preview

# Weekly salary images
- [x] Removed the Weekly salary section from the Earnings page (owner wanted an image, not in-app)
- [x] Branded English and Arabic Weekly salary images delivered to Files
- [x] Multiple machines per member (one of each level, 3 runs each)
