# ADR-0005: A book is served as page images and cleaned text; the PDF never leaves the server

- **Status:** accepted
- **Date:** 2026-12-30

## Context
The owner uploads PDFs; readers must not be able to download them. Measured on the six grade 1 textbooks: all have a text layer, but four of them use an old Tajik font encoding (`љ` for `ҷ`, `њ` for `ҳ`), so their raw text is wrong for search, AI, voice and translation.

## Decision
Files sit outside the web folder behind a `FileStore` interface (a disk folder now). The worker turns each page into a WebP image (pdfjs-dist, @napi-rs/canvas, sharp) and into text blocks. Text passes a normalizer that detects the old encoding by its marker letters and converts it to Unicode. Pages without usable text are read by AI vision. Pages and pictures go only through routes that check access.

## Alternatives considered
- **Send the PDF to the browser** — anyone could save it.
- **mupdf** — AGPL licence: the whole site would have to be open source.
- **Only AI vision for all pages** — costs money for pages whose text we already have.

## Consequences
Measured here: 0.4–1 second and 40–220 KB per page. A changed text rule means running the page job again. No protection stops screenshots; the promise is only that the file is not given out.
