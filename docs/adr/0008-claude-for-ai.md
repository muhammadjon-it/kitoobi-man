# ADR-0008: AI work is done by Claude through the official SDK

- **Status:** accepted
- **Date:** 2026-12-30

## Context
AI answers readers, writes tests, finds chapters, reads scans and receipts and translates. Many readers are children. Checked on 30.12.2026: the Claude API lists Tajikistan and permits products for minors with safeguards (say that it is AI, check age, filter, monitor); Google's Gemini API terms forbid services likely to be used by people under 18.

## Decision
`@anthropic-ai/sdk` behind the `Ai` port. The model of each job is a setting, `claude-opus-5-6` by default. Answers with structure use structured outputs checked by zod and by our own rules (page exists, quote is really on the page). A refusal, a cut-off or a schema failure counts as "AI did not answer" and never spends the reader's limit. Work that serves everyone (questions, translations, lessons) is stored and reused. A separate safety check runs before answers to guests and readers under 18.

## Alternatives considered
- **Gemini** — its terms exclude our audience.
- **A model on our own computer** — 8 GB of memory is not enough for good Tajik.
- **A cheaper model from the start** — possible with one setting; it is the owner's decision after he has seen quality and price on real books.

## Consequences
Each question costs money, so the daily limits matter; the worker records tokens per job so that the price is known before opening the site to many readers. This model needs 30-day storage of requests at Anthropic. The public site must state how it protects children's data.
