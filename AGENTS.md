# Architecture rules
- Manage app appearance in a shared provider using the root dark class and persisted preference; separate backdrop text from reading-surface tokens to keep both modes legible.
- Derive registration country options from maintained telephone metadata and select by country ISO rather than calling code; shared calling codes must retain distinct country flags.

- Translate presentation text through the shared language-aware formatter and remount route content on language changes, never translate stored values, user names, credentials or RPC identifiers; this preserves financial and identity behavior while updating all page labels.
- Display paid equipment as V1–V8 while retaining internal account tier IDs; this keeps existing purchases and work credits compatible.
- Derive the profile's Total deposit from approved deposit records, Total balance from the existing aggregate balance field, and its name from authenticated user metadata; commission is already included in balance and must not be added again.
- Keep company-profile imagery bundled with its presentation page; generated images are illustrations, not evidence of premises or partnerships.

- Keep home-specific navigation and service visibility behind optional shell props so the employee home redesign does not restyle other pages.
- Keep home slideshow imagery local to its presentation component; equipment catalog and account behavior remain independent of promotional images.
- Display the owner's certificate slides uncropped and full-height in the home slideshow with full-image links and no verification caveat; the same documents appear in the company-profile PDF appendix under neutral company-certificate labels.
- Derive employee home task and earnings figures from AppContext; never replace them with sample balances or totals.
- Apply the shared brand through semantic global tokens; retain legacy auth identifiers and support destinations so rebranding cannot break existing accounts or links.
- Keep decorative background motion in a shared non-interactive backdrop outside page entrances; animate content separately so fixed navigation and support stay anchored.
- Separate backdrop colors from reading-surface tokens and give report selectors explicit height and stacked content so decorative themes cannot obscure employee figures.
- Render hash-routed content behind ClientOnly because URL fragments are unavailable to server rendering; public pages still define their own metadata.
- Derive completed work from the account's daily counter, not browser storage; refresh the counter before crediting and keep credit requests serialized to avoid stale allowances.
- Keep machine animation presentation separate from credit confirmation; only successful account credit moves a run to Completed.
- Use shared PhotoIcons for photo-backed destinations and retain Lucide utility symbols for clear controls; shared dimensional styling keeps the app consistent.
- Store self-declared personal details in authenticated user metadata, never identity-verification status; this preserves the connected provider without requiring new profile columns.
- Change login passwords through authenticated auth APIs after verifying the current password; preserve synthetic login emails and never replace them with contact email.
- Keep equipment details and purchase controls together in the catalog item, deriving prices and earnings from TIERS and retaining the existing purchase operation.
- Keep equipment levels, prices, duration and daily earnings in a browser-safe shared schedule; derive employee and admin views from it to prevent inconsistent values.
- Allocate work rewards in integer cents across the shared schedule's tier-specific run allowance, recalculating from the refreshed account counter so rounding cannot alter totals.
- Enforce trial expiry from account creation and trial run allowance from the lifetime task counter; this prevents midnight resets from multiplying free-trial rewards.
- Reuse the shared withdrawal minimum in presets, refund confirmation and submission validation; this prevents conflicting thresholds.
- Keep the Earnings guide at the legacy /profit URL for existing links; derive machine comparisons from TIERS and keep longer estimates in a disclosure.
- Reuse the selected bundled logo for brand placements and derive favicon/install icons from that same image so identity remains consistent.
- Use the scaffolded managed auth-email handler and server-only email credentials; branded templates share email-safe brand roles because inboxes cannot use the app stylesheet.
