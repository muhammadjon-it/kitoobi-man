# ADR-0011: Limits, points and paid days are records that are only added, never a number that is edited

- **Status:** accepted
- **Date:** 2026-12-30

## Context
The specs forbid double spending on two devices, a double press or a lost connection, and need cancelling with a reason.

## Decision
Each spend is a row with a unique key made from the action. Balances are sums. Spending happens in one transaction that first locks the person's row. Money is stored in whole dirams.

## Alternatives considered
- **A counter column** — two parallel requests can both read the old number, and nobody can explain a wrong balance.

## Consequences
Every balance can be explained line by line. A repeated request with the same key returns the first result.
