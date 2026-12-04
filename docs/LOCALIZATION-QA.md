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

## Remaining release blockers
- [ ] Complete every remaining English game string, including generated events and logs, advice, item and district descriptions, combat reports, contacts, business/crew text, economy narratives, toast messages, and native plugin UI. Implement structured template IDs for generated messages while retaining old saves and English fallback; don't translate saved data in place.
- [ ] Review translations for accuracy, tone, locale-specific grammar, and correct in-game monetary formatting.
- [ ] Confirm all language and existing gameplay regression tests on the final commit (not an earlier passing commit).
- [ ] Test phone layout in each locale, including long German/Russian labels and CJK glyphs, and screen-reader controls.
- [ ] Test installation/upgrade from real 1.11 on Android devices, including Android 15+ edge-to-edge, back navigation, insets and deprecated API warnings. Check save integrity, ads and billing.
- [ ] Capture localized store screenshots, review store listing drafts and upload separately.
- [ ] Only after full QA: build signed 1.12 AAB with authorized live ad settings and verify code 13. No publication from QA.

PvP, accounts and online play are out of scope.
