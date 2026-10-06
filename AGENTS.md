# Architecture rules

- Keep home-specific navigation and service visibility behind optional shell props so the employee home redesign does not restyle other pages.
- Derive employee home task and earnings figures from AppContext; never replace them with sample balances or totals.
- Apply the shared brand through semantic global tokens; retain legacy auth identifiers and support destinations so rebranding cannot break existing accounts or links.