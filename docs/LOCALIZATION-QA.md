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

- [x] Expanded catalog to 695 keys; all fixed engine descriptions and validation errors covered by AST guard.
- [x] Random event prompts, Switch ongoing advice, crew conversations, product/district descriptions, combat and travel reports, regional headlines, payment and save errors.
- [x] Anchored legacy message templates preserve original saves; nested loss and event text is rendered in the selected language.
- [x] Fixed engine coverage test passed in CI run 47411084004; TypeScript build and browser locale test passed in that run. Full prior regression run 47410829733 passed.
- [x] Added source-level UI audit to report remaining literal JSX text and accessibility labels.

## Remaining release blockers
- [ ] Resolve all remaining mixed JSX fragments, dynamic report variants, native plugin strings and any UI audit findings. Verify every generated message variant; the fixed engine coverage test does not establish full UI or dynamic coverage. English fallback is retained only for unknown messages and legacy compatibility; do not ship as fully localized until verified.
- [ ] Review translations for accuracy, tone, locale-specific grammar, and correct in-game monetary formatting.
- [ ] Confirm all language and existing gameplay regression tests on the final commit (not an earlier passing commit).
- [ ] Test phone layout in each locale, including long German/Russian labels and CJK glyphs, and screen-reader controls.
- [ ] Test installation/upgrade from real 1.11 on Android devices, including Android 15+ edge-to-edge, back navigation, insets and deprecated API warnings. Check save integrity, ads and billing.
- [ ] Capture localized store screenshots, review store listing drafts and upload separately.
- [ ] Only after full QA: build signed 1.12 AAB with authorized live ad settings and verify code 13. No publication from QA.

PvP, accounts and online play are out of scope.
