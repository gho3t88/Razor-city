# 1.12 localization release gate

Base: release/1.11-live-ads (v1.11, code 12). Candidate: v1.12, code 13.
Do not merge, publish or replace the 1.11 release during review.

## Implemented
- [x] Offline catalog for English, Spanish, Portuguese, German, French, Turkish, Russian, Indonesian, Japanese, Korean and Simplified Chinese.
- [x] Automatic device locale with English fallback; persistent override on start screen and in Game Options.
- [x] All seven Switch tutorial titles, bodies and tips.
- [x] Localized core navigation, main menu, trade controls, inventory labels, combat and territory labels, week closing and save confirmations, ad reward prompt and number formatting.
- [x] Keep game identifiers and player-created names unchanged; store language preference separately from game save.
- [x] Store listing drafts for 11 languages (not uploaded).
- [x] Automated catalog, fallback, placeholders and browser preference/save tests added.

- [x] Expanded catalog to 876 keys; all fixed engine descriptions and validation errors covered by AST guard.
- [x] Random event prompts, Switch ongoing advice, crew conversations, product/district descriptions, combat and travel reports, regional headlines, payment and save errors.
- [x] Anchored legacy message templates preserve original saves; nested loss and event text is rendered in the selected language.
- [x] Fixed engine coverage test passed in CI run 47411084004; TypeScript build and browser locale test passed in that run. Full prior regression run 47410829733 passed.
- [x] Enforced source-level static JSX and accessibility audit as a failing test; passed on commit 5fdcb43 (run 47415723558). Added 11-locale layout checks at 320x568, 393x760 and 852x393.

## Remaining release blockers
- [ ] Verify every generated message variant and remaining expression-based UI messages; static JSX audit is not proof of complete dynamic coverage. Native Play checkout is system-managed; app-side credit and tip status strings are translated. English fallback is retained only for unknown messages and legacy compatibility; do not ship as fully localized until verified.
- [ ] Review translations for accuracy, tone, locale-specific grammar, and correct in-game monetary formatting.
- [ ] Confirm all language and existing gameplay regression tests on the final commit (not an earlier passing commit).
- [ ] Confirm latest multi-viewport locale checks and review screen-reader controls and actual device glyph rendering.
- [ ] Android debug build workflow enabled on QA branch only. Test installation/upgrade from real 1.11 on Android devices, including Android 15+ edge-to-edge, back navigation, insets and deprecated API warnings. Check save integrity, ads and billing.
- [ ] Capture localized store screenshots, review store listing drafts and upload separately.
- [ ] Only after full QA: build signed 1.12 AAB with authorized live ad settings and verify code 13. No publication from QA.

PvP, accounts and online play are out of scope.
