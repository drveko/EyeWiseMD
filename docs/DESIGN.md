# Clear Horizon comparison

This branch keeps the existing article text, videos, printable PDFs, QR destinations, clinical review labels and production routes. The comparison baseline is `c5210e2`. No change to the production Worker or domains is needed to review this design.

## Decisions to evaluate

- **Identity and evidence.** The homepage introduces Dr. Vekovius with his real photo and a link to his training. Each article brings its date, clinical review status and source count together. The count leads directly to the references. The [National Library of Medicine’s evaluation checklist](https://medlineplus.gov/webeval/webevalchecklist.html) informs these choices.
- **A question before a clinical term.** Guide me offers three paths. A reader can match an everyday concern to a topic, pick a procedure or prepare for a visit. The general warning about sudden changes remains accessible from the guide. The flow provides navigation without a diagnostic score. This follows [HHS guidance on patient goals and digital health literacy](https://odphp.health.gov/healthliteracyonline/create-actionable-content/consider-peoples-motivations-and-goals).
- **A useful next step.** Readers can select questions to print from any topic or take the complete PDF. Search and selections run on the device. The site stores display preferences locally and remembers the existing Vimeo viewing choice in the current tab.
- **Reading comfort.** Aa changes type size, contrast and motion. Mobile navigation reflows with text size. The landscape lens uses a keyboard-accessible range input and carries no medical meaning. The scene does not simulate a diagnosis. The [W3C reflow guidance](https://www.w3.org/WAI/WCAG22/Understanding/reflow) informed checks down to 320 CSS pixels. This work is not an accessibility certification.

## Suggested walkthrough

1. From Home, move the focus lens by dragging or using the arrow keys. Open Guide me and follow the upper-eyelid question.
2. Read the ptosis guide. Follow the source count, expand the contents, then choose two questions to print.
3. Change text size and contrast. Visit a handout and confirm the display settings carry over. Restore defaults.
4. Open Surgery Theater and choose a procedure. Its viewing notice precedes the Vimeo connection. Close the player to clear that tab’s viewing choice.

The standalone comparison file is a snapshot for design review. The branch build is authoritative for live hosting, printing, browser navigation, and third-party playback.
