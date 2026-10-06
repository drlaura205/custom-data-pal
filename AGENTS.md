# Architecture rules

- Keep home-specific navigation and service visibility behind optional shell props so the employee home redesign does not restyle other pages.
- Derive employee home task and earnings figures from AppContext; never replace them with sample balances or totals.
- Apply the shared brand through semantic global tokens; retain legacy auth identifiers and support destinations so rebranding cannot break existing accounts or links.
- Render hash-routed content behind ClientOnly because URL fragments are unavailable to server rendering; public pages still define their own metadata.
- Derive completed work from the account's daily counter, not browser storage; refresh the counter before crediting and keep credit requests serialized to avoid stale allowances.
- Keep machine animation presentation separate from credit confirmation; only successful account credit moves a run to Completed.
