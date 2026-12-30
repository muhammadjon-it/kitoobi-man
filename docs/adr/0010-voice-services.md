# ADR-0010: Azure Speech scores pronunciation and reads Russian, English and Chinese; the Tajik voice is chosen by the owner from samples

- **Status:** accepted
- **Date:** 2026-12-30

## Context
Part 009 reads books aloud in three languages, part 011 scores pronunciation. Checked on 30.12.2026: Azure pronunciation scoring supports `zh-CN`, `en-US` and `ru-RU`; no Tajik voice was found in Azure's voice list; ElevenLabs lists Tajik in its v4 model, but its use policy (read on 30.12.2026) forbids products aimed at people under 18 without its written approval. Meta's open Tajik model `mms-tts-tgk` is licensed for non-commercial use only; the open project MultiVoice has a draft licence for its model.

## Decision
A `Speech` port with a separate setting per language. Azure Speech for scoring and for Russian, English and Chinese voices. For Tajik the first task of part 009 prepares the same passages with every service found to support Tajik, the owner listens and picks; until he confirms it, Tajik books show no voice.

## Alternatives considered
- **One service for everything** — none was found that does all of it.
- **The free Edge voices (msedge-tts)** — an unofficial use of Microsoft's service; it may stop any day.
- **AI that listens and guesses a percentage** — not repeatable.

## Consequences
Two accounts to pay for. It is possible that no Tajik voice may be used on a site for children: then Tajik books have only the owner's recordings. ElevenLabs needs a written approval first. It is not yet proven that both can be paid from Tajikistan and that the chosen voice may serve minors; the samples task checks both before any code is written.
