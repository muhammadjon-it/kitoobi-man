# ADR-0003: Sign-in uses our own sessions stored in the database

- **Status:** accepted
- **Date:** 2026-12-30

## Context
People sign in by phone, by e-mail and, from part 007, by a login a parent made. The specs also demand: the same answer for a wrong phone and a wrong password, a pause after 5 mistakes even for accounts that do not exist, ending all other sessions after a password change, blocking an account.

## Decision
A random 256-bit token in an `HttpOnly`, `SameSite=Lax`, `Secure` (outside localhost) cookie; the database keeps only its SHA-256 and the expiry (sliding, one year). Passwords are hashed with argon2id. Requests that change data must come from our own origin.

## Alternatives considered
- **better-auth** — good for e-mail and social sign-in, but our lockout, equal answers and child logins would all be overrides.
- **JWT without a database** — a session could not be ended at once.
- **A hosted service** — monthly price, and children's data would leave the site.

## Consequences
Every session can be ended immediately. We own the security code, so it is small, in one folder and covered by tests.
