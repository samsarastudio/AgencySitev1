# Homepage conversion review — 2026-12-10

Reference: https://www.facebook.com/reel/1437187388460419 (Apex Motions Studio).
Local reference video: ../references/apex-reference.mp4 (not published or committed).

The reel illustrates four points: explain the offer immediately, reduce competing navigation choices, make decision information easy to find, and remove unnecessary account/form friction. Its conversion numbers are illustrative, not InMoment performance data.

Implemented:
- Explicit AI photobooth / interactive event positioning, tangible outputs and primary planning CTA.
- Three audience routes: branded photos, custom technology, celebrations.
- Three main navigation destinations plus contact; About and Insights remain in the footer.
- Scope, custom quotation, next steps and location questions on the homepage; no invented prices or guarantees.
- Retained “Can this even be done?” as a supporting hook.
- Inquiry starts with name, email, idea and existing privacy consent. Optional event/package details expand on demand.
- Assistant config proxy forces autoOpen=false on this website while retaining enabled/manual chat behavior.
- Homepage no longer needs a database query for blog teasers; Insights remains available.
- Native smooth scrolling declared for Next route navigation.

Validation:
- Production Next build passed (Node 24.22.1).
- Existing 13 form/CMS/submission tests passed; new assistant configuration regression test passed.
- Browser review at desktop and 390px phone width: CTA navigation, optional details, validation messages, no horizontal overflow.
- Assistant upstream is unconfigured locally; its config behavior was tested with mocked upstream success/failure. Production manual chat must be smoke-tested after deployment.
- No real inquiry sent; no production deployment performed.

Deployment: pull main in AgencySitev1, use its existing production environment, build, restart the existing inmomentservices PM2 application. Verify the homepage and /assistant/config (autoOpen:false) after deployment.
